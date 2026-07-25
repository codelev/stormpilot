import { EventBus } from '../event-bus.js'
import { MailSent, MailSentPayload } from '../events/MailSent.js'

export function sendMail(bus: EventBus, input: MailSentPayload) {
  return bus.emit(MailSent(input))
}
