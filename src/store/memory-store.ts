import { Address, Customer, Recovery } from '../domain/customer.js'

export interface Config {
  mailDoubleOptInRegistration: boolean
}

export class MemoryStore {
  customers = new Map<string, Customer>()
  addresses = new Map<string, Address[]>()
  recoveries = new Map<string, Recovery>()
  config: Config = { mailDoubleOptInRegistration: true }

  reset(): void {
    this.customers.clear()
    this.addresses.clear()
    this.recoveries.clear()
    this.config = { mailDoubleOptInRegistration: true }
  }
}
