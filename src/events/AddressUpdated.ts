import { Address } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type AddressUpdated = DomainEvent<Address>

export function AddressUpdated(payload: Address): AddressUpdated {
  return createEvent('AddressUpdated', payload)
}
