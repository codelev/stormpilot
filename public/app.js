// Minimal client for the command endpoints. Each POST responds with an SSE
// body (possibly several events, e.g. CustomerRegistered + MailSent) that
// ends as soon as the command and its cascades finish — so a plain fetch +
// text parse is enough, no need to keep a connection open.
async function postCommand(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const text = await res.text()

  if (!res.ok) {
    const message = JSON.parse(text).error
    throw new Error(message)
  }

  return text
    .trim()
    .split('\n\n')
    .filter(Boolean)
    .map((block) => {
      const data = block.split('\n').find((line) => line.startsWith('data: '))
      return JSON.parse(data.slice('data: '.length))
    })
}

function logEvents(el, events) {
  for (const event of events) {
    el.textContent += `${event.type} ${JSON.stringify(event.payload)}\n`
  }
  el.scrollTop = el.scrollHeight
}

function logError(el, error) {
  const line = document.createElement('div')
  line.className = 'err'
  line.textContent = `Error: ${error.message}`
  el.appendChild(line)
  el.scrollTop = el.scrollHeight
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
