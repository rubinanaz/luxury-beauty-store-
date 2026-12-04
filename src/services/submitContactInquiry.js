import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { CONTACT_EMAIL } from '../config/contactInfo'
import { db, isFirebaseConfigured } from '../firebase/config'

/**
 * Saves inquiry to Firestore (`contactInquiries`) when the project is configured
 * and rules allow `create`. Otherwise opens the visitor's mail client with a
 * pre-filled message (always works without backend).
 */
export async function submitContactInquiry({ name, email, subject, message }) {
  const trimmed = {
    name: name.trim(),
    email: email.trim(),
    subject: subject.trim(),
    message: message.trim(),
  }

  if (db && isFirebaseConfigured) {
    try {
      await addDoc(collection(db, 'contactInquiries'), {
        ...trimmed,
        createdAt: serverTimestamp(),
        source: 'contact-page',
      })
      return { channel: 'firestore' }
    } catch (err) {
      console.warn('[contact] Firestore write failed, using mailto fallback', err)
    }
  }

  openMailtoCompose(trimmed)
  return { channel: 'mailto' }
}

function openMailtoCompose({ name, email, subject, message }) {
  const subj =
    subject || `Luxury Beauty — message from ${name}`
  const body = `Website contact form\n\n---\nName: ${name}\nReply-to: ${email}\n---\n\n${message}`
  const url = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`
  window.location.assign(url)
}
