import { Request, Response } from 'express'
import { EventBroadcaster } from '../http/broadcast.js'
import { Session } from '../session.js'
import { MemoryStore } from '../store/memory-store.js'
import { EventBus } from '../event-bus.js'
import { methods } from './methods.js'

interface JsonRpcRequest {
  jsonrpc: '2.0'
  id: string | number | null
  method: string
  params?: Record<string, unknown>
}

interface JsonRpcResponse {
  jsonrpc: '2.0'
  id: string | number | null
  result?: unknown
  error?: { code: number; message: string }
}

async function handleOne(
  store: MemoryStore,
  bus: EventBus,
  session: Session,
  broadcaster: EventBroadcaster,
  request: JsonRpcRequest,
): Promise<JsonRpcResponse> {
  const method = methods[request.method]
  if (!method) {
    return {
      jsonrpc: '2.0',
      id: request.id,
      error: { code: -32601, message: `Method not found: ${request.method}` },
    }
  }
  try {
    const result = await method({ store, bus, session, broadcaster }, request.params ?? {})
    return { jsonrpc: '2.0', id: request.id, result }
  } catch (error) {
    return { jsonrpc: '2.0', id: request.id, error: { code: -32000, message: (error as Error).message } }
  }
}

export function rpcHandler(store: MemoryStore, bus: EventBus, broadcaster: EventBroadcaster) {
  return async (req: Request, res: Response) => {
    const session = res.locals.session as Session
    const body = req.body as JsonRpcRequest | JsonRpcRequest[]

    const response = Array.isArray(body)
      ? await Promise.all(body.map((r) => handleOne(store, bus, session, broadcaster, r)))
      : await handleOne(store, bus, session, broadcaster, body)

    res.json(response)
  }
}
