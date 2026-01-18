import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth'; // Para Autenticação (Login)
import { getFirestore } from 'firebase/firestore'; // Para o Banco de Dados

// Suas chaves de acesso
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_API_KEY,
  authDomain: "deu-pet.firebaseapp.com",
  projectId: "deu-pet",
  storageBucket: "deu-pet.firebasestorage.app",
  messagingSenderId: "1021441806434",
  appId: "1:1021441806434:web:02f7c4e32bcdd11b4c013b",
  measurementId: "G-QDYSB875PW"
};

// 1. Inicializa a conexão
const app = initializeApp(firebaseConfig);

// 2. Exporta as ferramentas para usarmos nas telas
export const auth = getAuth(app);
export const db = getFirestore(app);