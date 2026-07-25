import { Customer } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type CustomerRegistered = DomainEvent<Customer>

export function CustomerRegistered(payload: Customer): CustomerRegistered {
  return createEvent('CustomerRegistered', payload)
}
