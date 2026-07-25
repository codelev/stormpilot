import { EventBus } from '../event-bus.js'
import { CustomerConfirmed } from '../events/CustomerConfirmed.js'
import { MemoryStore } from '../store/memory-store.js'

export interface ConfirmCustomerInput {
  email: string
}

export function confirmCustomer(store: MemoryStore, bus: EventBus, input: ConfirmCustomerInput) {
  const customer = store.customers.get(input.email)
  if (!customer) throw new Error(`Customer not found: ${input.email}`)
  if (!customer.pendingConfirmation) throw new Error('Customer is not pending confirmation')

  customer.pendingConfirmation = false
  customer.active = true

  return bus.emit(CustomerConfirmed(customer))
}
