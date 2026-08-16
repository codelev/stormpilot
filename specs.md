# Domain Specification: Customers

Version: recent

## User Interface

Paste into the [PlantUML Web Editor](https://editor.plantuml.com/) to explore.

### Account

```plantuml
@startsalt
{
  {^"Customer"
    Email | "email"
    First Name | "firstName"
    Last Name | "lastName"
    Customer Number | "customerNumber"
    Active | (X) No | () Yes
    Group | "group"
    Company | "company"
    Birthday | ^birthday^
    Address | ^address^
    Password Hash | "passwordHash"
  }
  {^"Recovery"
    Hash | "hash"
    Customer | ^customer^
  }
  [Confirm Customer] | [Reset Customer] | [Register Customer] | [Request Recovery] | [Authenticate Customer]
}
@endsalt
```

### Profile

```plantuml
@startsalt
{
  {^"Customer"
    Email | "email"
    First Name | "firstName"
    Last Name | "lastName"
    Customer Number | "customerNumber"
    Active | (X) No | () Yes
    Group | "group"
    Company | "company"
    Birthday | ^birthday^
    Address | ^address^
    Password Hash | "passwordHash"
  }
}
@endsalt
```

### Address Directory

```plantuml
@startsalt
{
  {^"Address"
    Street | "street"
    Zipcode | "zipcode"
    City | "city"
    Country | "country"
    First Name | "firstName"
    Last Name | "lastName"
    Phone Number | "phoneNumber"
    Is Default Billing Address | (X) No | () Yes
    Is Default Shipping Address | (X) No | () Yes
  }
  [Update Address] | [Add Address] | [Show Address] | [Remove Address]
}
@endsalt
```

## Application Programming Interface

Paste into the [OpenRPC Playground](https://playground.open-rpc.org/) to explore and call it interactively.

```json
{
  "openrpc": "1.2.6",
  "info": {
    "title": "Customers API",
    "version": "recent"
  },
  "methods": [
    {
      "name": "customers.registerCustomer",
      "summary": "Register Customer",
      "params": [
        {
          "name": "customer",
          "schema": {
            "$ref": "#/components/schemas/Customer"
          }
        },
        {
          "name": "recovery",
          "schema": {
            "$ref": "#/components/schemas/Recovery"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "customer": {
              "$ref": "#/components/schemas/Customer"
            }
          }
        }
      }
    },
    {
      "name": "customers.sendMail",
      "summary": "Send Mail",
      "params": [
        {
          "name": "mail",
          "schema": {
            "$ref": "#/components/schemas/Mail"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "mail": {
              "$ref": "#/components/schemas/Mail"
            },
            "recovery": {
              "$ref": "#/components/schemas/Recovery"
            }
          }
        }
      }
    },
    {
      "name": "customers.confirmCustomer",
      "summary": "Confirm Customer",
      "params": [
        {
          "name": "customer",
          "schema": {
            "$ref": "#/components/schemas/Customer"
          }
        },
        {
          "name": "recovery",
          "schema": {
            "$ref": "#/components/schemas/Recovery"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "customer": {
              "$ref": "#/components/schemas/Customer"
            }
          }
        }
      }
    },
    {
      "name": "customers.requestRecovery",
      "summary": "Request Recovery",
      "params": [
        {
          "name": "customer",
          "schema": {
            "$ref": "#/components/schemas/Customer"
          }
        },
        {
          "name": "recovery",
          "schema": {
            "$ref": "#/components/schemas/Recovery"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "mail": {
              "$ref": "#/components/schemas/Mail"
            },
            "recovery": {
              "$ref": "#/components/schemas/Recovery"
            }
          }
        }
      }
    },
    {
      "name": "customers.resetCustomer",
      "summary": "Reset Customer",
      "params": [
        {
          "name": "customer",
          "schema": {
            "$ref": "#/components/schemas/Customer"
          }
        },
        {
          "name": "recovery",
          "schema": {
            "$ref": "#/components/schemas/Recovery"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "customer": {
              "$ref": "#/components/schemas/Customer"
            }
          }
        }
      }
    },
    {
      "name": "customers.addAddress",
      "summary": "Add Address",
      "params": [
        {
          "name": "addressDirectory",
          "schema": {
            "$ref": "#/components/schemas/Address"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "address": {
              "$ref": "#/components/schemas/Address"
            }
          }
        }
      }
    },
    {
      "name": "customers.activateCustomer",
      "summary": "Activate Customer",
      "params": [
        {
          "name": "customer",
          "schema": {
            "$ref": "#/components/schemas/Customer"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "customer": {
              "$ref": "#/components/schemas/Customer"
            }
          }
        }
      }
    },
    {
      "name": "customers.updateAddress",
      "summary": "Update Address",
      "params": [
        {
          "name": "addressDirectory",
          "schema": {
            "$ref": "#/components/schemas/Address"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "address": {
              "$ref": "#/components/schemas/Address"
            }
          }
        }
      }
    },
    {
      "name": "customers.removeAddress",
      "summary": "Remove Address",
      "params": [
        {
          "name": "addressDirectory",
          "schema": {
            "$ref": "#/components/schemas/Address"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "address": {
              "$ref": "#/components/schemas/Address"
            }
          }
        }
      }
    },
    {
      "name": "customers.showAddress",
      "summary": "Show Address",
      "params": [
        {
          "name": "addressDirectory",
          "schema": {
            "$ref": "#/components/schemas/Address"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "address": {
              "$ref": "#/components/schemas/Address"
            }
          }
        }
      }
    },
    {
      "name": "customers.authenticateCustomer",
      "summary": "Authenticate Customer",
      "params": [
        {
          "name": "customer",
          "schema": {
            "$ref": "#/components/schemas/Customer"
          }
        },
        {
          "name": "recovery",
          "schema": {
            "$ref": "#/components/schemas/Recovery"
          }
        }
      ],
      "result": {
        "name": "result",
        "schema": {
          "type": "object",
          "properties": {
            "customer": {
              "$ref": "#/components/schemas/Customer"
            }
          }
        }
      }
    },
    {
      "name": "events",
      "summary": "One SSE event stream per app.",
      "x-sse": true,
      "params": [],
      "result": {
        "name": "event",
        "schema": {
          "$ref": "#/components/schemas/Event"
        }
      }
    }
  ],
  "components": {
    "schemas": {
      "Customer": {
        "type": "object",
        "description": "A person or company registered on the storefront, identified by a unique email address.",
        "properties": {
          "email": {
            "type": "string"
          },
          "firstName": {
            "type": "string"
          },
          "lastName": {
            "type": "string"
          },
          "customerNumber": {
            "type": "string"
          },
          "active": {
            "type": "boolean"
          },
          "group": {
            "type": "string"
          },
          "company": {
            "type": "string"
          },
          "birthday": {
            "type": "string"
          },
          "address": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/Address"
            }
          },
          "passwordHash": {
            "type": "string"
          }
        }
      },
      "Recovery": {
        "type": "object",
        "description": "A time-limited token issued to let a Customer reset a forgotten password.",
        "properties": {
          "hash": {
            "type": "string"
          },
          "customer": {
            "$ref": "#/components/schemas/Customer"
          }
        }
      },
      "Mail": {
        "type": "object",
        "description": "The external email delivery provider used to send transactional messages to a Shopper.",
        "properties": {}
      },
      "Address": {
        "type": "object",
        "description": "A billing or shipping address linked to a Customer, capturing recipient and location details.",
        "properties": {
          "street": {
            "type": "string"
          },
          "zipcode": {
            "type": "string"
          },
          "city": {
            "type": "string"
          },
          "country": {
            "type": "string"
          },
          "firstName": {
            "type": "string"
          },
          "lastName": {
            "type": "string"
          },
          "phoneNumber": {
            "type": "string"
          },
          "isDefaultBillingAddress": {
            "type": "boolean"
          },
          "isDefaultShippingAddress": {
            "type": "boolean"
          }
        }
      },
      "Event": {
        "type": "object",
        "properties": {
          "type": {
            "type": "string",
            "enum": [
              "CustomerRegistered",
              "CustomerConfirmed",
              "CustomerReset",
              "CustomerActivated",
              "CustomerAuthenticated",
              "RecoveryRequested",
              "MailSent",
              "AddressAdded",
              "AddressUpdated",
              "AddressRemoved",
              "AddressShown"
            ]
          },
          "createdAt": {
            "type": "string"
          },
          "version": {
            "type": "number"
          },
          "payload": {
            "type": "object"
          }
        }
      }
    }
  },
  "externalDocs": {
    "description": "StormPilot",
    "url": "https://stormpilot.codelev.com/explore"
  }
}
```

## Data Model

Paste into the [PlantUML Web Editor](https://editor.plantuml.com/) to explore.

```plantuml
@startuml
object "Customer" as dm0 {
  email : Text
  firstName : Text
  lastName : Text
  customerNumber : Text
  active : Yes/No
  group : Text
  company : Text
  birthday : Timestamp
  passwordHash : Text
}
object "Recovery" as dm1 {
  hash : Text
}
object "Address" as dm2 {
  street : Text
  zipcode : Text
  city : Text
  country : Text
  firstName : Text
  lastName : Text
  phoneNumber : Text
  isDefaultBillingAddress : Yes/No
  isDefaultShippingAddress : Yes/No
}
dm0 *-- dm2 : address
dm1 *-- dm0 : customer
@enduml
```

## Behavior

```gherkin
@customers.registerCustomer
Scenario: When Email is not already registered
  Given Customer exists
  And Customer email is not already registered
  When the rule trigger fires
  And "registerCustomer" is executed
  Then "CustomerRegistered" is emitted

@customers.sendMail
Scenario: When Double Opt In Registration is enabled
  Given Mail exists
  And Mail doubleOptInRegistration is enabled
  When "CustomerRegistered"
  And "sendMail" is executed
  Then "MailSent" is emitted

@customers.confirmCustomer
Scenario: When Double Opt In Registration is pending confirmation
  Given Customer exists
  And Customer doubleOptInRegistration is pending confirmation
  When the rule trigger fires
  And "confirmCustomer" is executed
  Then "CustomerConfirmed" is emitted

@customers.requestRecovery
Scenario: When Email matches an existing Customer
  Given Recovery exists
  And Recovery email matches an existing Customer
  When the rule trigger fires
  And "requestRecovery" is executed
  Then "RecoveryRequested" is emitted

@customers.sendMail
Scenario: When Hash is generated
  Given Mail exists
  And Mail hash is generated
  When "RecoveryRequested"
  And "sendMail" is executed
  Then "MailSent" is emitted

@customers.resetCustomer
Scenario: When Hash is valid and unexpired
  Given Customer exists
  And Customer hash is valid and unexpired
  When the rule trigger fires
  And "resetCustomer" is executed
  Then "CustomerReset" is emitted

@customers.activateCustomer
Scenario: When Is Default Billing Address is Yes
  Given Customer exists
  And Customer isDefaultBillingAddress is Yes
  When "AddressAdded"
  And "activateCustomer" is executed
  Then "CustomerActivated" is emitted

@customers.removeAddress
Scenario: When Is Default Billing Address is No
  Given Address exists
  And Address isDefaultBillingAddress is No
  When the rule trigger fires
  And "removeAddress" is executed
  Then "AddressRemoved" is emitted

@customers.authenticateCustomer
Scenario: When Active is Yes
  Given Customer exists
  And Customer active is Yes
  When the rule trigger fires
  And "authenticateCustomer" is executed
  Then "CustomerAuthenticated" is emitted

```
