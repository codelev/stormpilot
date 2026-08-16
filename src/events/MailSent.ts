import { createEvent, DomainEvent } from './event.js'

export interface MailSentPayload {
  to?: string
  subject?: string
}

export type MailSent = DomainEvent<MailSentPayload>

export function MailSent(payload: MailSentPayload): MailSent {
  return createEvent('MailSent', payload)
}
