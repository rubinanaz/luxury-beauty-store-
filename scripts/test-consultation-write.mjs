import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH
const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID

if (!serviceAccountPath || !projectId) {
  console.error('Missing FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_ADMIN_PROJECT_ID in .env')
  process.exit(1)
}

const raw = await readFile(serviceAccountPath, 'utf-8')
initializeApp({ credential: cert(JSON.parse(raw)), projectId })
const db = getFirestore()

const ref = await db.collection('consultationRequests').add({
  name: 'Deploy test',
  phone: '+92 3136241575',
  email: 'test@example.com',
  goals: 'Automated write test — safe to delete',
  status: 'open',
  source: 'test-script',
  createdAt: Timestamp.now(),
})

console.log('OK — wrote consultationRequests/', ref.id, 'to project', projectId)

const snap = await db.collection('consultationRequests').get()
console.log('Total consultationRequests:', snap.size)
