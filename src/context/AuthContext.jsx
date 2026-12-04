import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase/config'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(isFirebaseConfigured)

  useEffect(() => {
    if (!auth || !isFirebaseConfigured) return undefined

    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })
    return unsub
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isFirebaseConfigured,
      register: (email, password) =>
        auth && isFirebaseConfigured
          ? createUserWithEmailAndPassword(auth, email.trim(), password)
          : Promise.reject(new Error('Firebase Auth is not configured')),
      login: (email, password) =>
        auth && isFirebaseConfigured
          ? signInWithEmailAndPassword(auth, email.trim(), password)
          : Promise.reject(new Error('Firebase Auth is not configured')),
      sendPasswordReset: (email) =>
        auth && isFirebaseConfigured
          ? sendPasswordResetEmail(auth, email.trim())
          : Promise.reject(new Error('Firebase Auth is not configured')),
      logout: () =>
        auth && isFirebaseConfigured
          ? signOut(auth)
          : Promise.resolve(),
    }),
    [user, loading, isFirebaseConfigured],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
