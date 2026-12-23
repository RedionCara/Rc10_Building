// Where the contact form goes.
// Set VITE_INQUIRY_ENDPOINT (see .env.example) to POST inquiries as JSON to your
// backend or form service. Without it, the visitor's email app opens with the
// inquiry filled in, so no message is silently lost.
import { mailto } from '../data/contact'

const ENDPOINT = import.meta.env.VITE_INQUIRY_ENDPOINT
const TIMEOUT = 15000

/** Resolves to 'sent' or 'email'; rejects when the endpoint fails. */
export async function submitInquiry(data, { subject, message }) {
  if (!ENDPOINT) {
    window.location.href = mailto(subject, message)
    return 'email'
  }
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(TIMEOUT),
  })
  if (!response.ok) throw new Error(`Inquiry endpoint answered ${response.status}`)
  return 'sent'
}
