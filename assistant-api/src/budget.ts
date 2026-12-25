/**
 * A daily ceiling on model calls, so abuse or a traffic spike can't run up an unlimited bill.
 * Counted in memory and reset at midnight UTC (and on restart): the account's own spending limit
 * remains the hard cap.
 */
export function createDailyBudget(limit: number, now: () => number = Date.now) {
  let day = "";
  let used = 0;

  const roll = () => {
    const today = new Date(now()).toISOString().slice(0, 10);
    if (today !== day) [day, used] = [today, 0];
  };

  return {
    /** Returns false when today's allowance is spent. */
    take(): boolean {
      roll();
      if (used >= limit) return false;
      used += 1;
      return true;
    },
    used: () => (roll(), used),
    limit,
  };
}
