import express, { Express } from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { EventBus } from './event-bus.js'
import { EventBroadcaster } from './http/broadcast.js'
import { eventsHandler } from './http/events-endpoint.js'
import { sessionMiddleware } from './http/session-middleware.js'
import { rpcHandler } from './rpc/dispatch.js'
import { registerRules } from './rules/register-rules.js'
import { SessionStore } from './session.js'
import { MemoryStore } from './store/memory-store.js'

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public')

export function createApp(store: MemoryStore = new MemoryStore()): Express {
  const bus = new EventBus()
  registerRules(store, bus)

  const broadcaster = new EventBroadcaster(store)
  const sessions = new SessionStore()

  const app = express()
  app.use(express.json())
  app.use(sessionMiddleware(sessions))
  app.use(express.static(publicDir))
  app.get('/', (_req, res) => res.redirect('/account.html'))

  app.post('/rpc', rpcHandler(store, bus, broadcaster))
  app.get('/events', eventsHandler(broadcaster))

  return app
}
