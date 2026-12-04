import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Camera, Check, Loader2 } from 'lucide-react'
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  updateProfile,
} from 'firebase/auth'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { auth, db, storage } from '../../firebase/config'
import { profilePhotoErrorMessage, saveAdminProfilePhoto } from '../../utils/saveAdminProfilePhoto'
import { isImageFile } from '../../utils/isImageFile'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'store', label: 'Store settings' },
  { id: 'security', label: 'Security' },
]

const passwordStrength = (pw) => {
  let raw = 0
  if (!pw) return { score: 0, label: '' }
  if (pw.length >= 8) raw += 1
  if (pw.length >= 12) raw += 1
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) raw += 1
  if (/\d/.test(pw)) raw += 1
  if (/[^A-Za-z0-9]/.test(pw)) raw += 1
  const score = Math.min(4, raw)
  const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Excellent']
  return { score, label: labels[score] || 'Weak' }
}

const Toast = ({ toast }) => (
  <AnimatePresence>
    {toast ? (
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        className={`fixed right-4 top-4 z-[300] rounded-xl border-l-4 bg-white px-4 py-3 text-sm shadow-lg ${
          toast.type === 'success' ? 'border-emerald-500' : 'border-red-500'
        }`}
      >
        {toast.message}
      </motion.div>
    ) : null}
  </AnimatePresence>
)

