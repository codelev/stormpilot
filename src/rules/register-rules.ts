import { Address, Customer, Recovery } from '../domain/customer.js'
import { EventBus } from '../event-bus.js'
import { CustomerActivated } from '../events/CustomerActivated.js'
import { MailSent } from '../events/MailSent.js'
import { MemoryStore } from '../store/memory-store.js'

/**
 * Wires the reactive rules from specs.md's Behavior section: cascades that
 * fire automatically when a given event is emitted, as opposed to commands
 * invoked directly by a client.
 */
export function registerRules(store: MemoryStore, bus: EventBus): void {
  // "When Customer Registered and Mail Double Opt In Registration is enabled, Send Mail"
  bus.on('CustomerRegistered', (event, publish) => {
    if (!store.config.mailDoubleOptInRegistration) return
    const customer = event.payload as Customer
    publish(MailSent({ to: customer.email, subject: 'Confirm your registration' }))
  })

  // "When Recovery Requested and Hash is generated, Send Mail"
  bus.on('RecoveryRequested', (event, publish) => {
    const recovery = event.payload as Recovery
    publish(MailSent({ to: recovery.customerEmail, subject: 'Password recovery' }))
  })

  // "When Address Added and Is Default Billing Address is Yes, Activate Customer"
  bus.on('AddressAdded', (event, publish) => {
    const address = event.payload as Address
    if (!address.isDefaultBillingAddress) return
    const customer = store.customers.get(address.customerEmail)
    if (!customer) return
    customer.active = true
    publish(CustomerActivated(customer))
  })
}
