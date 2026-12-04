import { useCallback, useId, useState } from 'react'
import { motion } from 'framer-motion'
import { FiAlertCircle, FiLoader } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import Reveal from '../components/motion/Reveal'
import { CONTACT_EMAIL } from '../config/contactInfo'
import { isFirebaseConfigured } from '../firebase/config'
import { submitConsultationRequest } from '../services/submitConsultationRequest'

const ConsultationPage = () => {
  const formId = useId()
  const nameId = `${formId}-name`
  const phoneId = `${formId}-phone`
  const emailId = `${formId}-email`
  const goalsId = `${formId}-goals`

  const [formStatus, setFormStatus] = useState({ state: 'idle', error: '', channel: null })

  const resetFeedback = useCallback(() => {
    setFormStatus((s) => (s.state === 'idle' ? s : { state: 'idle', error: '', channel: null }))
  }, [])

  const onSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const fd = new FormData(form)
    const name = String(fd.get('name') || '')
    const phone = String(fd.get('phone') || '')
    const email = String(fd.get('email') || '')
    const goals = String(fd.get('goals') || '')

    setFormStatus({ state: 'submitting', error: '', channel: null })

    try {
      const result = await submitConsultationRequest({ name, phone, email, goals })
      if (result.channel !== 'firestore') {
        throw new Error('Save failed')
      }
      form.reset()
      setFormStatus({ state: 'success', error: '', channel: 'firestore', savedId: result.id })
    } catch (err) {
      setFormStatus({
        state: 'error',
        error:
          err?.message ||
          'Request save nahi ho saki. Ctrl+Shift+R se page refresh karke dubara try karein.',
        channel: null,
      })
    }
  }

  const submitting = formStatus.state === 'submitting'
  const firebaseReady = isFirebaseConfigured

  return (
    <>
      <section className="bg-[#f9f7f2] py-16 sm:py-20">
        <div className="container-lux px-4 text-center">
          <Reveal>
            <h1 className="font-display text-3xl text-[#2b0504] sm:text-4xl lg:text-5xl">Book Consultation</h1>
            <p className="mt-3 text-sm text-[#2b0504]">
              <Link to="/" className="hover:text-[#b58e5f]">
                Home
              </Link>{' '}
              / Consultation
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#f6f1e8] py-16 sm:py-20">
        <div className="container-lux px-4">
          <Reveal>
            <motion.div
              className="mx-auto max-w-2xl rounded-2xl border border-[#dcc8af] bg-white p-6 sm:p-8"
              whileHover={{ y: -2 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="font-display text-2xl text-[#2b0504] sm:text-3xl">Beauty Concierge Appointment</h2>
              <p className="mt-3 text-[#5f5a53]">
                Share your concern and preferred schedule. Our team will contact you for a personalized luxury
                consultation.
              </p>
              {!firebaseReady ? (
                <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
                  Online save abhi configure nahi — form submit mat karein, humein call ya email karein.
                </p>
              ) : (
                <p className="mt-4 text-xs text-[#8a7d70]">
                  Secure save · Admin → Consultations (updated form)
                </p>
              )}
              <form className="mt-6 grid gap-4" onSubmit={onSubmit}>
                <label className="block" htmlFor={nameId}>
                  <span className="sr-only">Full Name</span>
                  <input
                    id={nameId}
                    name="name"
                    required
                    autoComplete="name"
                    disabled={submitting}
                    onChange={resetFeedback}
                    className="w-full rounded-[10px] border border-[#d7c1a3] bg-[#fdfcfa] px-4 py-3 text-[#2b0504] placeholder:text-[#a89a8c] outline-none transition focus:border-[#b58e5f] focus:ring-2 focus:ring-[#b58e5f]/25 disabled:cursor-not-allowed disabled:opacity-60"
                    placeholder="Full Name"
                  />
                </label>
                <label className="block" htmlFor={phoneId}>
                  <span className="sr-only">Phone Number</span>
                  <input
                    id={phoneId}
                    name="phone"
                    required
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    disabled={submitting}
                    onChange={resetFeedback}
                    className="w-full rounded-[10px] border border-[#d7c1a3] bg-[#fdfcfa] px-4 py-3 text-[#2b0504] placeholder:text-[#a89a8c] outline-none transition focus:border-[#b58e5f] focus:ring-2 focus:ring-[#b58e5f]/25 disabled:cursor-not-allowed disabled:opacity-60"
                    placeholder="Phone Number"
                  />
                </label>
                <label className="block" htmlFor={emailId}>
                  <span className="sr-only">Email Address</span>
                  <input
                    id={emailId}
                    name="email"
                    required
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    disabled={submitting}
                    onChange={resetFeedback}
                    className="w-full rounded-[10px] border border-[#d7c1a3] bg-[#fdfcfa] px-4 py-3 text-[#2b0504] placeholder:text-[#a89a8c] outline-none transition focus:border-[#b58e5f] focus:ring-2 focus:ring-[#b58e5f]/25 disabled:cursor-not-allowed disabled:opacity-60"
                    placeholder="Email Address"
                  />
                </label>
                <label className="block" htmlFor={goalsId}>
                  <span className="sr-only">Beauty goals</span>
                  <textarea
                    id={goalsId}
                    name="goals"
                    required
                    rows={4}
                    disabled={submitting}
                    onChange={resetFeedback}
                    className="w-full resize-y rounded-[10px] border border-[#d7c1a3] bg-[#fdfcfa] px-4 py-3 text-[#2b0504] placeholder:text-[#a89a8c] outline-none transition focus:border-[#b58e5f] focus:ring-2 focus:ring-[#b58e5f]/25 disabled:cursor-not-allowed disabled:opacity-60"
                    placeholder="Tell us your beauty goals"
                  />
                </label>
                <motion.button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#b58e5f] bg-[#2b0504] px-5 py-3 font-semibold text-white transition hover:bg-[#3d0f0d] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                  whileHover={submitting ? undefined : { scale: 1.02 }}
                  whileTap={submitting ? undefined : { scale: 0.98 }}
                >
                  {submitting ? <FiLoader className="animate-spin" aria-hidden /> : null}
                  {submitting ? 'Submitting…' : 'Submit Request'}
                </motion.button>
              </form>

              <div className="mt-4" aria-live="polite" aria-atomic="true">
                {formStatus.state === 'success' && (
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg bg-[#f6f1e8] px-4 py-3 text-sm font-medium text-[#2b0504]"
                    role="status"
                  >
                    Request database mein save ho gayi — Admin → Consultations mein ab dikhegi. Hum jald
                    rabta karenge.
                  </motion.p>
                )}
                {formStatus.state === 'error' && (
                  <p
                    className="flex gap-3 rounded-lg border border-red-200 bg-red-50/90 px-4 py-3 text-sm font-medium text-[#5c1a1a]"
                    role="alert"
                  >
                    <FiAlertCircle className="mt-0.5 shrink-0 text-lg" aria-hidden />
                    <span>
                      {formStatus.error}{' '}
                      <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
                        {CONTACT_EMAIL}
                      </a>
                    </span>
                  </p>
                )}
              </div>
            </motion.div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

export default ConsultationPage
