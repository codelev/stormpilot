import { Customer } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type CustomerReset = DomainEvent<Customer>

export function CustomerReset(payload: Customer): CustomerReset {
  return createEvent('CustomerReset', payload)
}
