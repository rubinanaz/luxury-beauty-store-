import { useCallback, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FaFacebookF, FaInstagram, FaPinterestP, FaWhatsapp, FaXTwitter } from 'react-icons/fa6'
import {
  FiAlertCircle,
  FiClock,
  FiExternalLink,
  FiLoader,
  FiMail,
  FiMessageCircle,
  FiPhone,
  FiSend,
} from 'react-icons/fi'
import PhoneLink from '../components/common/PhoneLink'
import ResponsiveImage from '../components/common/ResponsiveImage'
import BrandLogo from '../components/common/BrandLogo'
import {
  CONTACT_EMAIL,
  CONTACT_WHATSAPP_URL,
  gmailComposeUrl,
} from '../config/contactInfo'
import { SITE_BRAND_NAME } from '../config/brand'
import { usePageSeo } from '../hooks/usePageSeo'
import { submitContactInquiry } from '../services/submitContactInquiry'

const socialChannels = [
  {
    label: 'WhatsApp',
    hint: 'Fastest for orders & shade help',
    href: CONTACT_WHATSAPP_URL,
    Icon: FaWhatsapp,
    hoverClass: 'hover:border-emerald-400/35 hover:bg-emerald-500/10',
  },
  {
    label: 'Instagram',
    hint: 'Routines, launches & DMs',
    href: 'https://www.instagram.com/rubinanaz787',
    Icon: FaInstagram,
    hoverClass: 'hover:border-pink-300/30 hover:bg-pink-500/10',
  },
  {
    label: 'Facebook',
    hint: 'Community & events',
    href: 'https://www.facebook.com/rubinanaz787',
    Icon: FaFacebookF,
    hoverClass: 'hover:border-sky-300/25 hover:bg-sky-500/10',
  },
  {
    label: 'Pinterest',
    hint: 'Mood boards & looks',
    href: 'https://www.pinterest.com/rubinanaz787',
    Icon: FaPinterestP,
    hoverClass: 'hover:border-red-300/25 hover:bg-red-500/10',
  },
  {
    label: 'X',
    hint: 'News & replies',
    href: 'https://x.com/rubinanaz787',
    Icon: FaXTwitter,
    hoverClass: 'hover:border-white/35 hover:bg-white/10',
  },
]

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
}

