/** What a space is, in words: "2+1 Apartment", "Gym", "Bakery & Pastry". */
export const spaceTitle = (t, { id, category, type }) =>
  category === 'retail' ? t(`shops.units.u${id}`) : category === 'gym' ? t('offices.tabGym') : t('selector.unitTypes')[type]

/** What its number is called: "Shop 101", "Unit 3A". */
export const spaceNumber = (t, { id, category }) => `${t(category === 'retail' ? 'shops.unit' : 'selector.unit')} ${id}`
