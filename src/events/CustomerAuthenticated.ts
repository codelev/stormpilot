import { Customer } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type CustomerAuthenticated = DomainEvent<Customer>

export function CustomerAuthenticated(payload: Customer): CustomerAuthenticated {
  return createEvent('CustomerAuthenticated', payload)
}
