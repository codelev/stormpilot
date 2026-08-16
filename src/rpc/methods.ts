import { activateCustomer } from '../commands/ActivateCustomer.js'
import { addAddress } from '../commands/AddAddress.js'
import { authenticateCustomer } from '../commands/AuthenticateCustomer.js'
import { confirmCustomer } from '../commands/ConfirmCustomer.js'
import { registerCustomer } from '../commands/RegisterCustomer.js'
import { removeAddress } from '../commands/RemoveAddress.js'
import { requestRecovery } from '../commands/RequestRecovery.js'
import { resetCustomer } from '../commands/ResetCustomer.js'
import { sendMail } from '../commands/SendMail.js'
import { showAddress } from '../commands/ShowAddress.js'
import { updateAddress } from '../commands/UpdateAddress.js'
import { Address, Customer, Recovery } from '../domain/customer.js'
import { EventBus } from '../event-bus.js'
import { DomainEvent } from '../events/event.js'
import { EventBroadcaster } from '../http/broadcast.js'
import { Session } from '../session.js'
import { MemoryStore } from '../store/memory-store.js'
import { toWireAddress, toWireCustomer, toWireRecovery } from './wire.js'

interface CustomerParam {
  email: string
  firstName?: string
  lastName?: string
  customerNumber?: string
  group?: string
  company?: string
  birthday?: string
  // `address` (Address[]) is server-managed via the Address Directory commands, never client-submitted.
  passwordHash?: string
}

interface RecoveryParam {
  hash?: string
  // `customer` (a full Customer) is server-resolved from the hash, never client-submitted.
}

interface AddressParam {
  street: string
  zipcode: string
  city: string
  country: string
  firstName: string
  lastName: string
  phoneNumber: string
  isDefaultBillingAddress: boolean
  isDefaultShippingAddress: boolean
}

export interface RpcContext {
  store: MemoryStore
  bus: EventBus
  session: Session
  broadcaster: EventBroadcaster
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type RpcMethod = (ctx: RpcContext, params: any) => unknown | Promise<unknown>

function publish(ctx: RpcContext, events: DomainEvent[]): DomainEvent[] {
  ctx.broadcaster.publishAll(events)
  return events
}

function requireSession(ctx: RpcContext): string {
  if (!ctx.session.customerEmail) throw new Error('Not authenticated')
  return ctx.session.customerEmail
}

export const methods: Record<string, RpcMethod> = {
  'customers.registerCustomer': async (ctx, { customer }: { customer: CustomerParam }) => {
    const events = publish(
      ctx,
      await registerCustomer(ctx.store, ctx.bus, {
        email: customer.email,
        firstName: customer.firstName ?? '',
        lastName: customer.lastName ?? '',
        customerNumber: customer.customerNumber ?? '',
        password: customer.passwordHash ?? '',
        group: customer.group,
        company: customer.company,
        birthday: customer.birthday,
      }),
    )
    return { customer: toWireCustomer(ctx.store, events[0].payload as Customer) }
  },

  'customers.sendMail': (ctx) => {
    publish(ctx, sendMail(ctx.bus, {}))
    return { mail: {} }
  },

  'customers.confirmCustomer': (ctx, { customer }: { customer: CustomerParam }) => {
    const events = publish(ctx, confirmCustomer(ctx.store, ctx.bus, { email: customer.email }))
    return { customer: toWireCustomer(ctx.store, events[0].payload as Customer) }
  },

  'customers.requestRecovery': (ctx, { customer }: { customer: CustomerParam }) => {
    const events = publish(ctx, requestRecovery(ctx.store, ctx.bus, { email: customer.email }))
    return { mail: {}, recovery: toWireRecovery(ctx.store, events[0].payload as Recovery) }
  },

  'customers.resetCustomer': async (
    ctx,
    { customer, recovery }: { customer: CustomerParam; recovery: RecoveryParam },
  ) => {
    const events = publish(
      ctx,
      await resetCustomer(ctx.store, ctx.bus, {
        hash: recovery.hash ?? '',
        newPassword: customer.passwordHash ?? '',
      }),
    )
    return { customer: toWireCustomer(ctx.store, events[0].payload as Customer) }
  },

  'customers.addAddress': (ctx, { addressDirectory }: { addressDirectory: AddressParam }) => {
    const customerEmail = requireSession(ctx)
    const events = publish(ctx, addAddress(ctx.store, ctx.bus, { ...addressDirectory, customerEmail }))
    return { address: toWireAddress(events[0].payload as Address) }
  },

  'customers.activateCustomer': (ctx, { customer }: { customer: CustomerParam }) => {
    const events = publish(ctx, activateCustomer(ctx.store, ctx.bus, { email: customer.email }))
    return { customer: toWireCustomer(ctx.store, events[0].payload as Customer) }
  },

  'customers.updateAddress': (ctx, { addressDirectory }: { addressDirectory: AddressParam }) => {
    const customerEmail = requireSession(ctx)
    const events = publish(ctx, updateAddress(ctx.store, ctx.bus, { ...addressDirectory, customerEmail }))
    return { address: toWireAddress(events[0].payload as Address) }
  },

  'customers.removeAddress': (ctx, { addressDirectory }: { addressDirectory: AddressParam }) => {
    const customerEmail = requireSession(ctx)
    const events = publish(ctx, removeAddress(ctx.store, ctx.bus, { ...addressDirectory, customerEmail }))
    return { address: toWireAddress(events[0].payload as Address) }
  },

  'customers.showAddress': (ctx, { addressDirectory }: { addressDirectory: AddressParam }) => {
    const customerEmail = requireSession(ctx)
    const events = publish(ctx, showAddress(ctx.store, ctx.bus, { ...addressDirectory, customerEmail }))
    return { address: toWireAddress(events[0].payload as Address) }
  },

  'customers.authenticateCustomer': async (ctx, { customer }: { customer: CustomerParam }) => {
    const events = publish(
      ctx,
      await authenticateCustomer(ctx.store, ctx.bus, {
        email: customer.email,
        password: customer.passwordHash ?? '',
      }),
    )
    ctx.session.customerEmail = customer.email
    return { customer: toWireCustomer(ctx.store, events[0].payload as Customer) }
  },
}
