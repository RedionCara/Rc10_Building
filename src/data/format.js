const group = (value, separator) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, separator)

/** €135,000 in English, 135.000 € in Albanian. */
export const formatPrice = (value, language) =>
  language === 'sq' ? `${group(value, '.')} €` : `€${group(value, ',')}`

/** 63.3 m² in English, 63,3 m² in Albanian. */
export const formatArea = (value, language) => {
  const text = String(Math.round(value * 10) / 10)
  return `${language === 'sq' ? text.replace('.', ',') : text} m²`
}
