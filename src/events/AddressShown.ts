import { Address } from '../domain/customer.js'
import { createEvent, DomainEvent } from './event.js'

export type AddressShown = DomainEvent<Address>

export function AddressShown(payload: Address): AddressShown {
  return createEvent('AddressShown', payload)
}