const AdminSettings = () => {
  const [tab, setTab] = useState('profile')
  const [toast, setToast] = useState(null)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingStore, setSavingStore] = useState(false)
  const [pwLoading, setPwLoading] = useState(false)

  const [photoURL, setPhotoURL] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadPct, setUploadPct] = useState(0)
  const [photoDone, setPhotoDone] = useState(false)
  const [photoError, setPhotoError] = useState('')

  const [profile, setProfile] = useState({
    displayName: '',
    phone: '',
    bio: '',
  })

  const [store, setStore] = useState({
    storeName: 'Luxury Beauty',
    storeEmail: '',
    storePhone: '',
    currency: 'PKR - Pakistani Rupee',
    freeShippingAbove: '',
    taxRate: '',
  })

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })

  const user = auth?.currentUser
  const email = user?.email || ''

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (!db) return undefined
    const unsubProfile = onSnapshot(
      doc(db, 'adminSettings', 'profile'),
      (snap) => {
        if (!snap.exists()) {
          setPhotoURL('')
          setProfile((p) => ({
            ...p,
            displayName: auth?.currentUser?.displayName || p.displayName || '',
            phone: '',
            bio: '',
          }))
          return
        }
        const d = snap.data()
        setPhotoURL(d.photoURL || '')
        setProfile((p) => ({
          displayName: d.displayName ?? auth?.currentUser?.displayName ?? p.displayName ?? '',
          phone: d.phone ?? '',
          bio: d.bio ?? '',
        }))
      },
      () => {},
    )
    const unsubStore = onSnapshot(
      doc(db, 'adminSettings', 'store'),
      (snap) => {
        if (!snap.exists()) return
        const d = snap.data()
        setStore((s) => ({
          storeName: d.storeName ?? s.storeName,
          storeEmail: d.storeEmail ?? d.email ?? '',
          storePhone: d.storePhone ?? d.phone ?? '',
          currency: d.currency ?? 'PKR - Pakistani Rupee',
          freeShippingAbove: d.freeShippingAbove != null ? String(d.freeShippingAbove) : '',
          taxRate: d.taxRate != null ? String(d.taxRate) : '',
        }))
      },
      () => {},
    )
    return () => {
      unsubProfile()
      unsubStore()
    }
  }, [])

  useEffect(() => {
    if (user?.displayName) {
      setProfile((p) => ({ ...p, displayName: p.displayName || user.displayName }))
    }
  }, [user?.displayName])

  const initials = () => {
    const n = (profile.displayName || user?.displayName || email || 'A').trim()
    return n
      .split(/\s+/)
      .slice(0, 2)
      .map((x) => x[0]?.toUpperCase() || '')
      .join('')
  }

  const uploadPhoto = async (file) => {
    if (!file || !isImageFile(file)) {
      const msg = 'Please choose a JPG or PNG photo.'
      setPhotoError(msg)
      setToast({ type: 'error', message: msg })
      return
    }
    setUploading(true)
    setUploadPct(0)
    setPhotoDone(false)
    setPhotoError('')
    try {
      const url = await saveAdminProfilePhoto(file, {
        db,
        storage,
        authUser: user,
        profile,
        onProgress: setUploadPct,
        onPreview: setPhotoURL,
      })
      setPhotoURL(url)
      setPhotoDone(true)
      setToast({ type: 'success', message: 'Profile photo saved!' })
      setTimeout(() => setPhotoDone(false), 2000)
    } catch (e) {
      console.error(e)
      const msg = profilePhotoErrorMessage(e)
      setPhotoError(msg)
      setToast({ type: 'error', message: msg })
    } finally {
      setUploading(false)
      setUploadPct(0)
    }
  }

  const onPhotoInput = (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    const file = files[0]
    if (file) void uploadPhoto(file)
  }

  const saveProfile = async () => {
    if (!db || !auth?.currentUser) return
    setSavingProfile(true)
    try {
      await setDoc(
        doc(db, 'adminSettings', 'profile'),
        {
          displayName: profile.displayName.trim() || 'Admin',
          phone: profile.phone.trim(),
          bio: profile.bio.trim(),
          photoURL: photoURL || '',
          updatedAt: Date.now(),
        },
        { merge: true },
      )
      await updateProfile(auth.currentUser, { displayName: profile.displayName.trim() || 'Admin' })
      setToast({ type: 'success', message: 'Settings saved!' })
    } catch (e) {
      console.error(e)
      setToast({ type: 'error', message: 'Could not save profile.' })
    } finally {
      setSavingProfile(false)
    }
  }

  const saveStore = async () => {
    if (!db) return
    setSavingStore(true)
    try {
      await setDoc(
        doc(db, 'adminSettings', 'store'),
        {
          storeName: store.storeName.trim(),
          storeEmail: store.storeEmail.trim(),
          storePhone: store.storePhone.trim(),
          email: store.storeEmail.trim(),
          phone: store.storePhone.trim(),
          currency: store.currency,
          freeShippingAbove: store.freeShippingAbove === '' ? null : Number(store.freeShippingAbove),
          taxRate: store.taxRate === '' ? null : Number(store.taxRate),
          updatedAt: Date.now(),
        },
        { merge: true },
      )
      setToast({ type: 'success', message: 'Settings saved!' })
    } catch (e) {
      console.error(e)
      setToast({ type: 'error', message: 'Could not save store settings.' })
    } finally {
      setSavingStore(false)
    }
  }

  const changePassword = async () => {
    if (!auth?.currentUser?.email) {
      setToast({ type: 'error', message: 'No signed-in user.' })
      return
    }
    if (pw.next !== pw.confirm) {
      setToast({ type: 'error', message: 'New passwords do not match.' })
      return
    }
    if (pwStrength.score < 2) {
      setToast({ type: 'error', message: 'Choose a stronger password.' })
      return
    }
    setPwLoading(true)
    try {
      const cred = EmailAuthProvider.credential(auth.currentUser.email, pw.current)
      await reauthenticateWithCredential(auth.currentUser, cred)
      await updatePassword(auth.currentUser, pw.next)
      setPw({ current: '', next: '', confirm: '' })
      setToast({ type: 'success', message: 'Password updated!' })
    } catch (e) {
      console.error(e)
      setToast({
        type: 'error',
        message:
          e?.code === 'auth/wrong-password' || e?.code === 'auth/invalid-credential'
            ? 'Current password is incorrect.'
            : 'Could not update password.',
      })
    } finally {
      setPwLoading(false)
    }
  }

  const pwStrength = passwordStrength(pw.next)

  const lastLogin = user?.metadata?.lastSignInTime
    ? new Date(user.metadata.lastSignInTime).toLocaleString('en-GB')
    : '—'

  return (
    <div className="relative space-y-8">
      <Toast toast={toast} />

      <h1 className="font-[family-name:var(--font-display)] text-[22px] text-[#2B0504]">Settings</h1>

      <div className="flex flex-wrap gap-2 border-b border-[#E8E0D8] pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-t-lg px-4 py-2 text-sm font-medium transition ${
              tab === t.id
                ? 'bg-[#2B0504] text-[#F9F7F2]'
                : 'text-[#666] hover:bg-[#F4F1EC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' ? (
        <div className="mx-auto max-w-xl rounded-[18px] border border-[#F0EBE3] bg-white p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="relative mx-auto flex h-[132px] w-[132px] items-center justify-center">
            <label className="relative z-[1] grid h-[120px] w-[120px] cursor-pointer place-items-center overflow-hidden rounded-full border-[3px] border-[#B58E5F] bg-[#2B0504] text-2xl font-semibold text-white">
              {photoURL ? (
                <img src={photoURL} alt="" className="h-full w-full object-cover" />
              ) : (
                initials()
              )}
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/55 text-[11px] text-white opacity-0 transition hover:opacity-100">
                <Camera size={22} />
                Change photo
              </span>
              <input
                type="file"
                accept="image/*,.png,.jpg,.jpeg,.webp"
                className="sr-only"
                disabled={uploading}
                onChange={onPhotoInput}
              />
            </label>
            {uploading ? (
              <div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center">
                <svg className="h-[128px] w-[128px] -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="44" fill="none" stroke="#F0EBE3" strokeWidth="6" />
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="#B58E5F"
                    strokeWidth="6"
                    strokeDasharray={276}
                    strokeDashoffset={276 - (276 * uploadPct) / 100}
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            ) : null}
            <AnimatePresence>
              {photoDone ? (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute bottom-0 right-0 z-[3] grid h-9 w-9 place-items-center rounded-full bg-emerald-500 text-white shadow"
                >
                  <Check size={18} />
                </motion.span>
              ) : null}
            </AnimatePresence>
          </div>

          {photoError ? (
            <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-sm text-red-800" role="alert">
              {photoError}
            </p>
          ) : null}

          <p className="mt-2 text-center text-xs text-[#888]">Click the circle — choose photo from your laptop (JPG, PNG)</p>

          <div className="mt-8 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wide text-[#555]">Display name</label>
              <input
                value={profile.displayName}
                onChange={(e) => setProfile((p) => ({ ...p, displayName: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#E8E0D8] bg-[#FAFAFA] px-4 py-3 text-sm focus:border-[#B58E5F] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-[#555]">Email</label>
              <input
                value={email}
                readOnly
                className="mt-1 w-full cursor-not-allowed rounded-xl border border-[#E8E0D8] bg-[#F4F1EC] px-4 py-3 text-sm text-[#666]"
              />
              <p className="mt-1 text-xs text-[#999]">Managed in Firebase Authentication</p>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-[#555]">Phone</label>
              <input
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#E8E0D8] bg-[#FAFAFA] px-4 py-3 text-sm focus:border-[#B58E5F] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-[#555]">Bio</label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                rows={4}
                className="mt-1 w-full resize-y rounded-xl border border-[#E8E0D8] bg-[#FAFAFA] px-4 py-3 text-sm focus:border-[#B58E5F] focus:outline-none"
                placeholder="Short bio (optional)"
              />
            </div>
            <button
              type="button"
              disabled={savingProfile || !db}
              onClick={saveProfile}
              className="mt-4 w-full rounded-xl bg-[#2B0504] py-3 text-sm font-semibold text-[#F9F7F2] hover:bg-[#3D0A08] disabled:opacity-50"
            >
              {savingProfile ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </div>
      ) : null}

      {tab === 'store' ? (
        <div className="mx-auto max-w-xl space-y-4 rounded-[18px] border border-[#F0EBE3] bg-white p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div>
            <label className="text-xs uppercase tracking-wide text-[#555]">Store name</label>
            <input
              value={store.storeName}
              onChange={(e) => setStore((s) => ({ ...s, storeName: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E8E0D8] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-[#555]">Store email</label>
            <input
              type="email"
              value={store.storeEmail}
              onChange={(e) => setStore((s) => ({ ...s, storeEmail: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E8E0D8] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-[#555]">Store phone</label>
            <input
              value={store.storePhone}
              onChange={(e) => setStore((s) => ({ ...s, storePhone: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E8E0D8] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-[#555]">Currency</label>
            <select
              value={store.currency}
              onChange={(e) => setStore((s) => ({ ...s, currency: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E8E0D8] px-4 py-3 text-sm"
            >
              <option>PKR - Pakistani Rupee</option>
              <option>USD - US Dollar</option>
              <option>EUR - Euro</option>
            </select>
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-[#555]">Free shipping above (Rs.)</label>
            <input
              type="number"
              min={0}
              value={store.freeShippingAbove}
              onChange={(e) => setStore((s) => ({ ...s, freeShippingAbove: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E8E0D8] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-[#555]">Tax rate (%)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={store.taxRate}
              onChange={(e) => setStore((s) => ({ ...s, taxRate: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E8E0D8] px-4 py-3 text-sm"
            />
          </div>
          <button
            type="button"
            disabled={savingStore || !db}
            onClick={saveStore}
            className="w-full rounded-xl bg-[#2B0504] py-3 text-sm font-semibold text-[#F9F7F2] hover:bg-[#3D0A08] disabled:opacity-50"
          >
            {savingStore ? 'Saving…' : 'Save settings'}
          </button>
        </div>
      ) : null}

      {tab === 'security' ? (
        <div className="mx-auto max-w-xl space-y-6 rounded-[18px] border border-[#F0EBE3] bg-white p-8 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-lg text-[#2B0504]">Change password</h2>
            <p className="mt-1 text-xs text-[#888]">Re-enter your current password, then choose a new one.</p>
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-[#555]">Current password</label>
            <input
              type="password"
              autoComplete="current-password"
              value={pw.current}
              onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E8E0D8] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-[#555]">New password</label>
            <input
              type="password"
              autoComplete="new-password"
              value={pw.next}
              onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E8E0D8] px-4 py-3 text-sm"
            />
            {pw.next ? (
              <div className="mt-2">
                <div className="flex h-1.5 overflow-hidden rounded-full bg-[#F4F1EC]">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`flex-1 border-r border-white last:border-0 ${
                        i < pwStrength.score ? 'bg-[#B58E5F]' : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-xs text-[#666]">
                  Strength: <span className="font-medium text-[#2B0504]">{pwStrength.label}</span>
                </p>
              </div>
            ) : null}
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-[#555]">Confirm new password</label>
            <input
              type="password"
              autoComplete="new-password"
              value={pw.confirm}
              onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-[#E8E0D8] px-4 py-3 text-sm"
            />
          </div>
          <button
            type="button"
            disabled={pwLoading || !auth}
            onClick={changePassword}
            className="w-full rounded-xl bg-[#2B0504] py-3 text-sm font-semibold text-[#F9F7F2] hover:bg-[#3D0A08] disabled:opacity-50"
          >
            {pwLoading ? (
              <span className="inline-flex items-center justify-center gap-2">
                <Loader2 className="animate-spin" size={18} /> Updating…
              </span>
            ) : (
              'Update password'
            )}
          </button>

          <div className="border-t border-[#F4F1EC] pt-6 text-sm text-[#666]">
            <p>
              <span className="font-medium text-[#2B0504]">Last sign-in:</span> {lastLogin}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#999]">
              Active sessions and advanced account security are managed in the Firebase Console under Authentication.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default AdminSettings
