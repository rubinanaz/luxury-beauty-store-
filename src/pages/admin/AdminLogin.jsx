import { useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  getIdTokenResult,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { auth, missingFirebaseEnvKeys } from '../../firebase/config'
import useAdminAuth from '../../hooks/useAdminAuth'
import { mapFirebaseAuthError } from '../../utils/mapFirebaseAuthError'
import { ADMIN_PROFILE_IMAGE, SITE_BRAND_NAME } from '../../config/brand'
import BrandLogo from '../../components/common/BrandLogo'

const leftStagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
    },
  },
}

const leftItem = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
}

const decorativePattern = (
  <svg
    viewBox="0 0 280 280"
    className="pointer-events-none absolute -right-8 -top-8 h-56 w-56 text-[#B58E5F]/15 md:h-72 md:w-72"
    fill="none"
    aria-hidden
  >
    <g stroke="currentColor" strokeWidth="1">
      <path d="M140 20 230 70 230 170 140 220 50 170 50 70Z" />
      <path d="M140 46 206 84 206 158 140 196 74 158 74 84Z" />
      <path d="M140 72 182 96 182 146 140 170 98 146 98 96Z" />
      <path d="M50 70 98 96M230 70 182 96M230 170 182 146M50 170 98 146" />
      <path d="M140 20V72M140 170V220" />
    </g>
  </svg>
)

