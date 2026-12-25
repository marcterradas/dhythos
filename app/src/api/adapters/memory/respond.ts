// Makes the fixtures behave like a remote database: async with a little latency, and results are copies,
// so nobody can change the "rows" by accident.
// ponytail: fixed latency, no failures. Throw here to test error states.
const LATENCY_MS = 60

export function respond(): Promise<void>
export function respond<T>(value: T): Promise<T>
export function respond(value?: unknown) {
  return new Promise(resolve =>
    setTimeout(() => resolve(value === undefined ? undefined : JSON.parse(JSON.stringify(value))), LATENCY_MS),
  )
}
