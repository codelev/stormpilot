import { Customer } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type CustomerActivated = DomainEvent<Customer>

export function CustomerActivated(payload: Customer): CustomerActivated {
  return createEvent('CustomerActivated', payload)
}
