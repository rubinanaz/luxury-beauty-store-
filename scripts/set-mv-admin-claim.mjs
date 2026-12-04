/**
 * Grants Firestore/Storage rules access for the admin portal (`mvAdmin: true`).
 *
 * Prereqs in .env (same as seed:firestore):
 *   FIREBASE_SERVICE_ACCOUNT_PATH=./service-account.json
 *   FIREBASE_ADMIN_PROJECT_ID=your_project_id
 *
 * Usage:
 *   npm run admin:set-claim -- you@email.com
 *
 * Optional — set a new password (visible in shell history; use only locally):
 *   npm run admin:set-claim -- you@email.com --password "NewStrongPassword1!"
 *
 * After setting claims, the user must sign out of the app (if logged in) and
 * sign in again so the ID token includes `mvAdmin`.
 */
import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { initializeApp, cert } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH
const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID

const parts = process.argv.slice(2)
const pwIdx = parts.indexOf('--password')
let newPassword = null
if (pwIdx !== -1) {
  newPassword = parts[pwIdx + 1] ?? null
  if (!newPassword) {
    console.error('Missing value after --password')
    process.exit(1)
  }
  parts.splice(pwIdx, 2)
}
const email = parts.find((p) => !p.startsWith('--'))

if (!email) {
  console.error('Usage: npm run admin:set-claim -- <admin-email> [--password "newPassword"]')
  process.exit(1)
}

if (!serviceAccountPath || !projectId) {
  console.error('Missing FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_ADMIN_PROJECT_ID in .env')
  process.exit(1)
}

const raw = await readFile(serviceAccountPath, 'utf-8')
const serviceAccount = JSON.parse(raw)

initializeApp({
  credential: cert(serviceAccount),
  projectId,
})

const auth = getAuth()

const user = await auth.getUserByEmail(email.trim())
if (newPassword) {
  if (newPassword.length < 6) {
    console.error('Password must be at least 6 characters (Firebase requirement).')
    process.exit(1)
  }
  await auth.updateUser(user.uid, { password: newPassword })
  console.log('Password updated for', email)
}

await auth.setCustomUserClaims(user.uid, { mvAdmin: true })

console.log('Done.')
console.log('  UID:', user.uid)
console.log('  Custom claim mvAdmin=true is set.')
console.log('  In the browser: sign out (if needed), then sign in again so the new token loads.')
