import { Request, Response } from 'express'
import { Session } from '../session.js'
import { EventBroadcaster } from './broadcast.js'

/** GET /events — the OpenRPC `events` method (`x-sse: true`), scoped to the caller's authenticated customer. */
export function eventsHandler(broadcaster: EventBroadcaster) {
  return (req: Request, res: Response) => {
    const customerEmail = (res.locals.session as Session).customerEmail
    if (!customerEmail) {
      res.status(401).json({ error: 'Not authenticated' })
      return
    }

    res.status(200)
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders()

    broadcaster.subscribe(customerEmail, res)
  }
}
