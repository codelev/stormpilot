import { AddressKey, MemoryStore } from '../store/memory-store.js'
import { EventBus } from '../event-bus.js'
import { AddressRemoved } from '../events/AddressRemoved.js'

export interface RemoveAddressInput extends AddressKey {
  customerEmail: string
}

export function removeAddress(store: MemoryStore, bus: EventBus, input: RemoveAddressInput) {
  const address = store.findAddress(input.customerEmail, input)
  if (!address) throw new Error('Address not found')
  if (address.isDefaultBillingAddress) throw new Error('Cannot remove the default billing address')

  const addresses = store.addresses.get(input.customerEmail) ?? []
  store.addresses.set(
    input.customerEmail,
    addresses.filter((a) => a.id !== address.id),
  )

  return bus.emit(AddressRemoved(address))
}
