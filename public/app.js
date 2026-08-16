// Minimal client for the JSON-RPC 2.0 API at /rpc.
let rpcId = 0

async function callRpc(method, params) {
  const res = await fetch('/rpc', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method, params }),
  })
  const body = await res.json()
  if (body.error) throw new Error(body.error.message)
  return body.result
}

function currentCustomer() {
  const raw = sessionStorage.getItem('customer')
  return raw ? JSON.parse(raw) : null
}

function setCurrentCustomer(customer) {
  sessionStorage.setItem('customer', JSON.stringify(customer))
}

function addressesFor(email) {
  const raw = localStorage.getItem(`addresses:${email}`)
  return raw ? JSON.parse(raw) : []
}

function saveAddressesFor(email, addresses) {
  localStorage.setItem(`addresses:${email}`, JSON.stringify(addresses))
}
