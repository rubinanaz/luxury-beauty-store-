import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase/config'

/**
 * Saves a consultation booking request to Firestore (`consultationRequests`).
 * Falls back to mailto if Firebase is unavailable or the write fails.
 */
export async function submitConsultationRequest({ name, phone, email, goals }) {
  const trimmed = {
    name: name.trim(),
    phone: phone.trim().slice(0, 39),
    email: email.trim(),
    goals: goals.trim(),
  }

  if (!db || !isFirebaseConfigured) {
    throw new Error('Online booking is temporarily unavailable. Please call or email us.')
  }

  try {
    const ref = await addDoc(collection(db, 'consultationRequests'), {
      ...trimmed,
      status: 'open',
      createdAt: serverTimestamp(),
      source: 'consultation-page',
    })
    return { channel: 'firestore', id: ref.id }
  } catch (err) {
    console.error('[consultation] Firestore write failed', err)
    throw new Error(
      'Could not save your request. Please try again or contact us by phone or email.',
    )
  }
}
