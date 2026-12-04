import 'dotenv/config'
import { initializeApp } from 'firebase/app'
import { addDoc, collection, getDocs, serverTimestamp } from 'firebase/firestore'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

const ref = await addDoc(collection(db, 'consultationRequests'), {
  name: 'Client SDK test',
  phone: '+92 3136241575',
  email: 'test@example.com',
  goals: 'Automated test — delete me',
  status: 'open',
  source: 'test-script',
  createdAt: serverTimestamp(),
})

console.log('Created:', ref.id, 'in project', firebaseConfig.projectId)

const snap = await getDocs(collection(db, 'consultationRequests'))
console.log('Total consultationRequests:', snap.size)
