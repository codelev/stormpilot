import crypto from 'node:crypto'
import { Address } from '../domain/customer.js'
import { EventBus } from '../event-bus.js'
import { AddressAdded } from '../events/AddressAdded.js'
import { MemoryStore } from '../store/memory-store.js'

export type AddAddressInput = Omit<Address, 'id'>

export function addAddress(store: MemoryStore, bus: EventBus, input: AddAddressInput) {
  if (!store.customers.has(input.customerEmail)) {
    throw new Error(`Customer not found: ${input.customerEmail}`)
  }

  const address: Address = { id: crypto.randomUUID(), ...input }
  const addresses = store.addresses.get(input.customerEmail) ?? []
  addresses.push(address)
  store.addresses.set(input.customerEmail, addresses)

  return bus.emit(AddressAdded(address))
}
