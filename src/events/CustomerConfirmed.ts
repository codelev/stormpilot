import { Customer } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type CustomerConfirmed = DomainEvent<Customer>

export function CustomerConfirmed(payload: Customer): CustomerConfirmed {
  return createEvent('CustomerConfirmed', payload)
}
