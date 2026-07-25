import { Address } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type AddressRemoved = DomainEvent<Address>

export function AddressRemoved(payload: Address): AddressRemoved {
  return createEvent('AddressRemoved', payload)
}
