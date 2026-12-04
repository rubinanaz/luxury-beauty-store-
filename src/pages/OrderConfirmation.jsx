import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiCheck } from 'react-icons/fi'
import { doc, getDoc } from 'firebase/firestore'
import { CONTACT_EMAIL } from '../config/contactInfo'
import { useAuth } from '../context/AuthContext'
import { db, isFirebaseConfigured } from '../firebase/config'
import OrderRecordLinks from '../components/common/OrderRecordLinks'
import { paymentMethodLabel } from '../utils/paymentMethodLabel'

const MERLOT = '#2B0504'
const GOLD = '#B58E5F'
const CHAMPAGNE = '#F9F7F2'

const OrderConfirmation = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const firestoreOrderId = location.state?.firestoreOrderId
  const { user, loading: authLoading } = useAuth()
  const [verifiedOrder, setVerifiedOrder] = useState(null)
  const [verificationComplete, setVerificationComplete] = useState(false)
  const [verificationError, setVerificationError] = useState('')

  useEffect(() => {
    if (authLoading) return undefined
    if (!user || !db || !isFirebaseConfigured || typeof firestoreOrderId !== 'string' || !firestoreOrderId.trim()) {
      navigate('/', { replace: true })
      return undefined
    }

    let active = true
    getDoc(doc(db, 'orders', firestoreOrderId))
      .then((snapshot) => {
        if (!active) return
        if (!snapshot.exists() || snapshot.data().userId !== user.uid) {
          navigate('/my-orders', { replace: true })
          return
        }
        setVerifiedOrder({ id: snapshot.id, ...snapshot.data() })
      })
      .catch((error) => {
        console.error('Order confirmation verification failed:', error)
        if (active) {
          setVerificationError('We could not verify this order. Please check My Orders or contact our team.')
        }
      })
      .finally(() => {
        if (active) setVerificationComplete(true)
      })

    return () => {
      active = false
    }
  }, [authLoading, user, firestoreOrderId, navigate])

  const orderId = verifiedOrder?.orderId || verifiedOrder?.id
  const paymentMethod = verifiedOrder?.paymentMethod ?? 'test'

  const confetti = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${(i * 7.3) % 100}%`,
        delay: `${(i % 8) * 0.12}s`,
        duration: `${2.8 + (i % 5) * 0.35}s`,
        size: 4 + (i % 4),
        color: i % 3 === 0 ? MERLOT : i % 3 === 1 ? GOLD : '#C4A574',
      })),
    [],
  )

  if (authLoading || !verificationComplete) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#F9F7F2]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#B58E5F] border-t-transparent" aria-hidden />
      </div>
    )
  }

  if (verificationError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 bg-[#F9F7F2] px-4 text-center">
        <p className="text-sm text-[#666]" role="alert">{verificationError}</p>
        <Link to="/my-orders" className="font-semibold text-[#B58E5F] hover:underline">
          View My Orders
        </Link>
      </div>
    )
  }

  if (
    !verifiedOrder
    || verifiedOrder.id !== firestoreOrderId
    || verifiedOrder.userId !== user?.uid
    || !orderId
  ) {
    return null
  }

  return (
    <div
      className="relative min-h-[100dvh] overflow-x-hidden px-4 py-12 sm:py-16"
      style={{ backgroundColor: CHAMPAGNE }}
    >
      <style>
        {`
          @keyframes mv-confetti-fall {
            0% {
              transform: translate3d(0, -12vh, 0) rotate(0deg);
              opacity: 1;
            }
            100% {
              transform: translate3d(var(--mv-drift, 0), 110vh, 0) rotate(720deg);
              opacity: 0.25;
            }
          }
        `}
      </style>

      {confetti.map((c) => (
        <span
          key={c.id}
          aria-hidden
          className="pointer-events-none fixed top-0 rounded-full opacity-90"
          style={{
            left: c.left,
            width: c.size,
            height: c.size,
            backgroundColor: c.color,
            animationName: 'mv-confetti-fall',
            animationDuration: c.duration,
            animationDelay: c.delay,
            animationTimingFunction: 'linear',
            animationIterationCount: '1',
            animationFillMode: 'forwards',
            ['--mv-drift']: `${(c.id % 11) - 5}vw`,
          }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 mx-auto w-full max-w-[560px] rounded-[24px] bg-white px-8 py-12 text-center shadow-[0_20px_60px_rgba(0,0,0,0.08)] sm:px-12 sm:py-[48px]"
      >
        <motion.div
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full"
          style={{ backgroundColor: MERLOT }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        >
          <FiCheck className="h-10 w-10 text-white" strokeWidth={2.5} aria-hidden />
        </motion.div>

        <h1
          className="mt-8 font-[family-name:var(--font-display)] font-bold leading-tight text-[#2B0504]"
          style={{ fontSize: 36 }}
        >
          Order Confirmed! 🎉
        </h1>

        <p className="mx-auto mt-4 max-w-[400px] text-[15px] leading-relaxed text-[#666]">
          Thank you for shopping with Luxury Beauty. Your order has been placed successfully.
        </p>

        <div
          className="mx-auto mt-8 rounded-xl border px-4 py-4 text-center"
          style={{
            backgroundColor: CHAMPAGNE,
            borderColor: GOLD,
            borderWidth: 1,
            borderRadius: 12,
            padding: 16,
          }}
        >
          <p className="text-[12px] uppercase tracking-[0.2em] text-[#888]">Your Order ID</p>
          <p className="mt-2 break-all font-bold text-[#2B0504]" style={{ fontSize: 20 }}>
            {orderId}
          </p>
        </div>

        {firestoreOrderId ? (
          <div className="mx-auto mt-6 max-w-[400px]">
            <OrderRecordLinks docId={verifiedOrder.id} />
          </div>
        ) : null}

        <p className="mt-8 flex flex-wrap items-center justify-center gap-2 text-[15px] text-[#666]">
          <span className="text-xl" style={{ color: GOLD }} aria-hidden>
            📦
          </span>
          <span>Estimated Delivery: 3-5 business days</span>
        </p>

        <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[15px] text-[#666]">
          <span className="text-xl" style={{ color: GOLD }} aria-hidden>
            💳
          </span>
          <span>
            Payment: <span className="font-medium text-[#2B0504]">{paymentMethodLabel(paymentMethod)}</span>
          </span>
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/my-orders"
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold tracking-wide text-white transition hover:opacity-95"
            style={{ backgroundColor: MERLOT }}
          >
            Track My Order
          </Link>
          <Link
            to="/shop"
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 bg-transparent px-6 py-3 text-sm font-semibold text-[#2B0504] transition hover:bg-[#F9F7F2]"
            style={{ borderColor: GOLD }}
          >
            Continue Shopping
          </Link>
        </div>

        <p className="mt-10 text-sm text-[#666]">
          Questions? Contact us at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold hover:underline" style={{ color: GOLD }}>
            {CONTACT_EMAIL}
          </a>
        </p>
      </motion.div>
    </div>
  )
}

export default OrderConfirmation
