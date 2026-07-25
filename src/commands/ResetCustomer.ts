import bcrypt from 'bcrypt'
import { EventBus } from '../event-bus.js'
import { CustomerReset } from '../events/CustomerReset.js'
import { MemoryStore } from '../store/memory-store.js'

export interface ResetCustomerInput {
  hash: string
  newPassword: string
}

export async function resetCustomer(store: MemoryStore, bus: EventBus, input: ResetCustomerInput) {
  const recovery = store.recoveries.get(input.hash)
  if (!recovery) throw new Error('Invalid recovery hash')
  if (recovery.expiresAt < Date.now()) throw new Error('Recovery hash has expired')

  const customer = store.customers.get(recovery.customerEmail)
  if (!customer) throw new Error(`Customer not found: ${recovery.customerEmail}`)

  customer.passwordHash = await bcrypt.hash(input.newPassword, 10)
  store.recoveries.delete(input.hash)

  return bus.emit(CustomerReset(customer))
}
