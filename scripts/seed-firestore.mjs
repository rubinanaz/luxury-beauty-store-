import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { blogCategoriesSeed, blogPosts } from '../src/data/blogSeed.js'
import { categories, products, testimonials } from '../src/data/products.js'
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

const raw = await readFile(serviceAccountPath, 'utf-8')
const serviceAccount = JSON.parse(raw)

initializeApp({
  credential: cert(serviceAccount),
  projectId,
})

const db = getFirestore()
const now = Date.now()
const shouldReset = process.argv.includes('--reset')

const clearCollection = async (collectionName) => {
  const snap = await db.collection(collectionName).get()
  if (snap.empty) return 0
  const chunkSize = 400
  for (let offset = 0; offset < snap.docs.length; offset += chunkSize) {
    const batch = db.batch()
    snap.docs
      .slice(offset, offset + chunkSize)
      .forEach((docSnap) => batch.delete(docSnap.ref))
    await batch.commit()
  }
  return snap.size
}

const upsertCollection = async (collectionName, rows) => {
  const batch = db.batch()
  rows.forEach((row) => {
    const { id, ...rest } = row
    const ref = db.collection(collectionName).doc(String(id))
    batch.set(
      ref,
      {
        ...rest,
        updatedAt: now,
      },
      { merge: true },
    )
  })
  await batch.commit()
}

const upsertProducts = async (rows) => {
  await Promise.all(
    rows.map(async (row) => {
      const { id, ...rest } = row
      const productRef = db.collection('products').doc(String(id))
      const publicRef = db.collection('publicProducts').doc(String(id))

      await db.runTransaction(async (transaction) => {
        const existing = await transaction.get(productRef)
        const mergedProduct = {
          ...(existing.exists ? existing.data() : {}),
          ...rest,
          updatedAt: now,
        }

        transaction.set(productRef, { ...rest, updatedAt: now }, { merge: true })

        const projection = toPublicProduct(mergedProduct)
        if (projection) transaction.set(publicRef, projection)
        else transaction.delete(publicRef)
      })
    }),
  )
}

const plainContentFromBody = (body) => {
  if (!Array.isArray(body)) return ''
  return body
    .map((block) => (typeof block?.text === 'string' ? block.text.trim() : ''))
    .filter(Boolean)
    .join('\n\n')
}

if (shouldReset) {
  const [
    productsDeleted,
    publicProductsDeleted,
    categoriesDeleted,
    testimonialsDeleted,
    blogsDeleted,
    blogPostsDeleted,
    blogCategoriesDeleted,
  ] = await Promise.all([
    clearCollection('products'),
    clearCollection('publicProducts'),
    clearCollection('categories'),
    clearCollection('testimonials'),
    clearCollection('blogs'),
    clearCollection('blogPosts'),
    clearCollection('blogCategories'),
  ])

  console.log('Firestore collections cleared:')
  console.log(`- products deleted: ${productsDeleted}`)
  console.log(`- publicProducts deleted: ${publicProductsDeleted}`)
  console.log(`- categories deleted: ${categoriesDeleted}`)
  console.log(`- testimonials deleted: ${testimonialsDeleted}`)
  console.log(`- blogs deleted: ${blogsDeleted}`)
  console.log(`- blogPosts deleted: ${blogPostsDeleted}`)
  console.log(`- blogCategories deleted: ${blogCategoriesDeleted}`)
}

const blogPostRows = blogPosts.map((p) => {
  const ts = Timestamp.fromMillis(typeof p.publishedAt === 'number' ? p.publishedAt : Date.now())
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    category: p.category,
    content: plainContentFromBody(p.body),
    body: p.body,
    image: p.image,
    coverImage: p.image,
    imageAlt: p.imageAlt || p.title,
    author: p.author,
    tags: p.tags || [],
    relatedProductIds: p.relatedProductIds || [],
    readTimeMinutes: p.readTimeMinutes ?? 5,
    featured: Boolean(p.featured),
    trending: Boolean(p.trending),
    editorsPick: Boolean(p.editorsPick),
    ritualStory: Boolean(p.ritualStory),
    pullQuote: p.pullQuote || null,
    status: 'published',
    publishedAt: ts,
    createdAt: ts,
  }
})

await Promise.all([
  upsertProducts(products),
  upsertCollection('categories', categories),
  upsertCollection('testimonials', testimonials),
  upsertCollection('blogPosts', blogPostRows),
  upsertCollection('blogCategories', blogCategoriesSeed),
])

console.log('Firestore seed completed:')
console.log(`- products: ${products.length}`)
console.log(`- categories: ${categories.length}`)
console.log(`- testimonials: ${testimonials.length}`)
console.log(`- blogPosts: ${blogPostRows.length}`)
console.log(`- blogCategories: ${blogCategoriesSeed.length}`)
