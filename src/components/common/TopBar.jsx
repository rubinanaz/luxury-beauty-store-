import { FaFacebookF, FaInstagram, FaPinterestP, FaXTwitter } from 'react-icons/fa6'
import { gmailComposeUrl } from '../../config/contactInfo'
import PhoneLink from './PhoneLink'

const socialLinks = [
  {
    icon: FaFacebookF,
    label: 'Facebook',
    href: 'https://www.facebook.com/rubinanaz787',
  },
  {
    icon: FaInstagram,
    label: 'Instagram',
    href: 'https://www.instagram.com/rubinanaz787',
  },
  {
    icon: FaPinterestP,
    label: 'Pinterest',
    href: 'https://www.pinterest.com/rubinanaz787',
  },
  { icon: FaXTwitter, label: 'X', href: 'https://x.com/rubinanaz787' },
]

const TopBar = () => (
  <div className="border-b border-[#b58e5f] bg-[#2b0504] text-[#f9f7f2]">
    <div className="container-lux flex items-center justify-between gap-2 px-4 py-1.5 text-xs sm:text-sm">
      <div className="hidden items-center gap-3 sm:flex">
        <PhoneLink className="transition-colors hover:text-[#b58e5f]" />
        <span aria-hidden="true" className="h-4 w-px bg-[#f9f7f2]/35" />
        <a
          className="transition-colors hover:text-[#b58e5f]"
          href={gmailComposeUrl()}
          target="_blank"
          rel="noreferrer"
        >
          rubinanaz787@gmail.com
        </a>
      </div>
      <PhoneLink
        className="text-[0.72rem] tracking-[0.12em] uppercase text-[#efe3d5] transition-colors hover:text-[#b58e5f] sm:hidden"
      />
      <div className="flex shrink-0 items-center gap-2.5 text-[0.95rem] sm:gap-3.5 sm:text-[1.05rem]">
        {socialLinks.map(({ icon: Icon, label, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={`Visit ${label}`}
            className="inline-flex h-6 w-6 items-center justify-center transition-colors hover:text-[#b58e5f]"
          >
            <Icon />
          </a>
        ))}
      </div>
    </div>
  </div>
)

export default TopBar
