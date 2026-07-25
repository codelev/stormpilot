export interface Customer {
  email: string
  firstName: string
  lastName: string
  customerNumber: string
  active: boolean
  group?: string
  company?: string
  birthday?: string
  passwordHash: string
  pendingConfirmation: boolean
}

export interface Address {
  id: string
  customerEmail: string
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

export interface Recovery {
  hash: string
  customerEmail: string
  expiresAt: number
}
