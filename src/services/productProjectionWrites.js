import { doc, runTransaction, serverTimestamp, writeBatch } from 'firebase/firestore'
import { db } from '../firebase/config'
import { toPublicProduct } from '../utils/publicProductProjection'

export async function saveProductWithProjection(productId, payload, isNew) {
  if (!db) throw new Error('Firebase is not configured.')

  const batch = writeBatch(db)
  batch.set(
    doc(db, 'products', productId),
    {
      ...payload,
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    },
    { merge: true },
  )

  const publicRef = doc(db, 'publicProducts', productId)
  const projection = toPublicProduct(payload)
  if (projection) batch.set(publicRef, projection)
  else batch.delete(publicRef)

  await batch.commit()
}

export async function updateProductWithProjection(productId, updates) {
  if (!db) throw new Error('Firebase is not configured.')

  const productRef = doc(db, 'products', productId)
  const publicRef = doc(db, 'publicProducts', productId)
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(productRef)
    if (!snapshot.exists()) throw new Error('Product no longer exists.')

    const projection = toPublicProduct({
      ...snapshot.data(),
      ...updates,
    })
    transaction.update(productRef, updates)
    if (projection) transaction.set(publicRef, projection)
    else transaction.delete(publicRef)
  })
}

export async function deleteProductWithProjection(productId) {
  if (!db) throw new Error('Firebase is not configured.')

  const batch = writeBatch(db)
  batch.delete(doc(db, 'products', productId))
  batch.delete(doc(db, 'publicProducts', productId))
  await batch.commit()
}
