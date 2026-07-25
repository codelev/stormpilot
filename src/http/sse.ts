import { Request, Response } from 'express'
import { DomainEvent } from '../events/event.js'

/** Never let a customer's password hash leave the server, even redacted into a client-visible event. */
function redact(event: DomainEvent): DomainEvent {
  const payload = event.payload as Record<string, unknown>
  if (payload && typeof payload === 'object' && 'passwordHash' in payload) {
    const { passwordHash: _passwordHash, ...rest } = payload
    return { ...event, payload: rest }
  }
  return event
}

export function streamEvents(res: Response, events: DomainEvent[]): void {
  res.status(200)
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  for (const event of events.map(redact)) {
    res.write(`event: ${event.type}\n`)
    res.write(`data: ${JSON.stringify(event)}\n\n`)
  }
  res.end()
}

export function sseHandler(fn: (req: Request) => Promise<DomainEvent[]> | DomainEvent[]) {
  return async (req: Request, res: Response) => {
    try {
      const events = await fn(req)
      streamEvents(res, events)
    } catch (error) {
      res.status(400).json({ error: (error as Error).message })
    }
  }
}
