import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { initializeApp, cert } from 'firebase-admin/app'
import { FieldPath, getFirestore } from 'firebase-admin/firestore'
import { toPublicProduct } from '../src/utils/publicProductProjection.js'

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH
const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID

if (!serviceAccountPath) {
  console.error('Missing FIREBASE_SERVICE_ACCOUNT_PATH in .env')
  process.exit(1)
}

if (!projectId) {
  console.error('Missing FIREBASE_ADMIN_PROJECT_ID in .env')
  process.exit(1)
}

const serviceAccount = JSON.parse(await readFile(serviceAccountPath, 'utf-8'))
initializeApp({
  credential: cert(serviceAccount),
  projectId,
})

const db = getFirestore()
const pageSize = 400
const applyChanges = process.argv.includes('--apply')
let cursor = null
let activeCount = 0
let privateCount = 0

while (true) {
  let pageQuery = db
    .collection('products')
    .orderBy(FieldPath.documentId())
    .limit(pageSize)
  if (cursor) pageQuery = pageQuery.startAfter(cursor)

  const page = await pageQuery.get()
  if (page.empty) break

  const batch = db.batch()
  for (const productDoc of page.docs) {
    const publicRef = db.collection('publicProducts').doc(productDoc.id)
    const projection = toPublicProduct(productDoc.data())
    if (projection) {
      activeCount += 1
      if (applyChanges) batch.set(publicRef, projection)
    } else {
      privateCount += 1
      if (applyChanges) batch.delete(publicRef)
    }
  }
  if (applyChanges) await batch.commit()

  cursor = page.docs[page.docs.length - 1]
  if (page.size < pageSize) break
}

const action = applyChanges ? 'Applied' : 'Dry run'
console.log(
  `${action}: ${activeCount} active projections, ${privateCount} private products (draft, archived, missing or unknown status).${applyChanges ? '' : ' Use --apply to write publicProducts.'}`,
)