const AdminLogin = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAdmin, loading: authLoading } = useAdminAuth()
  const [email, setEmail] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('mv_admin_remember_email') ?? '' : ''),
  )
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(
    () => (location.state?.unauthorized ? 'This account is not authorized to access the admin portal.' : ''),
  )
  const [resetLoading, setResetLoading] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const canSubmit = useMemo(
    () => Boolean(auth) && email.trim() && password.trim() && !loading,
    [auth, email, password, loading],
  )

  if (auth && authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F1EC]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#B58E5F]" aria-hidden />
          <p className="text-sm tracking-wide text-[#2B0504]/70">Checking session…</p>
        </div>
      </div>
    )
  }

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />
  }

  const onForgotPassword = async () => {
    setError('')
    if (!auth) {
      setError('Firebase auth is not configured. Please check environment setup.')
      return
    }
    const em = email.trim()
    if (!em) {
      setError('Enter your email above, then tap Forgot password again.')
      return
    }
    setResetLoading(true)
    setResetSent(false)
    try {
      await sendPasswordResetEmail(auth, em)
      setResetSent(true)
    } catch (e) {
      const code = e?.code
      if (code === 'auth/user-not-found') {
        setResetSent(true)
      } else if (code === 'auth/invalid-email') {
        setError('That email address does not look valid.')
      } else if (code === 'auth/too-many-requests') {
        setError('Too many attempts. Wait a few minutes and try again.')
      } else {
        setError('Could not send a reset email. Try again later.')
      }
    } finally {
      setResetLoading(false)
    }
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setResetSent(false)
    if (!auth) {
      setError('Firebase auth is not configured. Please check environment setup.')
      return
    }
    setLoading(true)
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
      const tokenResult = await getIdTokenResult(credential.user)
      if (tokenResult.claims.mvAdmin !== true) {
        await signOut(auth)
        setError('This account is not authorized to access the admin portal.')
        return
      }
      if (remember) {
        localStorage.setItem('mv_admin_remember_email', email.trim())
      } else {
        localStorage.removeItem('mv_admin_remember_email')
      }
      navigate('/admin/dashboard')
    } catch (e) {
      setError(mapFirebaseAuthError(e))
    } finally {
      setLoading(false)
    }
  }

  const missingKeys = missingFirebaseEnvKeys()

  return (
    <div className="min-h-screen bg-[#F4F1EC]">
      <div className="grid min-h-screen md:grid-cols-2">
        <motion.section
          initial={{ x: -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex min-h-[45vh] flex-col items-center justify-between overflow-hidden bg-[#2B0504] px-8 py-10 text-center md:min-h-screen md:px-14 md:py-12"
        >
          {decorativePattern}
          <motion.div variants={leftStagger} initial="hidden" animate="show" className="my-auto w-full max-w-md">
            <motion.div variants={leftItem} className="mx-auto h-px w-20 bg-[#B58E5F]" />
            <motion.div variants={leftItem} className="mt-8 flex justify-center">
              <BrandLogo asLink={false} variant="onDark" size="hero" className="mx-auto" />
            </motion.div>
            <motion.div variants={leftItem} className="mx-auto mt-8 h-px w-20 bg-[#B58E5F]" />
            <motion.p variants={leftItem} className="mt-4 font-[family-name:var(--font-editorial)] text-sm italic tracking-[0.15em] text-[rgba(181,142,95,0.8)]">
              Beauty Management Portal
            </motion.p>
            <motion.div variants={leftItem} className="mt-5 text-sm tracking-[0.45em] text-[#B58E5F]">
              ● ● ●
            </motion.div>
          </motion.div>

          <motion.p variants={leftItem} initial="hidden" animate="show" className="text-[11px] text-[#F9F7F2]/50">
            © 2026 {SITE_BRAND_NAME}. All rights reserved.
          </motion.p>
        </motion.section>

        <motion.section
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center justify-center px-4 py-10 md:px-8"
        >
          <div className="w-[90%] max-w-[420px] rounded-[24px] bg-white px-6 py-10 shadow-[0_20px_60px_rgba(43,5,4,0.12)] sm:px-10 sm:py-12">
            <div className="text-center">
              <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-[3px] border-[#B58E5F] bg-[#2B0504] shadow-[0_8px_24px_rgba(43,5,4,0.15)]">
                <img
                  src={ADMIN_PROFILE_IMAGE}
                  alt="Rubina Naz"
                  className="h-full w-full object-cover object-[center_18%]"
                />
              </div>
              <h1 className="mt-5 font-[family-name:var(--font-display)] text-[30px] text-[#2B0504]">
                Welcome Back
              </h1>
              <p className="mt-2 text-sm italic text-[#888]">Sign in to manage your beauty empire</p>
            </div>

            {!auth ? (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-950">
                <p className="font-semibold text-amber-950">Firebase abhi configure nahi hai</p>
                <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
                  Project root mein <code className="rounded bg-amber-100/80 px-1 font-mono text-[11px]">.env</code>{' '}
                  file banao (template: <code className="rounded bg-amber-100/80 px-1 font-mono text-[11px]">.env.example</code>
                  ), phir Firebase Console se Web app config copy karke yeh variables bharo — sab{' '}
                  <code className="font-mono text-[11px]">VITE_</code> prefix ke sath honi chahiye.
                </p>
                <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs text-amber-900/95">
                  <li>
                    Firebase Console → Project settings (
                    <span className="font-mono">gear</span>) → General → Your apps → Web
                  </li>
                  <li>
                    Values ko <code className="font-mono text-[11px]">.env</code> mein lagao, phir dev server{' '}
                    <strong className="font-semibold">band karke</strong> dubara{' '}
                    <code className="rounded bg-amber-100/80 px-1 font-mono text-[11px]">npm run dev</code> chalao
                  </li>
                </ol>
                {missingKeys.length ? (
                  <p className="mt-3 border-t border-amber-200/80 pt-3 font-mono text-[11px] text-amber-900/90">
                    Missing / empty: {missingKeys.join(', ')}
                  </p>
                ) : null}
              </div>
            ) : null}

            <form onSubmit={onSubmit} className="mt-8 space-y-5">
              <label className="block">
                <span className="mb-2 block text-xs tracking-[0.12em] text-[#555] uppercase">Email Address</span>
                <input
                  type="email"
                  required
                  disabled={!auth}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setResetSent(false)
                  }}
                  className="w-full rounded-xl border-[1.5px] border-[#E8E0D8] bg-[#FAFAFA] px-[18px] py-[14px] text-[15px] outline-none transition-all duration-200 focus:border-[#B58E5F] focus:shadow-[0_0_0_4px_rgba(181,142,95,0.1)] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs tracking-[0.12em] text-[#555] uppercase">Password</span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    disabled={!auth}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border-[1.5px] border-[#E8E0D8] bg-[#FAFAFA] px-[18px] py-[14px] pr-12 text-[15px] outline-none transition-all duration-200 focus:border-[#B58E5F] focus:shadow-[0_0_0_4px_rgba(181,142,95,0.1)] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B58E5F]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>

              <div className="flex items-center justify-between gap-3 text-[13px]">
                <label className="inline-flex items-center gap-2 text-[#666]">
                  <input
                    type="checkbox"
                    checked={remember}
                    disabled={!auth}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 accent-[#B58E5F] disabled:opacity-60"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={onForgotPassword}
                  disabled={!auth || resetLoading}
                  className="inline-flex items-center gap-1.5 text-[#B58E5F] hover:underline disabled:cursor-wait disabled:opacity-70"
                >
                  {resetLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin shrink-0" aria-hidden />
                      Sending…
                    </>
                  ) : (
                    'Forgot password?'
                  )}
                </button>
              </div>

              {resetSent ? (
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-center text-sm text-emerald-900">
                  If that email is registered with this portal, you will receive password reset instructions shortly.
                  Check spam if nothing appears in a few minutes.
                </p>
              ) : null}

              <motion.button
                type="submit"
                disabled={!canSubmit}
                whileHover={canSubmit ? { y: -1 } : undefined}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-0 bg-gradient-to-br from-[#2B0504] to-[#4A1A19] px-4 py-[15px] text-[13px] tracking-[0.2em] text-[#F9F7F2] uppercase transition-all duration-300 enabled:hover:shadow-[0_8px_25px_rgba(43,5,4,0.3)] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'SIGN IN TO PORTAL'
                )}
              </motion.button>

              <motion.div
                initial={false}
                animate={error ? { x: [0, -8, 8, -6, 6, -3, 3, 0] } : { x: 0 }}
                transition={{ duration: 0.45 }}
              >
                {error ? (
                  <p className="rounded-full bg-[#B91C1C] px-4 py-2 text-center text-sm text-white">
                    {error}
                  </p>
                ) : null}
              </motion.div>
            </form>

            <div className="mt-8 border-t border-[#EFE7DE] pt-4 text-center">
              <p className="inline-flex items-center gap-1.5 text-[11px] text-[#999]">
                <Lock size={12} />
                Secured by Firebase Authentication
              </p>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  )
}

export default AdminLogin
