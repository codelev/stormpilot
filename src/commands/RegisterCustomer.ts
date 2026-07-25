import bcrypt from 'bcrypt'
import { Customer } from '../domain/customer.js'
import { EventBus } from '../event-bus.js'
import { CustomerRegistered } from '../events/CustomerRegistered.js'
import { MemoryStore } from '../store/memory-store.js'

export interface RegisterCustomerInput {
  email: string
  firstName: string
  lastName: string
  customerNumber: string
  password: string
  group?: string
  company?: string
  birthday?: string
}

export async function registerCustomer(store: MemoryStore, bus: EventBus, input: RegisterCustomerInput) {
  if (store.customers.has(input.email)) {
    throw new Error(`Email already registered: ${input.email}`)
  }

  const customer: Customer = {
    email: input.email,
    firstName: input.firstName,
    lastName: input.lastName,
    customerNumber: input.customerNumber,
    group: input.group,
    company: input.company,
    birthday: input.birthday,
    passwordHash: await bcrypt.hash(input.password, 10),
    active: !store.config.mailDoubleOptInRegistration,
    pendingConfirmation: store.config.mailDoubleOptInRegistration,
  }
  store.customers.set(customer.email, customer)

  return bus.emit(CustomerRegistered(customer))
}
