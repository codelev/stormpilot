import { EventBus } from '../event-bus.js'
import { AddressRemoved } from '../events/AddressRemoved.js'
import { MemoryStore } from '../store/memory-store.js'

export interface RemoveAddressInput {
  customerEmail: string
  addressId: string
}

export function removeAddress(store: MemoryStore, bus: EventBus, input: RemoveAddressInput) {
  const addresses = store.addresses.get(input.customerEmail) ?? []
  const index = addresses.findIndex((a) => a.id === input.addressId)
  if (index === -1) throw new Error(`Address not found: ${input.addressId}`)

  const [address] = addresses.splice(index, 1)

  return bus.emit(AddressRemoved(address))
}
