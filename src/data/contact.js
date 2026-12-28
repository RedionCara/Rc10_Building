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

/** The pin on the map, [longitude, latitude]. It marks the street: replace it with the building's exact position. */
export const MAP_CENTER = [19.84269, 41.33931]
/** The street's name as written on the map, where it is lit in copper. */
export const STREET = 'Rruga Xhanfize Keko'

const MAP_QUERY = encodeURIComponent(`${STREET}, Tirana, Albania`)
/** Opens Google Maps at the pin. */
export const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${MAP_CENTER[1]}%2C${MAP_CENTER[0]}`
/** Shown when the live map cannot run. */
export const mapEmbed = (language) => `https://www.google.com/maps?q=${MAP_QUERY}&z=16&hl=${language}&output=embed`
