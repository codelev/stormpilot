import bcrypt from 'bcrypt'
import { EventBus } from '../event-bus.js'
import { CustomerAuthenticated } from '../events/CustomerAuthenticated.js'
import { MemoryStore } from '../store/memory-store.js'

export interface AuthenticateCustomerInput {
  email: string
  password: string
}

export async function authenticateCustomer(
  store: MemoryStore,
  bus: EventBus,
  input: AuthenticateCustomerInput,
) {
  const customer = store.customers.get(input.email)
  if (!customer) throw new Error('Invalid credentials')
  if (!customer.active) throw new Error('Customer is not active')

  const valid = await bcrypt.compare(input.password, customer.passwordHash)
  if (!valid) throw new Error('Invalid credentials')

  return bus.emit(CustomerAuthenticated(customer))
}
