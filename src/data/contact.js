// Placeholder contact details from the project guide — replace before launch.
export const CONTACT = {
  email: 'info@nexus12tirana.al',
  phone: '+355 4 200 1212',
  whatsapp: '+355 69 000 1212',
}

export const mailto = (subject, body = '') =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}${body && `&body=${encodeURIComponent(body)}`}`
export const telephone = () => `tel:${CONTACT.phone.replace(/\s/g, '')}`
export const whatsapp = (text) => `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

const MAP_QUERY = encodeURIComponent('Rruga Xhanfize Keko, Tirana, Albania')
export const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`
export const mapEmbed = (language) => `https://www.google.com/maps?q=${MAP_QUERY}&z=16&hl=${language}&output=embed`
