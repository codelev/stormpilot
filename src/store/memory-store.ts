import { Address, Customer, Recovery } from '../domain/customer.js'

export interface Config {
  mailDoubleOptInRegistration: boolean
}

export interface AddressKey {
  street: string
  zipcode: string
  city: string
  country: string
}

export class MemoryStore {
  customers = new Map<string, Customer>()
  addresses = new Map<string, Address[]>()
  recoveries = new Map<string, Recovery>()
  config: Config = { mailDoubleOptInRegistration: true }

  /**
   * The Address wire schema has no id, so a customer's addresses are looked
   * up by their natural key (street/zipcode/city/country) instead.
   */
  findAddress(customerEmail: string, key: AddressKey): Address | undefined {
    const addresses = this.addresses.get(customerEmail) ?? []
    return addresses.find(
      (a) =>
        a.street === key.street &&
        a.zipcode === key.zipcode &&
        a.city === key.city &&
        a.country === key.country,
    )
  }

  reset(): void {
    this.customers.clear()
    this.addresses.clear()
    this.recoveries.clear()
    this.config = { mailDoubleOptInRegistration: true }
  }
}
