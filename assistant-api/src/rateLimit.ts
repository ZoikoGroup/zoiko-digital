/**
 * The key to limit a client by. One IPv6 customer usually holds a whole /64, so limiting single
 * addresses would be trivial to walk around.
 */
export function clientKey(address: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  if (mapped) return mapped[1];
  if (!address.includes(":")) return address;
  const [head, tail] = address.split("%")[0].toLowerCase().split("::");
  const groups = head ? head.split(":") : [];
  if (tail !== undefined) {
    const rest = tail ? tail.split(":") : [];
    groups.push(...Array<string>(Math.max(8 - groups.length - rest.length, 0)).fill("0"), ...rest);
  }
  return `${groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

/** Fixed-window, in-memory rate limiter. */
export class RateLimiter {
  #windows = new Map<string, { count: number; resetAt: number }>();
  #limit: number;
  #windowMs: number;
  #now: () => number;

  constructor(limit: number, windowMs: number, now: () => number) {
    this.#limit = limit;
    this.#windowMs = windowMs;
    this.#now = now;
  }

  /** Returns 0 when allowed, otherwise the number of seconds to wait. */
  hit(key: string): number {
    const now = this.#now();
    const window = this.#windows.get(key);
    if (!window || now >= window.resetAt) {
      this.#windows.set(key, { count: 1, resetAt: now + this.#windowMs });
      return 0;
    }
    if (window.count >= this.#limit) return Math.ceil((window.resetAt - now) / 1000);
    window.count += 1;
    return 0;
  }

  sweep(): void {
    const now = this.#now();
    for (const [key, window] of this.#windows) {
      if (now >= window.resetAt) this.#windows.delete(key);
    }
  }
}
