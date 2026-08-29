/**
 * Artificial network latency so loading skeletons have something to show.
 * Centralized here since every mock endpoint uses the same simulated delay.
 */
export function delay<T>(value: T, ms = 500): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}
