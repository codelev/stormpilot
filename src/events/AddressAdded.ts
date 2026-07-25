import { Address } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type AddressAdded = DomainEvent<Address>

export function AddressAdded(payload: Address): AddressAdded {
  return createEvent('AddressAdded', payload)
}
