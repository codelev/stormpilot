import { DomainEvent } from './events/event.js'

type Handler = (event: DomainEvent, publish: (event: DomainEvent) => void) => void

export class EventBus {
  private handlers = new Map<string, Handler[]>()

  on(eventType: string, handler: Handler): void {
    const list = this.handlers.get(eventType) ?? []
    list.push(handler)
    this.handlers.set(eventType, list)
  }

  /** Emits `event` and every event it cascades into, in emission order. */
  emit(event: DomainEvent): DomainEvent[] {
    const emitted: DomainEvent[] = [event]
    const publish = (next: DomainEvent) => {
      emitted.push(...this.emit(next))
    }
    for (const handler of this.handlers.get(event.type) ?? []) {
      handler(event, publish)
    }
    return emitted
  }
}
