import { beforeEach, describe, expect, it } from 'vitest'
import { activateCustomer } from '../../src/commands/ActivateCustomer.js'
import { addAddress } from '../../src/commands/AddAddress.js'
import { authenticateCustomer } from '../../src/commands/AuthenticateCustomer.js'
import { confirmCustomer } from '../../src/commands/ConfirmCustomer.js'
import { registerCustomer } from '../../src/commands/RegisterCustomer.js'
import { removeAddress } from '../../src/commands/RemoveAddress.js'
import { requestRecovery } from '../../src/commands/RequestRecovery.js'
import { resetCustomer } from '../../src/commands/ResetCustomer.js'
import { EventBus } from '../../src/event-bus.js'
import { registerRules } from '../../src/rules/register-rules.js'
import { MemoryStore } from '../../src/store/memory-store.js'

let store: MemoryStore
let bus: EventBus

beforeEach(() => {
  store = new MemoryStore()
  bus = new EventBus()
  registerRules(store, bus)
})

async function register(overrides: Partial<Parameters<typeof registerCustomer>[2]> = {}) {
  return registerCustomer(store, bus, {
    email: 'jane@example.com',
    firstName: 'Jane',
    lastName: 'Doe',
    customerNumber: 'C-1',
    password: 'correct horse',
    ...overrides,
  })
}

describe('When Email is not already registered', () => {
  it('emits Customer Registered', async () => {
    const events = await register()
    expect(events.map((e) => e.type)).toContain('CustomerRegistered')
    expect(store.customers.has('jane@example.com')).toBe(true)
  })

  it('rejects a duplicate email', async () => {
    await register()
    await expect(register()).rejects.toThrow(/already registered/)
  })
})

describe('When Double Opt In Registration is enabled', () => {
  it('sends mail on Customer Registered', async () => {
    store.config.mailDoubleOptInRegistration = true
    const events = await register()
    expect(events.map((e) => e.type)).toEqual(['CustomerRegistered', 'MailSent'])
  })

  it('does not send mail when disabled', async () => {
    store.config.mailDoubleOptInRegistration = false
    const events = await register()
    expect(events.map((e) => e.type)).toEqual(['CustomerRegistered'])
  })
})

describe('When Double Opt In Registration is pending confirmation', () => {
  it('emits Customer Confirmed', async () => {
    store.config.mailDoubleOptInRegistration = true
    await register()
    const events = confirmCustomer(store, bus, { email: 'jane@example.com' })
    expect(events.map((e) => e.type)).toEqual(['CustomerConfirmed'])
    expect(store.customers.get('jane@example.com')?.active).toBe(true)
  })

  it('rejects confirmation when not pending', () => {
    expect(() => confirmCustomer(store, bus, { email: 'ghost@example.com' })).toThrow(/not found/)
  })
})

describe('When Email matches an existing Customer', () => {
  it('emits Recovery Requested', async () => {
    await register()
    const events = requestRecovery(store, bus, { email: 'jane@example.com' })
    expect(events.map((e) => e.type)).toEqual(['RecoveryRequested', 'MailSent'])
  })

  it('rejects an unknown email', () => {
    expect(() => requestRecovery(store, bus, { email: 'ghost@example.com' })).toThrow(/no customer matches/i)
  })
})

describe('When Hash is generated', () => {
  it('sends mail on Recovery Requested', async () => {
    await register()
    const events = requestRecovery(store, bus, { email: 'jane@example.com' })
    expect(events.map((e) => e.type)).toEqual(['RecoveryRequested', 'MailSent'])
  })
})

describe('When Hash is valid and unexpired', () => {
  it('emits Customer Reset', async () => {
    await register()
    const [recoveryRequested] = requestRecovery(store, bus, { email: 'jane@example.com' })
    const hash = (recoveryRequested.payload as { hash: string }).hash

    const events = await resetCustomer(store, bus, { hash, newPassword: 'new password' })
    expect(events.map((e) => e.type)).toEqual(['CustomerReset'])
  })

  it('rejects an expired hash', async () => {
    await register()
    const [recoveryRequested] = requestRecovery(store, bus, { email: 'jane@example.com' })
    const hash = (recoveryRequested.payload as { hash: string }).hash
    store.recoveries.get(hash)!.expiresAt = Date.now() - 1

    await expect(resetCustomer(store, bus, { hash, newPassword: 'new password' })).rejects.toThrow(/expired/)
  })
})

describe('When Is Default Billing Address is Yes', () => {
  it('activates the customer on Address Added', async () => {
    await register()
    const events = addAddress(store, bus, {
      customerEmail: 'jane@example.com',
      street: 'Main St 1',
      zipcode: '10115',
      city: 'Berlin',
      country: 'DE',
      firstName: 'Jane',
      lastName: 'Doe',
      phoneNumber: '+491234567',
      isDefaultBillingAddress: true,
      isDefaultShippingAddress: true,
    })
    expect(events.map((e) => e.type)).toEqual(['AddressAdded', 'CustomerActivated'])
    expect(store.customers.get('jane@example.com')?.active).toBe(true)
  })
})

describe('When Is Default Billing Address is No', () => {
  it('emits Address Removed', async () => {
    await register()
    const [addressAdded] = addAddress(store, bus, {
      customerEmail: 'jane@example.com',
      street: 'Main St 1',
      zipcode: '10115',
      city: 'Berlin',
      country: 'DE',
      firstName: 'Jane',
      lastName: 'Doe',
      phoneNumber: '+491234567',
      isDefaultBillingAddress: false,
      isDefaultShippingAddress: false,
    })
    const addressId = (addressAdded.payload as { id: string }).id

    const events = removeAddress(store, bus, { customerEmail: 'jane@example.com', addressId })
    expect(events.map((e) => e.type)).toEqual(['AddressRemoved'])
  })
})

describe('When Active is Yes', () => {
  it('emits Customer Authenticated', async () => {
    await register()
    activateCustomer(store, bus, { email: 'jane@example.com' })

    const events = await authenticateCustomer(store, bus, { email: 'jane@example.com', password: 'correct horse' })
    expect(events.map((e) => e.type)).toEqual(['CustomerAuthenticated'])
  })

  it('rejects authentication when not active', async () => {
    await register()
    await expect(
      authenticateCustomer(store, bus, { email: 'jane@example.com', password: 'correct horse' }),
    ).rejects.toThrow(/not active/)
  })

  it('rejects a wrong password', async () => {
    await register()
    activateCustomer(store, bus, { email: 'jane@example.com' })
    await expect(
      authenticateCustomer(store, bus, { email: 'jane@example.com', password: 'wrong' }),
    ).rejects.toThrow(/invalid credentials/i)
  })
})
