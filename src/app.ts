import express, { Express } from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { activateCustomer } from './commands/ActivateCustomer.js'
import { addAddress } from './commands/AddAddress.js'
import { authenticateCustomer } from './commands/AuthenticateCustomer.js'
import { confirmCustomer } from './commands/ConfirmCustomer.js'
import { registerCustomer } from './commands/RegisterCustomer.js'
import { removeAddress } from './commands/RemoveAddress.js'
import { requestRecovery } from './commands/RequestRecovery.js'
import { resetCustomer } from './commands/ResetCustomer.js'
import { sendMail } from './commands/SendMail.js'
import { showAddress } from './commands/ShowAddress.js'
import { updateAddress } from './commands/UpdateAddress.js'
import { EventBus } from './event-bus.js'
import { sseHandler } from './http/sse.js'
import { registerRules } from './rules/register-rules.js'
import { MemoryStore } from './store/memory-store.js'

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public')

export function createApp(store: MemoryStore = new MemoryStore()): Express {
  const bus = new EventBus()
  registerRules(store, bus)

  const app = express()
  app.use(express.json())
  app.use(express.static(publicDir))
  app.get('/', (_req, res) => res.redirect('/account.html'))

  app.post(
    '/register-customer',
    sseHandler((req) => registerCustomer(store, bus, req.body)),
  )
  app.post(
    '/send-mail',
    sseHandler((req) => sendMail(bus, req.body)),
  )
  app.post(
    '/confirm-customer',
    sseHandler((req) => confirmCustomer(store, bus, req.body)),
  )
  app.post(
    '/request-recovery',
    sseHandler((req) => requestRecovery(store, bus, req.body)),
  )
  app.post(
    '/reset-customer',
    sseHandler((req) => resetCustomer(store, bus, req.body)),
  )
  app.post(
    '/add-address',
    sseHandler((req) => addAddress(store, bus, req.body)),
  )
  app.post(
    '/activate-customer',
    sseHandler((req) => activateCustomer(store, bus, req.body)),
  )
  app.post(
    '/update-address',
    sseHandler((req) => updateAddress(store, bus, req.body)),
  )
  app.post(
    '/remove-address',
    sseHandler((req) => removeAddress(store, bus, req.body)),
  )
  app.post(
    '/show-address',
    sseHandler((req) => showAddress(store, bus, req.body)),
  )
  app.post(
    '/authenticate-customer',
    sseHandler((req) => authenticateCustomer(store, bus, req.body)),
  )

  return app
}
