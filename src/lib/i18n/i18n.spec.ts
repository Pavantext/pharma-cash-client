import { fmt, guessLocale } from "./index";
import { en } from "./messages/en";
import { kn } from "./messages/kn";
import { te } from "./messages/te";

type Tree = { [key: string]: string | Tree };

function leaves(tree: Tree, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out.set(path, value);
    else for (const [k, v] of leaves(value, path)) out.set(k, v);
  }
  return out;
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? "").sort();
}

const english = leaves(en as unknown as Tree);

describe.each([
  ["kn", kn],
  ["te", te],
])("%s translation", (_name, messages) => {
  const translated = leaves(messages as unknown as Tree);

  it("has exactly the same keys as English", () => {
    expect([...translated.keys()].sort()).toEqual([...english.keys()].sort());
  });

  it("has no empty strings", () => {
    const empty = [...translated].filter(([, v]) => v.trim() === "");
    expect(empty).toEqual([]);
  });

  it("keeps every {placeholder} from English", () => {
    const broken = [...english]
      .filter(
        ([key, text]) =>
          placeholders(text).join() !==
          placeholders(translated.get(key) ?? "").join(),
      )
      .map(([key]) => key);
    expect(broken).toEqual([]);
  });
});

describe("fmt", () => {
  it("fills placeholders and leaves unknown ones", () => {
    expect(fmt("Hi {name}, {count} new", { name: "Asha", count: 3 })).toBe(
      "Hi Asha, 3 new",
    );
    expect(fmt("Hi {name}", {})).toBe("Hi {name}");
  });
});

describe("guessLocale", () => {
  it("picks the first supported browser language", () => {
    expect(guessLocale(["kn-IN", "en-US"])).toBe("kn");
    expect(guessLocale(["fr-FR", "te"])).toBe("te");
    expect(guessLocale(["hi-IN"])).toBe("en");
    expect(guessLocale([])).toBe("en");
  });
});
