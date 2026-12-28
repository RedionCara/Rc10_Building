import { createContext, useContext, useMemo, useState } from 'react'
import { CONTACT_LINK } from '../data/navigation'

const InquiryContext = createContext(null)

/** Lets any "enquire" button preselect what the contact form is about. */
export function InquiryProvider({ children }) {
  const [topic, setTopic] = useState({ interest: '', unitId: '' })

  const value = useMemo(
    () => ({
      topic,
      setTopic,
      /** Spread on a link: <Button {...inquire('2+1', '4B')}> */
      inquire: (interest, unitId = '') => ({ to: CONTACT_LINK, onClick: () => setTopic({ interest, unitId }) }),
    }),
    [topic],
  )

  return <InquiryContext.Provider value={value}>{children}</InquiryContext.Provider>
}

export function useInquiry() {
  const context = useContext(InquiryContext)
  if (!context) throw new Error('useInquiry must be used inside <InquiryProvider>')
  return context
}
