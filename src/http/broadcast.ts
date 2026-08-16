import { Response } from 'express'
import { Address, Customer, Recovery } from '../domain/customer.js'
import { DomainEvent } from '../events/event.js'
import { MailSentPayload } from '../events/MailSent.js'
import { toWireAddress, toWireCustomer, toWireRecovery } from '../rpc/wire.js'
import { MemoryStore } from '../store/memory-store.js'

const CUSTOMER_PAYLOAD_EVENTS = new Set([
  'CustomerRegistered',
  'CustomerConfirmed',
  'CustomerReset',
  'CustomerActivated',
  'CustomerAuthenticated',
])
const ADDRESS_PAYLOAD_EVENTS = new Set(['AddressAdded', 'AddressUpdated', 'AddressRemoved', 'AddressShown'])

/** Which customer owns `event`, i.e. whose /events connections may see it. */
function ownerOf(event: DomainEvent): string | undefined {
  if (CUSTOMER_PAYLOAD_EVENTS.has(event.type)) return (event.payload as Customer).email
  if (ADDRESS_PAYLOAD_EVENTS.has(event.type)) return (event.payload as Address).customerEmail
  if (event.type === 'RecoveryRequested') return (event.payload as Recovery).customerEmail
  if (event.type === 'MailSent') return (event.payload as MailSentPayload).to
  return undefined
}

/**
 * Fans out domain events to the `/events` SSE connections of the customer
 * they belong to. Per README: "SSE streams are scoped per authenticated
 * session; never emit one customer's event on another customer's connection."
 */
export class EventBroadcaster {
  private connections = new Map<string, Set<Response>>()

  constructor(private store: MemoryStore) {}

  subscribe(customerEmail: string, res: Response): void {
    const set = this.connections.get(customerEmail) ?? new Set<Response>()
    set.add(res)
    this.connections.set(customerEmail, set)
    res.on('close', () => set.delete(res))
  }

  publish(event: DomainEvent): void {
    const owner = ownerOf(event)
    if (!owner) return
    const wireEvent = { ...event, payload: this.toWirePayload(event) }
    for (const res of this.connections.get(owner) ?? []) {
      res.write(`event: ${event.type}\n`)
      res.write(`data: ${JSON.stringify(wireEvent)}\n\n`)
    }
  }

  publishAll(events: DomainEvent[]): void {
    for (const event of events) this.publish(event)
  }

  /** Strips internal-only fields so the payload matches specs.md's schemas. */
  private toWirePayload(event: DomainEvent): unknown {
    if (CUSTOMER_PAYLOAD_EVENTS.has(event.type)) return toWireCustomer(this.store, event.payload as Customer)
    if (ADDRESS_PAYLOAD_EVENTS.has(event.type)) return toWireAddress(event.payload as Address)
    if (event.type === 'RecoveryRequested') return toWireRecovery(this.store, event.payload as Recovery)
    return event.payload
  }
}
