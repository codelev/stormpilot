import { NextFunction, Request, Response } from 'express'
import { SessionStore } from '../session.js'

const COOKIE_NAME = 'sid'

function parseCookies(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {}
  for (const part of header?.split(';') ?? []) {
    const separator = part.indexOf('=')
    if (separator === -1) continue
    cookies[part.slice(0, separator).trim()] = decodeURIComponent(part.slice(separator + 1).trim())
  }
  return cookies
}

/** Attaches the caller's session to `res.locals.session` (avoids augmenting Express's Request type). */
export function sessionMiddleware(store: SessionStore) {
  return (req: Request, res: Response, next: NextFunction) => {
    const sessionId = parseCookies(req.headers.cookie)[COOKIE_NAME]
    const session = (sessionId && store.get(sessionId)) || store.create()
    if (session.id !== sessionId) {
      res.cookie(COOKIE_NAME, session.id, { httpOnly: true, sameSite: 'lax', path: '/' })
    }
    res.locals.session = session
    next()
  }
}
