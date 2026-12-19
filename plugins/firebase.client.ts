import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

export interface FirebaseProvided {
  firebaseApp: FirebaseApp | null
  auth: Auth | null
  db: Firestore | null
  firebaseReady: boolean
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig().public

  const apiKey = String(config.firebaseApiKey || '').trim()
  const projectId = String(config.firebaseProjectId || '').trim()

  if (!apiKey || !projectId) {
    return {
      provide: {
        firebaseApp: null as FirebaseApp | null,
        auth: null as Auth | null,
        db: null as Firestore | null,
        firebaseReady: false
      }
    }
  }

  try {
    const existingApps = getApps()
    const firebaseApp: FirebaseApp = existingApps.length > 0
      ? existingApps[0]
      : initializeApp({
          apiKey,
          authDomain: String(config.firebaseAuthDomain || '').trim() || undefined,
          projectId,
          storageBucket: String(config.firebaseStorageBucket || '').trim() || undefined,
          messagingSenderId: String(config.firebaseMessagingSenderId || '').trim() || undefined,
          appId: String(config.firebaseAppId || '').trim() || undefined
        })

    const auth: Auth = getAuth(firebaseApp)
    const db: Firestore = getFirestore(firebaseApp)

    return {
      provide: {
        firebaseApp: firebaseApp as FirebaseApp | null,
        auth: auth as Auth | null,
        db: db as Firestore | null,
        firebaseReady: true
      }
    }
  } catch (err) {
    console.error('[Firebase Plugin] Başlatma hatası:', err)
    return {
      provide: {
        firebaseApp: null as FirebaseApp | null,
        auth: null as Auth | null,
        db: null as Firestore | null,
        firebaseReady: false
      }
    }
  }
})
