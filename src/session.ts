import crypto from 'node:crypto'

export interface Session {
  id: string
  customerEmail: string | null
}

export class SessionStore {
  private sessions = new Map<string, Session>()

  create(): Session {
    const session: Session = { id: crypto.randomUUID(), customerEmail: null }
    this.sessions.set(session.id, session)
    return session
  }

  get(id: string): Session | undefined {
    return this.sessions.get(id)
  }

  authenticate(id: string, customerEmail: string): void {
    const session = this.sessions.get(id)
    if (session) session.customerEmail = customerEmail
  }
}
