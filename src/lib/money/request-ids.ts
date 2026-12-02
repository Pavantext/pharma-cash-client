/** RFC 4122 v4. Uses crypto.randomUUID where available (needs a secure context). */
export function uuid4(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Request ids for money operations. Pressing confirm again for the same transaction
 * (same details, previous attempt failed or timed out) reuses the id, so the server
 * never applies it twice; a different or new transaction gets a fresh id.
 */
export class RequestIds {
  private current: { key: string; id: string } | null = null;

  constructor(private readonly makeId: () => string = uuid4) {}

  idFor(details: unknown): string {
    const key = JSON.stringify(details);
    if (this.current?.key !== key) this.current = { key, id: this.makeId() };
    return this.current.id;
  }

  /** The transaction went through: whatever comes next is a new one. */
  done(): void {
    this.current = null;
  }
}
