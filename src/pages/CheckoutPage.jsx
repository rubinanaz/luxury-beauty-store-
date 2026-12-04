import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { collection, addDoc, updateDoc, serverTimestamp, doc } from 'firebase/firestore'
import { db } from '../firebase/config'
import { useShopStore } from '../store/useShopStore'
import { useAuth } from '../context/AuthContext'

const CheckoutPage = () => {
  const navigate = useNavigate()
  const { cart, clearCart } = useShopStore()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: user?.email || '',
    customerPhone: '',
    street: '',
    city: '',
    province: '',
    postalCode: '',
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!cart.length) {
      setError('Your cart is empty')
      return
    }

    setLoading(true)
    setError('')

    try {
      const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0)
      const shipping = subtotal > 0 ? 150 : 0

      const orderData = {
        status: 'pending',
        trackingNumber: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        shippingAddress: {
          street: formData.street,
          city: formData.city,
          province: formData.province,
          postalCode: formData.postalCode,
        },
        items: cart.map((item) => ({
          productId: item.id,
          title: item.title || item.name,
          name: item.name,
          image: item.image,
          price: Number(item.price) || 0,
          qty: Number(item.qty) || 1,
          selectedShade: item.selectedShade,
          selectedSize: item.selectedSize,
          selectedBundle: item.selectedBundle,
        })),
        subtotal,
        shipping,
        total: subtotal + shipping,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        paymentSummary: { label: 'Cash on Delivery' },
        customerAuthEmail: user?.email || '',
        accountDisplayName: user?.displayName || '',
        checkoutClient: {
          language: navigator.language,
          userAgent: navigator.userAgent,
        },
        orderId: '',
        returnStatus: '',
        returnReason: '',
        returnRequestedAt: null,
        returnRejectReason: '',
      }

      const docRef = await addDoc(collection(db, 'orders'), orderData)
      await updateDoc(doc(db, 'orders', docRef.id), { orderId: docRef.id })

      clearCart()
      navigate('/shop')
    } catch (err) {
      console.error('Order submission error:', err)
      setError('Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!cart.length) {
    return (
      <section className="min-h-[60vh] bg-[#F9F7F2] px-4 py-16">
        <motion.div
          className="container-lux mx-auto max-w-lg rounded-2xl border border-[#F0EBE3] bg-white p-8 text-center shadow-sm"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2B0504] sm:text-3xl">
            Your cart is empty
          </h1>
          <div className="mt-8">
            <button
              onClick={() => navigate('/shop')}
              className="inline-flex justify-center rounded-xl bg-[#2B0504] px-6 py-3 text-sm font-semibold tracking-wide text-[#F9F7F2] transition hover:opacity-95"
            >
              Continue shopping
            </button>
          </div>
        </motion.div>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-[#F9F7F2] px-4 py-8">
      <motion.div
        className="container-lux mx-auto max-w-2xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2B0504] sm:text-3xl">
          Checkout
        </h1>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="rounded-2xl border border-[#F0EBE3] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#2B0504]">Contact Information</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#666]">Full Name</label>
                <input
                  type="text"
                  name="customerName"
                  required
                  value={formData.customerName}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg border border-[#E8E0D8] px-4 py-2 text-sm focus:border-[#B58E5F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#666]">Email</label>
                <input
                  type="email"
                  name="customerEmail"
                  required
                  value={formData.customerEmail}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg border border-[#E8E0D8] px-4 py-2 text-sm focus:border-[#B58E5F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#666]">Phone</label>
                <input
                  type="tel"
                  name="customerPhone"
                  required
                  value={formData.customerPhone}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg border border-[#E8E0D8] px-4 py-2 text-sm focus:border-[#B58E5F] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#F0EBE3] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#2B0504]">Shipping Address</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#666]">Street Address</label>
                <input
                  type="text"
                  name="street"
                  required
                  value={formData.street}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg border border-[#E8E0D8] px-4 py-2 text-sm focus:border-[#B58E5F] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-[#666]">City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-[#E8E0D8] px-4 py-2 text-sm focus:border-[#B58E5F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#666]">Province</label>
                  <input
                    type="text"
                    name="province"
                    value={formData.province}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-[#E8E0D8] px-4 py-2 text-sm focus:border-[#B58E5F] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#666]">Postal Code</label>
                <input
                  type="text"
                  name="postalCode"
                  required
                  value={formData.postalCode}
                  onChange={handleChange}
                  className="mt-1 w-full rounded-lg border border-[#E8E0D8] px-4 py-2 text-sm focus:border-[#B58E5F] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#F0EBE3] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-[#2B0504]">Order Summary</h2>
            <div className="mt-4 space-y-2">
              {cart.map((item) => (
                <div key={item.cartLineId} className="flex justify-between text-sm">
                  <span>{item.title || item.name} × {item.qty}</span>
                  <span>Rs. {(Number(item.price) * item.qty).toLocaleString()}</span>
                </div>
              ))}
              <div className="border-t border-[#F4F1EC] pt-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>Rs. {cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span>Rs. 150</span>
                </div>
                <div className="flex justify-between font-semibold text-[#2B0504]">
                  <span>Total</span>
                  <span>Rs. {(cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0) + 150).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#2B0504] px-6 py-3 text-sm font-semibold tracking-wide text-[#F9F7F2] transition hover:opacity-95 disabled:opacity-50"
          >
            {loading ? 'Placing order...' : 'Place Order (Cash on Delivery)'}
          </button>
        </form>
      </motion.div>
    </section>
  )
}

export default CheckoutPage
