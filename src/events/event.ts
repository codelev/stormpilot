export interface DomainEvent<TPayload = unknown> {
  type: string
  createdAt: string
  version: number
  payload: TPayload
}

export function createEvent<TPayload>(type: string, payload: TPayload): DomainEvent<TPayload> {
  return { type, createdAt: new Date().toISOString(), version: 1, payload }
}
