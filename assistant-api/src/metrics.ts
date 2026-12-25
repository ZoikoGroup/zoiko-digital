/** Counts and timings in Prometheus text format. Labels are fixed words: never visitor content. */
const BUCKETS = [0.1, 0.25, 0.5, 1, 2, 3, 5, 10, 20, 30];

export type Stage = "ack" | "first_text" | "final" | "intake";

export function createMetrics() {
  const events = new Map<string, number>();
  const responses = new Map<number, number>();
  const timings = new Map<Stage, { counts: number[]; sum: number; count: number }>();

  return {
    event(name: string) {
      events.set(name, (events.get(name) ?? 0) + 1);
    },
    response(status: number) {
      responses.set(status, (responses.get(status) ?? 0) + 1);
    },
    time(stage: Stage, ms: number) {
      let timing = timings.get(stage);
      if (!timing) timings.set(stage, (timing = { counts: BUCKETS.map(() => 0), sum: 0, count: 0 }));
      const seconds = ms / 1000;
      BUCKETS.forEach((bound, index) => seconds <= bound && timing.counts[index]++);
      timing.sum += seconds;
      timing.count += 1;
    },
    render(gauges: Record<string, number>): string {
      const lines = ["# TYPE assistant_events_total counter"];
      for (const [name, count] of events) lines.push(`assistant_events_total{event="${name}"} ${count}`);
      lines.push("# TYPE assistant_responses_total counter");
      for (const [status, count] of responses) lines.push(`assistant_responses_total{status="${status}"} ${count}`);
      lines.push("# TYPE assistant_duration_seconds histogram");
      for (const [stage, { counts, sum, count }] of timings) {
        counts.forEach((n, i) => lines.push(`assistant_duration_seconds_bucket{stage="${stage}",le="${BUCKETS[i]}"} ${n}`));
        lines.push(`assistant_duration_seconds_bucket{stage="${stage}",le="+Inf"} ${count}`);
        lines.push(`assistant_duration_seconds_sum{stage="${stage}"} ${sum}`);
        lines.push(`assistant_duration_seconds_count{stage="${stage}"} ${count}`);
      }
      for (const [name, value] of Object.entries(gauges)) lines.push(`# TYPE ${name} gauge`, `${name} ${value}`);
      return `${lines.join("\n")}\n`;
    },
  };
}
