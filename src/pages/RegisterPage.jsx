import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff } from 'lucide-react'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured, missingFirebaseEnvKeys } from '../firebase/config'

/** Toast after redirect — appended to `document.body` so it survives route change without touching other routes. */
function showWelcomeToast() {
  const id = 'mv-welcome-toast'
  if (document.getElementById(id)) return
  const el = document.createElement('div')
  el.id = id
  el.setAttribute('role', 'status')
  el.textContent = 'Welcome to Luxury Beauty! 💄'
  Object.assign(el.style, {
    position: 'fixed',
    left: '50%',
    bottom: '24px',
    transform: 'translateX(-50%)',
    zIndex: '99999',
    maxWidth: 'min(420px, 90vw)',
    padding: '12px 20px',
    borderRadius: '12px',
    backgroundColor: '#2B0504',
    color: '#F9F7F2',
    fontFamily: 'system-ui, sans-serif',
    fontSize: '14px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
  })
  document.body.appendChild(el)
  window.setTimeout(() => {
    el.remove()
  }, 4500)
}

const GOLD = '#B58E5F'

const inputBase =
  'w-full rounded-xl border border-[#E8E0D8] bg-white px-4 py-3.5 text-[15px] text-[#1A1A1A] outline-none transition placeholder:text-[#999] focus:border-[#B58E5F] focus:shadow-[0_0_0_4px_rgba(181,142,95,0.12)] disabled:cursor-not-allowed disabled:opacity-60'

const labelCls = 'mb-2 block text-[12px] font-medium uppercase tracking-[0.06em] text-[#555]'

function passwordStrength(pw) {
  if (!pw) return { bars: 0, label: '' }
  let score = 0
  if (pw.length >= 6) score += 1
  if (pw.length >= 8) score += 1
  if (/\d/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw) || (/[a-z]/.test(pw) && /[A-Z]/.test(pw))) score += 1

  if (score <= 1) return { bars: 1, label: 'Weak' }
  if (score === 2) return { bars: 2, label: 'Fair' }
  if (score === 3) return { bars: 3, label: 'Good' }
  return { bars: 4, label: 'Strong' }
}

const barActiveColor = (bars, index) => {
  if (index >= bars) return '#E8E0D8'
  if (bars === 1) return '#EF4444'
  if (bars === 2) return '#F97316'
  if (bars === 3) return GOLD
  return '#22C55E'
}

