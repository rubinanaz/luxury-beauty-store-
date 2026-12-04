import 'dotenv/config'
import { initializeApp } from 'firebase/app'
import { addDoc, collection, deleteDoc, doc, getDocs, getFirestore, serverTimestamp } from 'firebase/firestore'

const app = initializeApp({
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
})
const db = getFirestore(app)

const snap = await getDocs(collection(db, 'consultationRequests'))
for (const d of snap.docs) {
  if (d.data().source === 'test-script') {
    await deleteDoc(doc(db, 'consultationRequests', d.id))
    console.log('Removed test doc', d.id)
  }
}

const ref = await addDoc(collection(db, 'consultationRequests'), {
  name: 'Rubina Naz',
  phone: '+92 3136241575',
  email: 'rubinanaz787@gmail.com',
  goals: 'parlor',
  status: 'open',
  source: 'consultation-page',
  createdAt: serverTimestamp(),
})
console.log('Added consultation', ref.id)
