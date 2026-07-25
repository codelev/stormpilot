import { EventBus } from '../event-bus.js'
import { CustomerActivated } from '../events/CustomerActivated.js'
import { MemoryStore } from '../store/memory-store.js'

export interface ActivateCustomerInput {
  email: string
}

export function activateCustomer(store: MemoryStore, bus: EventBus, input: ActivateCustomerInput) {
  const customer = store.customers.get(input.email)
  if (!customer) throw new Error(`Customer not found: ${input.email}`)

  customer.active = true

  return bus.emit(CustomerActivated(customer))
}
