import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff } from 'lucide-react'
import {
  browserLocalPersistence,
  browserSessionPersistence,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured, missingFirebaseEnvKeys } from '../firebase/config'

const inputBase =
  'w-full rounded-[12px] border-[1.5px] border-[#E8E0D8] bg-white px-4 py-[14px] text-[15px] text-[#1A1A1A] outline-none transition placeholder:text-[#999] focus:border-[#B58E5F] focus:shadow-[0_0_0_4px_rgba(181,142,95,0.12)] disabled:cursor-not-allowed disabled:opacity-60'

const labelCls = 'mb-2 block text-[12px] font-medium uppercase tracking-[0.06em] text-[#555]'

const LoginPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [resetSending, setResetSending] = useState(false)
  const [info, setInfo] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const missingKeys = missingFirebaseEnvKeys()

  const handleForgotPassword = async () => {
    setError('')
    setInfo('')
    if (!auth) {
      setError('Firebase is not configured.')
      return
    }
    const trimmed = email.trim()
    if (!trimmed) {
      setError('Enter your email above first.')
      return
    }
    setResetSending(true)
    try {
      await sendPasswordResetEmail(auth, trimmed)
      setInfo('Reset link sent to your email!')
    } catch {
      setError('Could not send reset email. Try again.')
    } finally {
      setResetSending(false)
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!auth) {
      setError('Firebase is not configured. Add keys to .env and restart.')
      return
    }
    if (!db) {
      setError('Firebase is not configured. Add keys to .env and restart.')
      return
    }
    setSubmitting(true)
    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence)
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password)
      const user = cred.user
      const userRef = doc(db, 'users', user.uid)
      const snap = await getDoc(userRef)
      if (!snap.exists()) {
        const dn = (user.displayName || '').trim()
        let firstName = ''
        let lastName = ''
        if (dn) {
          const parts = dn.split(/\s+/)
          firstName = parts[0] || ''
          lastName = parts.slice(1).join(' ') || ''
        } else if (user.email) {
          firstName = user.email.split('@')[0] || ''
          lastName = ''
        }
        const displayName = dn || `${firstName} ${lastName}`.trim()
        await setDoc(userRef, {
          uid: user.uid,
          firstName,
          lastName,
          displayName,
          email: user.email || '',
          phone: user.phoneNumber || '',
          avatar: user.photoURL || '',
          createdAt: serverTimestamp(),
          totalOrders: 0,
          totalSpent: 0,
          addresses: [],
          wishlist: [],
        })
      }
      const params = new URLSearchParams(location.search)
      const redirectTo = location.state?.from || params.get('redirect') || '/'
      navigate(redirectTo.startsWith('/') ? redirectTo : '/')
    } catch {
      setError('Invalid email or password. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F9F7F2] px-4 py-10">
      <motion.div
        className="w-full max-w-[420px]"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E8E0D8] bg-white px-6 py-10 shadow-[0_20px_60px_rgba(43,5,4,0.1)] sm:rounded-[24px] sm:px-10 sm:py-11">
          <h1 className="font-[family-name:var(--font-display)] text-[32px] leading-tight text-[#2B0504]">Welcome Back</h1>
          <p className="mb-7 mt-2 text-[14px] text-[#888]">Sign in to your account</p>

          {!isFirebaseConfigured ? (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="font-semibold">Firebase required</p>
              <p className="mt-1 text-xs">Add <code className="font-mono text-[11px]">.env</code> keys and restart.</p>
              {missingKeys.length ? (
                <p className="mt-2 font-mono text-[11px]">Missing: {missingKeys.join(', ')}</p>
              ) : null}
            </div>
          ) : null}

          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label htmlFor="customer-login-email" className={labelCls}>
                Email Address
              </label>
              <input
                id="customer-login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={!auth}
                placeholder="your@email.com"
                className={inputBase}
              />
            </div>

            <div>
              <label htmlFor="customer-login-password" className={labelCls}>
                Password
              </label>
              <div className="relative">
                <input
                  id="customer-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={!auth}
                  className={`${inputBase} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#B58E5F] hover:bg-black/[0.04]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" strokeWidth={1.75} /> : <Eye className="h-5 w-5" strokeWidth={1.75} />}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-[13px]">
              <label className="flex cursor-pointer items-center gap-2 text-[#666]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E8E0D8] accent-[#B58E5F]"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={!auth || resetSending}
                className="cursor-pointer font-medium text-[#B58E5F] underline-offset-2 hover:underline disabled:opacity-50"
              >
                {resetSending ? 'Sending…' : 'Forgot password?'}
              </button>
            </div>

            {info ? (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-center text-sm text-emerald-800" role="status">
                {info}
              </p>
            ) : null}

            <motion.button
              type="submit"
              disabled={!auth || !db || submitting}
              whileHover={auth && db && !submitting ? { y: -1, boxShadow: '0 14px 36px rgba(43,5,4,0.22)' } : undefined}
              whileTap={auth && db && !submitting ? { scale: 0.995 } : undefined}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-[12px] border-0 bg-gradient-to-br from-[#2B0504] to-[#4A1A19] py-[15px] text-[13px] font-semibold tracking-[0.2em] text-[#F9F7F2] shadow-[0_10px_28px_rgba(43,5,4,0.2)] transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#F9F7F2] border-t-transparent" />
                  Signing in...
                </>
              ) : (
                'SIGN IN'
              )}
            </motion.button>
          </form>

          {error ? (
            <motion.p
              key={error}
              role="alert"
              initial={{ x: 0 }}
              animate={{ x: [0, -8, 8, -8, 8, 0] }}
              transition={{ duration: 0.4 }}
              className="mt-4 text-center text-sm text-red-600"
            >
              {error}
            </motion.p>
          ) : null}

          <p className="mt-8 text-center text-[14px] text-[#666]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-[#B58E5F] hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default LoginPage
