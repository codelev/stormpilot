import { Address } from '../domain/customer.js'
import { EventBus } from '../event-bus.js'
import { AddressUpdated } from '../events/AddressUpdated.js'
import { MemoryStore } from '../store/memory-store.js'

export type UpdateAddressInput = Omit<Address, 'id'>

export function updateAddress(store: MemoryStore, bus: EventBus, input: UpdateAddressInput) {
  const address = store.findAddress(input.customerEmail, input)
  if (!address) throw new Error('Address not found')

  Object.assign(address, input)

  return bus.emit(AddressUpdated(address))
}
