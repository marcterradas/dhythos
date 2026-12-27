/** Sample times are relative to now, so they never go stale. */
export const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
