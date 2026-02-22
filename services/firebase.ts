// Configuración e inicialización de Firebase Realtime Database
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getDatabase, Database } from 'firebase/database';

// Credenciales del proyecto Firebase del invernadero
const firebaseConfig = {
  apiKey: 'AIzaSyAtXGVllwTTOOoF-gfrgQJnjWBgcXJlgAI',
  authDomain: 'appinvernadero-4f601.firebaseapp.com',
  databaseURL: 'https://appinvernadero-4f601-default-rtdb.firebaseio.com',
  projectId: 'appinvernadero-4f601',
  storageBucket: 'appinvernadero-4f601.firebasestorage.app',
  messagingSenderId: '4902839485',
  appId: '1:4902839485:web:8e352311af99ad138a43d4',
};

// Inicializar Firebase solo una vez (evita errores en hot reload de Expo)
let app: FirebaseApp;
let database: Database;

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

database = getDatabase(app);

export { database };
export default app;
