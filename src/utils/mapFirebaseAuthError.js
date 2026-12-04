/** Maps Firebase Auth error codes to user-facing English strings. */
export const mapFirebaseAuthError = (err) => {
  const code = err?.code
  const map = {
    'auth/invalid-email': 'That email address is not valid.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/user-not-found': 'No account found for this email.',
    'auth/wrong-password': 'Wrong password. Try again or use password reset.',
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/invalid-login-credentials': 'Wrong email or password.',
    'auth/email-already-in-use': 'This email is already registered. Sign in instead.',
    'auth/weak-password': 'Password is too weak. Use at least 6 characters.',
    'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
    'auth/network-request-failed': 'Network error. Check your connection.',
    'auth/configuration-not-found': 'Firebase Auth is not enabled for this project or config is wrong.',
    'auth/invalid-api-key': 'Invalid Firebase API key. Check your environment variables.',
    'auth/operation-not-allowed': 'Email/Password sign-in is turned off in Firebase Console → Authentication → Sign-in method.',
  }
  return map[code] || err?.message || 'Something went wrong. Please try again.'
}