const ContactPage = () => {
  usePageSeo(
    `Contact — ${SITE_BRAND_NAME}`,
    'Call, email, WhatsApp, or send a message. Concierge support for orders, shade matching, and beauty advice.',
  )

  const formId = useId()
  const nameId = `${formId}-name`
  const emailId = `${formId}-email`
  const subjectId = `${formId}-subject`
  const messageId = `${formId}-message`

  const [formStatus, setFormStatus] = useState({ state: 'idle', error: '', channel: null })

  const resetFeedback = useCallback(() => {
    setFormStatus((s) => (s.state === 'idle' ? s : { state: 'idle', error: '', channel: null }))
  }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const name = String(fd.get('name') || '')
    const email = String(fd.get('email') || '')
    const subject = String(fd.get('subject') || '')
    const message = String(fd.get('message') || '')

    setFormStatus({ state: 'submitting', error: '', channel: null })

    try {
      const { channel } = await submitContactInquiry({ name, email, subject, message })
      form.reset()
      setFormStatus({ state: 'success', error: '', channel })
    } catch {
      setFormStatus({
        state: 'error',
        error:
          'We could not send your message. Please email us, use WhatsApp, or call — we are happy to help.',
        channel: null,
      })
    }
  }

  const submitting = formStatus.state === 'submitting'

  return (
    <>
      <section className="relative min-h-[55vh] overflow-hidden md:min-h-[62vh]">
        <div className="absolute inset-0">
          <ResponsiveImage
            src="https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=1920&auto=format&fit=crop"
            alt={`Luxury skincare textures and soft light — ${SITE_BRAND_NAME} concierge`}
            className="h-full min-h-[55vh] w-full md:min-h-[62vh]"
            sizes="100vw"
            loading="eager"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#2b0504]/65 via-[#2b0504]/50 to-[#2b0504]/70" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(181,142,95,0.2),transparent_50%)]" aria-hidden />
        <div className="container-lux relative z-10 flex min-h-[55vh] flex-col items-center justify-center px-4 py-20 text-center md:min-h-[62vh] md:py-24">
          <div className="mx-auto flex justify-center">
            <BrandLogo variant="onDark" size="footer" />
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-3xl leading-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
            Contact Concierge
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#f1e6dc] md:text-xl">
            Shade matching, order help, or routine advice — our team replies with the same care we put
            into every formula.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-[#f1e6dc]/90">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 backdrop-blur-sm">
              <FiClock className="text-[#b58e5f]" aria-hidden />
              Typically within 24 hours
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 backdrop-blur-sm">
              <FiMessageCircle className="text-[#b58e5f]" aria-hidden />
              Private &amp; secure
            </span>
          </div>

          <p className="mt-12 text-xs font-semibold tracking-[0.2em] text-[#e8d9c5]/90 uppercase">
            Connect worldwide
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {socialChannels.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#f9f7f2] backdrop-blur-sm transition hover:border-[#b58e5f]/80 hover:bg-white/18 hover:text-white sm:h-14 sm:w-14"
                aria-label={`${label} — opens in a new tab`}
              >
                <Icon className="text-lg sm:text-xl" aria-hidden />
              </a>
            ))}
          </div>

          <a
            href="#contact-form"
            className="mt-14 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#f9f7f2] backdrop-blur-sm transition hover:border-[#b58e5f] hover:bg-white/15"
          >
            Send a message
          </a>
        </div>
      </section>

      <section id="contact-main" className="relative bg-[#f9f7f2] py-16 md:py-24">
        <div className="pointer-events-none absolute left-0 top-0 h-64 w-64 rounded-full bg-[#b58e5f]/10 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#2b0504]/5 blur-3xl" aria-hidden />

        <div className="container-lux relative z-10 px-4">
          <motion.div {...reveal} className="mx-auto mb-12 max-w-3xl text-center">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#b58e5f] uppercase">Get in touch</p>
            <h2 className="mt-3 font-display text-3xl text-[#2b0504] md:text-4xl lg:text-5xl">
              We are here for you
            </h2>
            <p className="mt-4 text-base text-[#5f5348] md:text-lg">
              Choose a channel below or send a detailed message — the more context you share, the better we
              can help.
            </p>
          </motion.div>

          <motion.div
            {...reveal}
            transition={{ ...reveal.transition, delay: 0.02 }}
            className="relative mx-auto mb-12 max-w-6xl overflow-hidden rounded-[32px] border border-[#c9a574]/35 bg-gradient-to-br from-[#2b0504] via-[#34120f] to-[#2b0504] p-6 text-[#f9f7f2] shadow-[0_24px_80px_rgba(43,5,4,0.28)] sm:p-8 md:p-10 lg:mb-14 lg:p-12 xl:max-w-7xl"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(circle_at_20%_0%,#b58e5f,transparent_45%),radial-gradient(circle_at_80%_100%,#b58e5f,transparent_40%)]"
              aria-hidden
            />
            <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-[0.22em] text-[#d4b48a] uppercase">Social &amp; messengers</p>
                <h2 className="mt-3 font-display text-3xl leading-tight md:text-4xl lg:text-[2.65rem]">
                  The same concierge — on your favourite apps
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#e8d9c5]/92 md:text-base">
                  Top beauty houses treat contact as a suite of doors, not a single box. Tap WhatsApp for
                  quick fixes, Instagram for inspiration and DMs, or stay in the loop on Facebook, Pinterest,
                  and X.
                </p>
                <p className="mt-6 flex items-center gap-2 text-xs font-medium tracking-wide text-[#c9a574]">
                  <FiExternalLink className="text-base" aria-hidden />
                  All links open in a new window
                </p>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7 lg:gap-4">
                {socialChannels.map(({ label, hint, href, Icon, hoverClass }, i) => (
                  <li key={label}>
                    <motion.a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.4, delay: 0.04 * i, ease: [0.16, 1, 0.3, 1] }}
                      whileHover={{ y: -2 }}
                      className={`flex items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-4 transition md:px-5 md:py-5 ${hoverClass}`}
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f9f7f2]/10 text-xl text-[#f3e8d8] md:h-14 md:w-14 md:text-2xl">
                        <Icon aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 font-display text-lg text-white md:text-xl">
                          {label}
                          <FiExternalLink className="text-[#b58e5f] opacity-80" aria-hidden />
                        </span>
                        <span className="mt-0.5 block text-xs text-[#d9c9b8]/90 md:text-sm">{hint}</span>
                      </span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-12 lg:gap-10 xl:max-w-7xl">
            <div className="flex flex-col gap-6 lg:col-span-4">
              <motion.div
                {...reveal}
                transition={{ ...reveal.transition, delay: 0.05 }}
                className="rounded-3xl border border-[#e8d9c5] bg-white p-8 shadow-[0_12px_40px_rgba(43,5,4,0.06)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f3e8d8] text-[#b58e5f]">
                  <FiPhone className="text-xl" aria-hidden />
                </div>
                <h3 className="mt-5 font-display text-xl text-[#2b0504] md:text-2xl">Call us</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6f6558]">Weekdays · 10am – 6pm (PKT)</p>
                <PhoneLink className="mt-4 inline-flex text-lg font-semibold text-[#2b0504] underline decoration-[#b58e5f] decoration-2 underline-offset-4 transition hover:text-[#b58e5f]" />
              </motion.div>

              <motion.div
                {...reveal}
                transition={{ ...reveal.transition, delay: 0.1 }}
                className="rounded-3xl border border-[#e8d9c5] bg-white p-8 shadow-[0_12px_40px_rgba(43,5,4,0.06)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f3e8d8] text-[#b58e5f]">
                  <FiMail className="text-xl" aria-hidden />
                </div>
                <h3 className="mt-5 font-display text-xl text-[#2b0504] md:text-2xl">Email</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6f6558]">For orders, shade help &amp; partnerships</p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-4 inline-block break-all text-base font-semibold text-[#2b0504] underline decoration-[#b58e5f] decoration-2 underline-offset-4 transition hover:text-[#b58e5f]"
                >
                  {CONTACT_EMAIL}
                </a>
                <a
                  href={gmailComposeUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#b58e5f] underline decoration-[#b58e5f]/50 underline-offset-4 transition hover:text-[#2b0504]"
                >
                  Open in Gmail
                  <FiExternalLink className="text-base" aria-hidden />
                </a>
              </motion.div>

              <motion.div
                {...reveal}
                transition={{ ...reveal.transition, delay: 0.15 }}
                className="rounded-3xl border border-[#dcc4a4] bg-gradient-to-br from-[#2b0504] to-[#4a1512] p-8 text-[#f9f7f2] shadow-[0_16px_48px_rgba(43,5,4,0.2)]"
              >
                <FiMessageCircle className="text-2xl text-[#b58e5f]" aria-hidden />
                <p className="mt-4 font-display text-lg leading-snug">Prefer a live consult?</p>
                <p className="mt-2 text-sm text-[#e8d9c5]/90">Book a dedicated beauty appointment with our team.</p>
                <Link
                  to="/consultation"
                  className="mt-5 inline-flex rounded-full border border-[#b58e5f] bg-[#b58e5f] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#2b0504] transition hover:bg-[#d4b48a]"
                >
                  Book consultation
                </Link>
              </motion.div>
            </div>

            <motion.div
              {...reveal}
              transition={{ ...reveal.transition, delay: 0.08 }}
              className="lg:col-span-8"
            >
              <form
                id="contact-form"
                onSubmit={onSubmit}
                aria-describedby={formStatus.error ? `${formId}-form-error` : undefined}
                className="rounded-[28px] border border-[#e0cdb5] bg-white p-8 shadow-[0_20px_60px_rgba(43,5,4,0.08)] md:p-10 lg:p-12 xl:p-14"
              >
                <div className="mb-8 flex flex-col gap-2 border-b border-[#efe5d8] pb-8 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="font-display text-3xl text-[#2b0504] md:text-4xl lg:text-[2.5rem]">Send a message</h2>
                    <p className="mt-2 max-w-xl text-[#6f6558] md:text-base">
                      Larger fields so you can share shade numbers, order IDs, or photos descriptions without
                      feeling cramped.
                    </p>
                  </div>
                  <span className="hidden shrink-0 rounded-full bg-[#f9f7f2] px-4 py-2 text-xs font-medium uppercase tracking-wider text-[#b58e5f] sm:inline-block">
                    We read every message
                  </span>
                </div>

                <div className="grid gap-6 md:gap-7">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <label className="block" htmlFor={nameId}>
                      <span className="mb-2 block text-sm font-medium text-[#2b0504]">Full name</span>
                      <input
                        id={nameId}
                        required
                        name="name"
                        autoComplete="name"
                        disabled={submitting}
                        onChange={resetFeedback}
                        placeholder="e.g. Ayesha Khan"
                        className="w-full rounded-2xl border border-[#d7c1a3] bg-[#fdfcfa] px-5 py-4 text-base text-[#2b0504] placeholder:text-[#a89a8c] outline-none transition focus:border-[#b58e5f] focus:ring-2 focus:ring-[#b58e5f]/25 disabled:cursor-not-allowed disabled:opacity-60"
                      />
                    </label>
                    <label className="block" htmlFor={emailId}>
                      <span className="mb-2 block text-sm font-medium text-[#2b0504]">Email</span>
                      <input
                        id={emailId}
                        required
                        type="email"
                        name="email"
                        autoComplete="email"
                        inputMode="email"
                        disabled={submitting}
                        onChange={resetFeedback}
                        placeholder="you@example.com"
                        className="w-full rounded-2xl border border-[#d7c1a3] bg-[#fdfcfa] px-5 py-4 text-base text-[#2b0504] placeholder:text-[#a89a8c] outline-none transition focus:border-[#b58e5f] focus:ring-2 focus:ring-[#b58e5f]/25 disabled:cursor-not-allowed disabled:opacity-60"
                      />
                    </label>
                  </div>

                  <label className="block" htmlFor={subjectId}>
                    <span className="mb-2 block text-sm font-medium text-[#2b0504]">Subject (optional)</span>
                    <input
                      id={subjectId}
                      name="subject"
                      autoComplete="off"
                      disabled={submitting}
                      onChange={resetFeedback}
                      placeholder="Order #, shade match, return…"
                      className="w-full rounded-2xl border border-[#d7c1a3] bg-[#fdfcfa] px-5 py-4 text-base text-[#2b0504] placeholder:text-[#a89a8c] outline-none transition focus:border-[#b58e5f] focus:ring-2 focus:ring-[#b58e5f]/25 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </label>

                  <label className="block" htmlFor={messageId}>
                    <span className="mb-2 block text-sm font-medium text-[#2b0504]">Your message</span>
                    <textarea
                      id={messageId}
                      required
                      name="message"
                      rows={7}
                      disabled={submitting}
                      onChange={resetFeedback}
                      placeholder="Tell us what you need — product names, skin type, or anything that helps us assist you faster."
                      className="min-h-[200px] w-full resize-y rounded-2xl border border-[#d7c1a3] bg-[#fdfcfa] px-5 py-4 text-base leading-relaxed text-[#2b0504] placeholder:text-[#a89a8c] outline-none transition focus:border-[#b58e5f] focus:ring-2 focus:ring-[#b58e5f]/25 disabled:cursor-not-allowed disabled:opacity-60 md:min-h-[220px]"
                    />
                  </label>

                  <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={submitting ? undefined : { scale: 1.02 }}
                      whileTap={submitting ? undefined : { scale: 0.98 }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#b58e5f] bg-[#2b0504] px-6 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-white shadow-[0_12px_32px_rgba(43,5,4,0.25)] transition hover:bg-[#3d0f0d] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:min-w-[220px] sm:px-10"
                    >
                      {submitting ? (
                        <FiLoader className="animate-spin text-lg" aria-hidden />
                      ) : (
                        <FiSend className="text-lg" aria-hidden />
                      )}
                      {submitting ? 'Sending…' : 'Submit message'}
                    </motion.button>
                    <p className="text-xs text-[#8a7d70]">
                      By sending, you agree we may reply to the address you entered. If email does not open,
                      reach us at {CONTACT_EMAIL} or WhatsApp.
                    </p>
                  </div>

                  <div className="min-h-0" aria-live="polite" aria-atomic="true">
                    {formStatus.state === 'success' && (
                      <p
                        className="rounded-2xl border border-[#b58e5f]/40 bg-[#f9f7f2] px-5 py-4 text-sm font-medium text-[#2b0504]"
                        role="status"
                      >
                        {formStatus.channel === 'mailto'
                          ? 'Thank you — your email app should open with your message ready to send. If nothing opened, copy the details and email us directly.'
                          : 'Thank you — your message has been saved. Our concierge will get back to you soon.'}
                      </p>
                    )}
                    {formStatus.state === 'error' && (
                      <p
                        id={`${formId}-form-error`}
                        className="flex gap-3 rounded-2xl border border-red-200 bg-red-50/90 px-5 py-4 text-sm font-medium text-[#5c1a1a]"
                        role="alert"
                      >
                        <FiAlertCircle className="mt-0.5 shrink-0 text-lg" aria-hidden />
                        <span>{formStatus.error}</span>
                      </p>
                    )}
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  )
}

export default ContactPage
