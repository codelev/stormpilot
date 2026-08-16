import { Address, Customer, Recovery } from '../domain/customer.js'
import { MemoryStore } from '../store/memory-store.js'

/**
 * specs.md's OpenRPC schemas carry only the fields customers.md declares —
 * `id`/`customerEmail`/`pendingConfirmation` are internal bookkeeping that
 * must never reach the wire. `passwordHash` on the wire is the plaintext
 * password the Account screen collects (a confirmed StormPilot generator
 * quirk, not a real pre-hashed field); it must never be echoed back.
 * `Customer.address` is an array of `Address` and `Recovery.customer` is a
 * full `Customer` — both materialized from `MemoryStore` at serialization
 * time, since neither is stored as a literal field internally.
 */
export type WireAddress = Omit<Address, 'id' | 'customerEmail'>
export type WireCustomer = Omit<Customer, 'pendingConfirmation' | 'passwordHash'> & { address: WireAddress[] }
export type WireRecovery = { hash: string; customer: WireCustomer }

export function toWireAddress(address: Address): WireAddress {
  return {
    street: address.street,
    zipcode: address.zipcode,
    city: address.city,
    country: address.country,
    firstName: address.firstName,
    lastName: address.lastName,
    phoneNumber: address.phoneNumber,
    isDefaultBillingAddress: address.isDefaultBillingAddress,
    isDefaultShippingAddress: address.isDefaultShippingAddress,
  }
}

export function toWireCustomer(store: MemoryStore, customer: Customer): WireCustomer {
  const addresses = store.addresses.get(customer.email) ?? []
  return {
    email: customer.email,
    firstName: customer.firstName,
    lastName: customer.lastName,
    customerNumber: customer.customerNumber,
    active: customer.active,
    group: customer.group,
    company: customer.company,
    birthday: customer.birthday,
    address: addresses.map(toWireAddress),
  }
}

export function toWireRecovery(store: MemoryStore, recovery: Recovery): WireRecovery {
  const customer = store.customers.get(recovery.customerEmail)
  if (!customer) throw new Error(`Recovery references unknown customer: ${recovery.customerEmail}`)
  return { hash: recovery.hash, customer: toWireCustomer(store, customer) }
}
