import { doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from '../firebase/config'

export async function updateConsultationRequest(id, { status, adminNote }) {
  if (!db) throw new Error('Firebase is not configured.')
  const payload = { updatedAt: serverTimestamp() }
  if (status) payload.status = status
  if (adminNote !== undefined) payload.adminNote = adminNote
  await updateDoc(doc(db, 'consultationRequests', id), payload)
}
