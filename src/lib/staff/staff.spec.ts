import type { AdminUser, Branch, SessionContext, User } from "@/lib/api/types";
import { safeRedirect } from "@/lib/utils";
import { passwordRules } from "@/lib/validations/password";
import {
  firstName,
  greetingPeriod,
  initials,
  isLocked,
  STAMP_TONES,
  stampTone,
} from "./people";
import { nextStaffRoute, STAFF_ROUTES } from "./routing";
import { headcountByBranch, setupChecklist } from "./setup";
import { generateTempPassword } from "./temp-password";

function branch(id: string, overrides: Partial<Branch> = {}): Branch {
  return {
    id,
    code: id.toUpperCase(),
    name: `Branch ${id}`,
    area: "Cowl Bazar",
    address: null,
    phone: null,
    is_main: false,
    is_active: true,
    ...overrides,
  };
}

function user(overrides: Partial<AdminUser> = {}): AdminUser {
  return {
    id: "u1",
    full_name: "Lakshmi Devi",
    phone: "+919876543210",
    email: null,
    role: "staff",
    is_active: true,
    must_change_password: false,
    has_password: true,
    google_linked: false,
    branches: [],
    last_login_at: null,
    created_at: "2026-11-30T00:00:00Z",
    failed_login_attempts: 0,
    locked_until: null,
    ...overrides,
  };
}

function session(overrides: Partial<SessionContext> = {}): SessionContext {
  return {
    user: user(),
    branches: [branch("a")],
    active_branch: branch("a"),
    ...overrides,
  };
}

describe("nextStaffRoute", () => {
  it("sends a temporary password to the change screen first", () => {
    expect(
      nextStaffRoute(session({ user: user({ must_change_password: true }) })),
    ).toBe(STAFF_ROUTES.changePassword);
  });
  it("asks for a branch when none is chosen", () => {
    expect(nextStaffRoute(session({ active_branch: null }), "/staff/me")).toBe(
      STAFF_ROUTES.branch,
    );
  });
  it("honours a safe redirect, otherwise goes home", () => {
    expect(nextStaffRoute(session(), "/staff/team")).toBe("/staff/team");
    expect(nextStaffRoute(session(), "https://evil.example")).toBe(
      STAFF_ROUTES.home,
    );
    expect(nextStaffRoute(session())).toBe(STAFF_ROUTES.home);
  });
});

describe("safeRedirect", () => {
  it.each([
    ["/staff/team", "/staff/team"],
    ["/staff/team/detail?id=1", "/staff/team/detail?id=1"],
    ["/staff/login?redirect=/staff", null],
    ["//evil.example/staff", null],
    ["https://evil.example", null],
    ["/admin", null],
    [null, null],
    ["", null],
  ])("%s → %s", (target, expected) => {
    expect(safeRedirect(target)).toBe(expected);
  });
});

describe("people helpers", () => {
  it("makes initials from first and last word", () => {
    expect(initials("lakshmi devi")).toBe("LD");
    expect(initials("Ravi")).toBe("R");
    expect(initials("  Ravi   Kumar  Gowda ")).toBe("RG");
  });

  it("keeps whole Kannada graphemes (letter + vowel sign)", () => {
    // "ಸು" is two code points but one visible letter.
    expect(initials("ಸುರೇಶ್ ಕುಮಾರ್")).toBe("ಸುಕು");
  });

  it("picks the first name", () => {
    expect(firstName("Lakshmi Devi")).toBe("Lakshmi");
  });

  it("gives each id a stable tone", () => {
    expect(stampTone("abc")).toBe(stampTone("abc"));
    expect(STAMP_TONES).toContain(stampTone("some-uuid"));
  });

  it("knows the time of day", () => {
    expect(greetingPeriod(new Date(2026, 10, 30, 8))).toBe("morning");
    expect(greetingPeriod(new Date(2026, 10, 30, 13))).toBe("afternoon");
    expect(greetingPeriod(new Date(2026, 10, 30, 19))).toBe("evening");
  });

  it("detects a current lock", () => {
    const now = new Date("2026-11-30T10:00:00Z");
    expect(isLocked("2026-11-30T10:05:00Z", now)).toBe(true);
    expect(isLocked("2026-11-30T09:55:00Z", now)).toBe(false);
    expect(isLocked(null, now)).toBe(false);
  });
});

describe("setupChecklist", () => {
  const me: User = user({ role: "admin" });
  const done = (steps: ReturnType<typeof setupChecklist>) =>
    Object.fromEntries(steps.map((s) => [s.id, s.done]));

  it("starts with nothing done", () => {
    expect(done(setupChecklist({ me, branches: [], team: [] }))).toEqual({
      branches: false,
      staff: false,
      passwords: false,
      google: false,
    });
  });

  it("ticks steps off from real data", () => {
    const team = [
      user({ id: "s1", must_change_password: false }),
      user({ id: "s2", must_change_password: true }),
    ];
    expect(done(setupChecklist({ me, branches: [branch("a")], team }))).toEqual(
      { branches: true, staff: true, passwords: false, google: false },
    );

    expect(
      done(
        setupChecklist({
          me: { ...me, google_linked: true },
          branches: [branch("a")],
          team: [team[0] as AdminUser],
        }),
      ),
    ).toEqual({ branches: true, staff: true, passwords: true, google: true });
  });

  it("ignores closed branches and turned-off staff", () => {
    const steps = setupChecklist({
      me,
      branches: [branch("a", { is_active: false })],
      team: [user({ is_active: false })],
    });
    expect(done(steps)).toMatchObject({ branches: false, staff: false });
  });
});

describe("headcountByBranch", () => {
  it("counts active staff per open branch", () => {
    const a = branch("a");
    const b = branch("b");
    const closed = branch("c", { is_active: false });
    const summary = (x: Branch) => ({
      id: x.id,
      code: x.code,
      name: x.name,
      area: x.area,
    });
    const team = [
      user({ id: "1", branches: [summary(a), summary(b)] }),
      user({ id: "2", branches: [summary(a)] }),
      user({ id: "3", branches: [summary(a)], is_active: false }),
      user({ id: "4", role: "admin", branches: [summary(a)] }),
    ];
    expect(
      headcountByBranch([a, b, closed], team).map((h) => [
        h.branch.id,
        h.count,
      ]),
    ).toEqual([
      ["a", 2],
      ["b", 1],
    ]);
  });
});

describe("generateTempPassword", () => {
  it("looks like Herb-0000-Herb and passes the password policy", () => {
    for (let i = 0; i < 50; i++) {
      const password = generateTempPassword();
      expect(password).toMatch(/^[A-Z][a-z]+-\d{4}-[A-Z][a-z]+$/);
      const [first, , second] = password.split("-");
      expect(first).not.toBe(second);
      expect(
        passwordRules(password, { phone: "+919876543210" }).every((r) => r.ok),
      ).toBe(true);
    }
  });

  it("varies", () => {
    const seen = new Set(
      Array.from({ length: 30 }, () => generateTempPassword()),
    );
    expect(seen.size).toBeGreaterThan(25);
  });
});
