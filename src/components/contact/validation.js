const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^\+?[\d\s()/-]+$/

const digits = (value) => value.replace(/\D/g, '').length

const RULES = {
  name: (value) => value.trim().length >= 2,
  email: (value) => EMAIL.test(value.trim()),
  phone: (value) => PHONE.test(value.trim()) && digits(value) >= 7 && digits(value) <= 15,
  interest: Boolean,
}

export const FIELDS = Object.keys(RULES)
export const isValid = (field, value) => RULES[field](value)
