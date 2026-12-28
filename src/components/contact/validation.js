const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^\+?[\d\s()/-]+$/

const digits = (value) => value.replace(/\D/g, '').length

const PREFIX = '+355'

/** What an empty phone field shows once it is entered. */
export const PHONE_START = `${PREFIX} `
/** Drops a prefix without a number, and turns 069 … into +355 69 … */
export function tidyPhone(value) {
  const phone = value.trim()
  if (phone === PREFIX) return ''
  return /^0[1-9]/.test(phone) ? PHONE_START + phone.slice(1) : phone
}

const RULES = {
  name: (value) => value.trim().length >= 2,
  email: (value) => EMAIL.test(value.trim()),
  phone: (value) => PHONE.test(value.trim()) && digits(value) >= 7 && digits(value) <= 15,
  interest: Boolean,
}

export const FIELDS = Object.keys(RULES)
export const isValid = (field, value) => RULES[field](value)
