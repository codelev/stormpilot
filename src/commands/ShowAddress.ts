import { EventBus } from '../event-bus.js'
import { AddressShown } from '../events/AddressShown.js'
import { MemoryStore } from '../store/memory-store.js'

export interface ShowAddressInput {
  customerEmail: string
  addressId: string
}

export function showAddress(store: MemoryStore, bus: EventBus, input: ShowAddressInput) {
  const addresses = store.addresses.get(input.customerEmail) ?? []
  const address = addresses.find((a) => a.id === input.addressId)
  if (!address) throw new Error(`Address not found: ${input.addressId}`)

  return bus.emit(AddressShown(address))
}
