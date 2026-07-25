import { Recovery } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type RecoveryRequested = DomainEvent<Recovery>

export function RecoveryRequested(payload: Recovery): RecoveryRequested {
  return createEvent('RecoveryRequested', payload)
}
