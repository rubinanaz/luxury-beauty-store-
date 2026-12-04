import { CONTACT_PHONE_DISPLAY, CONTACT_TEL_URI } from '../../config/contactInfo'

/** Plain tel: link — browser shows “Open Phone Link?” / opens dialer on mobile. */
const PhoneLink = ({ className = '', children = CONTACT_PHONE_DISPLAY, ...props }) => (
  <a
    href={CONTACT_TEL_URI}
    className={`relative z-[1] cursor-pointer touch-manipulation ${className}`.trim()}
    aria-label={`Call ${CONTACT_PHONE_DISPLAY}`}
    {...props}
  >
    {children}
  </a>
)

export default PhoneLink
