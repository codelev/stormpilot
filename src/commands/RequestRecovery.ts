import crypto from 'node:crypto'
import { Recovery } from '../domain/customer.js'
import { EventBus } from '../event-bus.js'
import { RecoveryRequested } from '../events/RecoveryRequested.js'
import { MemoryStore } from '../store/memory-store.js'

const RECOVERY_TTL_MS = 60 * 60 * 1000

export interface RequestRecoveryInput {
  email: string
}

export function requestRecovery(store: MemoryStore, bus: EventBus, input: RequestRecoveryInput) {
  const customer = store.customers.get(input.email)
  if (!customer) throw new Error(`No customer matches email: ${input.email}`)

  const recovery: Recovery = {
    hash: crypto.randomBytes(32).toString('hex'),
    customerEmail: customer.email,
    expiresAt: Date.now() + RECOVERY_TTL_MS,
  }
  store.recoveries.set(recovery.hash, recovery)

  return bus.emit(RecoveryRequested(recovery))
}
