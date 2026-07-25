import { Address } from '../domain/customer.js'
import { EventBus } from '../event-bus.js'
import { AddressUpdated } from '../events/AddressUpdated.js'
import { MemoryStore } from '../store/memory-store.js'

export type UpdateAddressInput = Partial<Omit<Address, 'id' | 'customerEmail'>> & {
  customerEmail: string
  addressId: string
}

export function updateAddress(store: MemoryStore, bus: EventBus, input: UpdateAddressInput) {
  const addresses = store.addresses.get(input.customerEmail) ?? []
  const address = addresses.find((a) => a.id === input.addressId)
  if (!address) throw new Error(`Address not found: ${input.addressId}`)

  Object.assign(address, input)

  return bus.emit(AddressUpdated(address))
}
