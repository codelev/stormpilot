# Domain Specification: Customers

Version: recent

## User Interface

```plantuml
@startuml
object "Account" as ui0 {
  Confirm Customer : Filled Button
  Reset Customer : Button
  Register Customer : Button
  Request Recovery : Button
  Authenticate Customer : Button
}
object "Profile" as ui1 {
}
object "Address Directory" as ui2 {
  Update Address : Outlined Button
  Add Address : Filled Button
  Show Address : Card
  Remove Address : Text Button
}
@enduml
```

## Application Programming Interface

```yaml
openapi: "3.1.0"
info:
  title: "Customers API"
  version: "1.0.0"
paths:
  /register-customer:
    post:
      summary: "Register Customer"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Customer'
      responses:
        "200":
          description: "SSE stream of events emitted by Register Customer"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/CustomerRegistered'
  /send-mail:
    post:
      summary: "Send Mail"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Mail'
      responses:
        "200":
          description: "SSE stream of events emitted by Send Mail"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/MailSent'
  /confirm-customer:
    post:
      summary: "Confirm Customer"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Customer'
      responses:
        "200":
          description: "SSE stream of events emitted by Confirm Customer"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/CustomerConfirmed'
  /request-recovery:
    post:
      summary: "Request Recovery"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Recovery'
      responses:
        "200":
          description: "SSE stream of events emitted by Request Recovery"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/RecoveryRequested'
  /reset-customer:
    post:
      summary: "Reset Customer"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Customer'
      responses:
        "200":
          description: "SSE stream of events emitted by Reset Customer"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/CustomerReset'
  /add-address:
    post:
      summary: "Add Address"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Address'
      responses:
        "200":
          description: "SSE stream of events emitted by Add Address"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/AddressAdded'
  /activate-customer:
    post:
      summary: "Activate Customer"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Customer'
      responses:
        "200":
          description: "SSE stream of events emitted by Activate Customer"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/CustomerActivated'
  /update-address:
    post:
      summary: "Update Address"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Address'
      responses:
        "200":
          description: "SSE stream of events emitted by Update Address"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/AddressUpdated'
  /remove-address:
    post:
      summary: "Remove Address"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Address'
      responses:
        "200":
          description: "SSE stream of events emitted by Remove Address"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/AddressRemoved'
  /show-address:
    post:
      summary: "Show Address"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Address'
      responses:
        "200":
          description: "SSE stream of events emitted by Show Address"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/AddressShown'
  /authenticate-customer:
    post:
      summary: "Authenticate Customer"
      requestBody:
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Customer'
      responses:
        "200":
          description: "SSE stream of events emitted by Authenticate Customer"
          content:
            text/event-stream:
              schema:
                oneOf:
                  - $ref: '#/components/schemas/CustomerAuthenticated'
components:
  schemas:
    Customer:
      type: object
      properties:
        Email:
          type: string
        "First Name":
          type: string
        "Last Name":
          type: string
        "Customer Number":
          type: string
        Active:
          type: boolean
        Group:
          type: string
        Company:
          type: string
        Birthday:
          type: string
        Address:
          type: string
        "Password Hash":
          type: string
    Mail:
      type: object
      properties: {}
    Recovery:
      type: object
      properties:
        Hash:
          type: string
        Customer:
          type: string
    Address:
      type: object
      properties:
        Street:
          type: string
        Zipcode:
          type: string
        City:
          type: string
        Country:
          type: string
        "First Name":
          type: string
        "Last Name":
          type: string
        "Phone Number":
          type: string
        "Is Default Billing Address":
          type: boolean
        "Is Default Shipping Address":
          type: boolean
    CustomerRegistered:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    MailSent:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    CustomerConfirmed:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    RecoveryRequested:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    CustomerReset:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    AddressAdded:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    CustomerActivated:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    AddressUpdated:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    AddressRemoved:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    AddressShown:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
    CustomerAuthenticated:
      type: object
      properties:
        createdAt:
          type: string
        version:
          type: number
        payload:
          type: object
```

## Data Model

```plantuml
@startuml
object "Customer" as dm0 {
  Email : Text
  First Name : Text
  Last Name : Text
  Customer Number : Text
  Active : Yes/No
  Group : Text
  Company : Text
  Birthday : Timestamp
  Password Hash : Text
}
object "Recovery" as dm1 {
  Hash : Text
}
object "Address" as dm2 {
  Street : Text
  Zipcode : Text
  City : Text
  Country : Text
  First Name : Text
  Last Name : Text
  Phone Number : Text
  Is Default Billing Address : Yes/No
  Is Default Shipping Address : Yes/No
}
dm0 *-- dm2 : Address
dm1 *-- dm0 : Customer
@enduml
```

## Behavior

```gherkin
Scenario: When Email is not already registered
  Given Customer exists
  And Customer Email is not already registered
  When the rule trigger fires
  And "Register Customer" is executed
  Then "Customer Registered" is emitted

Scenario: When Double Opt In Registration is enabled
  Given Mail exists
  And Mail Double Opt In Registration is enabled
  When "Customer Registered"
  And "Send Mail" is executed
  Then "Mail Sent" is emitted

Scenario: When Double Opt In Registration is pending confirmation
  Given Customer exists
  And Customer Double Opt In Registration is pending confirmation
  When the rule trigger fires
  And "Confirm Customer" is executed
  Then "Customer Confirmed" is emitted

Scenario: When Email matches an existing Customer
  Given Recovery exists
  And Recovery Email matches an existing Customer
  When the rule trigger fires
  And "Request Recovery" is executed
  Then "Recovery Requested" is emitted

Scenario: When Hash is generated
  Given Mail exists
  And Mail Hash is generated
  When "Recovery Requested"
  And "Send Mail" is executed
  Then "Mail Sent" is emitted

Scenario: When Hash is valid and unexpired
  Given Customer exists
  And Customer Hash is valid and unexpired
  When the rule trigger fires
  And "Reset Customer" is executed
  Then "Customer Reset" is emitted

Scenario: When Is Default Billing Address is Yes
  Given Customer exists
  And Customer Is Default Billing Address is Yes
  When "Address Added"
  And "Activate Customer" is executed
  Then "Customer Activated" is emitted

Scenario: When Is Default Billing Address is No
  Given Address exists
  And Address Is Default Billing Address is No
  When the rule trigger fires
  And "Remove Address" is executed
  Then "Address Removed" is emitted

Scenario: When Active is Yes
  Given Customer exists
  And Customer Active is Yes
  When the rule trigger fires
  And "Authenticate Customer" is executed
  Then "Customer Authenticated" is emitted

```
