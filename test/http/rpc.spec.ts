import { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createApp } from '../../src/app.js'

let baseUrl: string
let close: () => Promise<void>

beforeAll(async () => {
  const server = createApp().listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  close = () => new Promise((resolve) => server.close(() => resolve()))
})

afterAll(() => close())

function sidFrom(res: Response): string {
  const setCookie = res.headers.get('set-cookie') ?? ''
  const match = /sid=[^;]+/.exec(setCookie)
  if (!match) throw new Error('No session cookie set')
  return match[0]
}

async function rpc(sid: string | undefined, method: string, params: unknown) {
  const res = await fetch(`${baseUrl}/rpc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(sid ? { Cookie: sid } : {}) },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  const sessionCookie = sid ?? sidFrom(res)
  const body = (await res.json()) as { result?: unknown; error?: { code: number; message: string } }
  return { sid: sessionCookie, ...body }
}

async function registerAndAuthenticate(email: string) {
  const { sid } = await rpc(undefined, 'customers.registerCustomer', {
    customer: { email, firstName: 'A', lastName: 'B', customerNumber: 'C-1', passwordHash: 'secret pw' },
  })
  await rpc(sid, 'customers.activateCustomer', { customer: { email } })
  await rpc(sid, 'customers.authenticateCustomer', { customer: { email, passwordHash: 'secret pw' } })
  return sid
}

async function collectEvents(
  sid: string,
  signal: AbortSignal,
): Promise<Array<{ type: string; payload: unknown }>> {
  const res = await fetch(`${baseUrl}/events`, { headers: { Cookie: sid }, signal })
  const events: Array<{ type: string; payload: unknown }> = []
  const reader = res.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  ;(async () => {
    try {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) return
        buffer += decoder.decode(value, { stream: true })
        const frames = buffer.split('\n\n')
        buffer = frames.pop() ?? ''
        for (const frame of frames) {
          const dataLine = frame.split('\n').find((l) => l.startsWith('data: '))
          if (dataLine) events.push(JSON.parse(dataLine.slice('data: '.length)))
        }
      }
    } catch {
      // aborted
    }
  })()
  return events
}

describe('POST /rpc', () => {
  it('returns a JSON-RPC error for an unknown method', async () => {
    const { error } = await rpc(undefined, 'customers.doesNotExist', {})
    expect(error?.code).toBe(-32601)
  })

  it('dispatches a known method and returns its result', async () => {
    const { result } = await rpc(undefined, 'customers.registerCustomer', {
      customer: {
        email: 'dispatch@example.com',
        firstName: 'A',
        lastName: 'B',
        customerNumber: 'C-1',
        passwordHash: 'pw',
      },
    })
    const { customer } = result as { customer: { email: string; address: unknown[]; passwordHash?: unknown } }
    expect(customer.email).toBe('dispatch@example.com')
    expect(customer.passwordHash).toBeUndefined()
    expect(customer.address).toEqual([])
  })

  it("embeds a Customer's addresses and a Recovery's Customer per specs.md", async () => {
    const sid = await registerAndAuthenticate('nested-shapes@example.com')
    await rpc(sid, 'customers.addAddress', {
      addressDirectory: {
        street: 'Main St 1',
        zipcode: '10115',
        city: 'Berlin',
        country: 'DE',
        firstName: 'A',
        lastName: 'B',
        phoneNumber: '1',
        isDefaultBillingAddress: false,
        isDefaultShippingAddress: false,
      },
    })

    const { result: activateResult } = await rpc(sid, 'customers.activateCustomer', {
      customer: { email: 'nested-shapes@example.com' },
    })
    const { customer } = activateResult as { customer: { address: Array<{ street: string }> } }
    expect(customer.address).toEqual([expect.objectContaining({ street: 'Main St 1' })])

    const { result: recoveryResult } = await rpc(sid, 'customers.requestRecovery', {
      customer: { email: 'nested-shapes@example.com' },
    })
    const { recovery } = recoveryResult as {
      recovery: { customer: { email: string; passwordHash?: unknown } }
    }
    expect(recovery.customer.email).toBe('nested-shapes@example.com')
    expect(recovery.customer.passwordHash).toBeUndefined()
  })
})

describe('GET /events', () => {
  it('rejects an unauthenticated connection', async () => {
    const res = await fetch(`${baseUrl}/events`)
    expect(res.status).toBe(401)
  })

  it("never emits one customer's event on another customer's connection", async () => {
    const sidA = await registerAndAuthenticate('customer-a@example.com')
    const sidB = await registerAndAuthenticate('customer-b@example.com')

    const controller = new AbortController()
    const eventsForA = await collectEvents(sidA, controller.signal)

    // A's own action should reach A's stream.
    await rpc(sidA, 'customers.addAddress', {
      addressDirectory: {
        street: 'A St',
        zipcode: '1',
        city: 'X',
        country: 'DE',
        firstName: 'A',
        lastName: 'B',
        phoneNumber: '1',
        isDefaultBillingAddress: true,
        isDefaultShippingAddress: true,
      },
    })
    // B's action must not leak onto A's stream.
    await rpc(sidB, 'customers.addAddress', {
      addressDirectory: {
        street: 'B St',
        zipcode: '2',
        city: 'Y',
        country: 'DE',
        firstName: 'X',
        lastName: 'Y',
        phoneNumber: '2',
        isDefaultBillingAddress: true,
        isDefaultShippingAddress: true,
      },
    })

    await new Promise((resolve) => setTimeout(resolve, 100))
    controller.abort()

    expect(eventsForA.some((e) => e.type === 'CustomerActivated')).toBe(true)
    expect(eventsForA.some((e) => (e.payload as { email?: string }).email === 'customer-b@example.com')).toBe(
      false,
    )
  })
})
