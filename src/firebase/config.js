import { initializeApp } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyBBxbLheUra8B7wo31Vj-_lBXuUuDTgmEk',
  authDomain: 'techgridstore.firebaseapp.com',
  projectId: 'techgridstore',
  storageBucket: 'techgridstore.firebasestorage.app',
  messagingSenderId: '168625882077',
  appId: '1:168625882077:web:c50374ca7fb39dd83f2c34',
  measurementId: 'G-K5X3BSJVJ5',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

export let analytics = null
if (typeof window !== 'undefined') {
  isSupported()
    .then((yes) => {
      if (yes) analytics = getAnalytics(app)
    })
    .catch(() => {})
}
