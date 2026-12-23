const group = (value, separator) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, separator)

/** €135,000 in English, 135.000 € in Albanian. */
export const formatPrice = (value, language) =>
  language === 'sq' ? `${group(value, '.')} €` : `€${group(value, ',')}`
