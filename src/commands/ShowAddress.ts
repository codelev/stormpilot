import { AddressKey, MemoryStore } from '../store/memory-store.js'
import { EventBus } from '../event-bus.js'
import { AddressShown } from '../events/AddressShown.js'

export interface ShowAddressInput extends AddressKey {
  customerEmail: string
}

export function showAddress(store: MemoryStore, bus: EventBus, input: ShowAddressInput) {
  const address = store.findAddress(input.customerEmail, input)
  if (!address) throw new Error('Address not found')

  return bus.emit(AddressShown(address))
}