const RegisterPage = () => {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phoneLocal, setPhoneLocal] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [terms, setTerms] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const missingKeys = missingFirebaseEnvKeys()

  const strength = useMemo(() => passwordStrength(password), [password])
  const match = confirmPassword.length > 0 && password === confirmPassword
  const mismatch = confirmPassword.length > 0 && password !== confirmPassword

  const mapRegisterError = (err) => {
    const c = err?.code
    const m = {
      'auth/email-already-in-use': 'This email is already registered.',
      'auth/weak-password': 'Password is too weak.',
      'auth/invalid-email': 'Invalid email address.',
      'auth/network-request-failed': 'Network error. Try again.',
    }
    return m[c] || err?.message || 'Something went wrong. Please try again.'
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!auth || !db) {
      setError('Firebase is not configured. Add keys to .env and restart.')
      return
    }

    const fn = firstName.trim()
    const ln = lastName.trim()
    const em = email.trim()
    const digits = phoneLocal.replace(/\D/g, '')
    const phone = digits ? `+92${digits}` : ''

    if (!fn || !ln) {
      setError('Please enter your first and last name.')
      return
    }
    if (!em) {
      setError('Please enter your email.')
      return
    }
    if (!digits || digits.length < 9) {
      setError('Please enter a valid phone number.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!terms) {
      setError('Please accept the Terms & Conditions and Privacy Policy.')
      return
    }

    setSubmitting(true)
    try {
      const cred = await createUserWithEmailAndPassword(auth, em, password)
      const displayName = `${fn} ${ln}`.trim()
      await updateProfile(cred.user, { displayName })

      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        firstName: fn,
        lastName: ln,
        displayName: `${fn} ${ln}`.trim(),
        email: em,
        phone,
        avatar: '',
        createdAt: serverTimestamp(),
        totalOrders: 0,
        totalSpent: 0,
        addresses: [],
        wishlist: [],
      })

      showWelcomeToast()
      navigate('/')
    } catch (err) {
      setError(mapRegisterError(err))
    } finally {
      setSubmitting(false)
    }
  }

  const strengthLabelColor = () => {
    if (strength.bars === 1) return '#EF4444'
    if (strength.bars === 2) return '#F97316'
    if (strength.bars === 3) return GOLD
    if (strength.bars === 4) return '#16A34A'
    return '#888'
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F9F7F2] px-4 py-10">
      <motion.div
        className="w-full max-w-[420px]"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E8E0D8] bg-white px-6 py-9 shadow-[0_20px_60px_rgba(43,5,4,0.1)] sm:rounded-[24px] sm:px-10 sm:py-10">
          <h1 className="font-[family-name:var(--font-display)] text-[30px] leading-tight text-[#2B0504]">Create Account</h1>
            <p className="mb-6 mt-2 text-[14px] text-[#888]">Join Luxury Beauty today</p>

            {!isFirebaseConfigured ? (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                <p className="font-semibold">Firebase required</p>
                <p className="mt-1 text-xs">Add <code className="font-mono text-[11px]">.env</code> keys and restart.</p>
                {missingKeys.length ? (
                  <p className="mt-2 font-mono text-[11px]">Missing: {missingKeys.join(', ')}</p>
                ) : null}
              </div>
            ) : null}

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3">
                <div>
                  <label htmlFor="reg-first" className={labelCls}>
                    First Name
                  </label>
                  <input
                    id="reg-first"
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    disabled={!auth}
                    placeholder="Sarah"
                    className={inputBase}
                  />
                </div>
                <div>
                  <label htmlFor="reg-last" className={labelCls}>
                    Last Name
                  </label>
                  <input
                    id="reg-last"
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    disabled={!auth}
                    placeholder="Johnson"
                    className={inputBase}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className={labelCls}>
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={!auth}
                  placeholder="you@email.com"
                  className={inputBase}
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className={labelCls}>
                  Phone Number
                </label>
                <div className="flex overflow-hidden rounded-xl border border-[#E8E0D8] bg-white transition focus-within:border-[#B58E5F] focus-within:shadow-[0_0_0_4px_rgba(181,142,95,0.12)]">
                  <span className="flex items-center border-r border-[#E8E0D8] bg-[#FAFAFA] px-3 py-3.5 text-[15px] text-[#888]">
                    +92
                  </span>
                  <input
                    id="reg-phone"
                    type="tel"
                    inputMode="numeric"
                    value={phoneLocal}
                    onChange={(e) => setPhoneLocal(e.target.value.replace(/[^\d\s]/g, ''))}
                    required
                    disabled={!auth}
                    placeholder="300 0000000"
                    className="min-w-0 flex-1 border-0 bg-transparent px-3 py-3.5 text-[15px] outline-none placeholder:text-[#999]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className={labelCls}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={!auth}
                    minLength={6}
                    className={`${inputBase} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#B58E5F] hover:bg-black/[0.04]"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                  >
                    {showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {password ? (
                  <div className="mt-2">
                    <div className="flex gap-1.5">
                      {[0, 1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="h-1.5 flex-1 rounded-full transition-colors"
                          style={{ backgroundColor: barActiveColor(strength.bars, i) }}
                        />
                      ))}
                    </div>
                    <p className="mt-1.5 text-[12px] text-[#666]">
                      Strength:{' '}
                      <span className="font-semibold" style={{ color: strengthLabelColor() }}>
                        {strength.label}
                      </span>
                    </p>
                  </div>
                ) : null}
              </div>

              <div>
                <label htmlFor="reg-confirm" className={labelCls}>
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="reg-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={!auth}
                    className={`${inputBase} ${match ? 'pr-[52px]' : 'pr-12'} ${match ? 'border-green-600 focus:border-green-600 focus:shadow-[0_0_0_4px_rgba(34,197,94,0.15)]' : ''} ${mismatch ? 'border-red-500 focus:border-red-500 focus:shadow-[0_0_0_4px_rgba(239,68,68,0.12)]' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className={`absolute top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#B58E5F] hover:bg-black/[0.04] ${match ? 'right-10' : 'right-3'}`}
                    aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  >
                    {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                  {match ? (
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-green-600" aria-hidden>
                      ✓
                    </span>
                  ) : null}
                </div>
                {mismatch ? <p className="mt-1 text-xs text-red-600">Passwords don&apos;t match</p> : null}
              </div>

              <label className="flex cursor-pointer gap-3 pt-1 text-sm leading-snug text-[#444]">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#E8E0D8] accent-[#B58E5F]"
                />
                <span>
                  I agree to the{' '}
                  <Link to="/terms-of-service" className="font-semibold text-[#B58E5F] hover:underline">
                    Terms &amp; Conditions
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy-policy" className="font-semibold text-[#B58E5F] hover:underline">
                    Privacy Policy
                  </Link>
                </span>
              </label>

              <motion.button
                type="submit"
                disabled={!auth || !db || submitting}
                whileHover={auth && db && !submitting ? { y: -1 } : undefined}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-0 bg-gradient-to-br from-[#2B0504] to-[#4A1A19] py-3.5 text-sm font-semibold tracking-[0.18em] text-[#F9F7F2] shadow-[0_10px_28px_rgba(43,5,4,0.2)] transition hover:shadow-[0_14px_36px_rgba(43,5,4,0.25)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#F9F7F2] border-t-transparent" />
                    Creating account…
                  </>
                ) : (
                  'CREATE ACCOUNT'
                )}
              </motion.button>
            </form>

            {error ? (
              <p className="mt-4 text-center text-sm text-red-600" role="alert">
                {error}
              </p>
            ) : null}

          <p className="mt-8 text-center text-sm text-[#666]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#B58E5F] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default RegisterPage
