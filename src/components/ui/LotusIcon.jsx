/** Drawn like the lucide icons, which have no lotus. */
export default function LotusIcon({ strokeWidth = 2, ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 4c2.4 2.4 3.6 5 3.6 7.8S14.4 17.4 12 19.5c-2.4-2.1-3.6-4.9-3.6-7.7S9.6 6.4 12 4z" />
      <path d="M8.5 9.8C6.5 8.9 4.5 8.6 2 8.9c.4 5.6 4.2 9.6 10 10.6 5.8-1 9.6-5 10-10.6-2.5-.3-4.5 0-6.5.9" />
    </svg>
  )
}
