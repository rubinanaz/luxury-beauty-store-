import { CONTACT_TEL_URI } from '../config/contactInfo'

/** @deprecated Use CONTACT_TEL_URI or PhoneLink — always tel: (never callto:). */
export function getPhoneLinkHref() {
  return CONTACT_TEL_URI
}
