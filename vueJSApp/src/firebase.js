// Importa lo necesario desde Firebase
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Configuración de tu proyecto (tu clave real)
const firebaseConfig = {
  apiKey: "AIzaSyAG0bc5tq2lXbPYcNd3MRA49hoap4XCMgY",
  authDomain: "pokedexsergioromojohana.firebaseapp.com",
  projectId: "pokedexsergioromojohana",
  storageBucket: "pokedexsergioromojohana.firebasestorage.app",
  messagingSenderId: "12593166113",
  appId: "1:12593166113:web:8b7c4c40c1887452367060",
  measurementId: "G-X9724MRC3Q"
};

// Inicializa la app de Firebase
const app = initializeApp(firebaseConfig);

// Inicializa los servicios que usarás
const db = getFirestore(app);
const analytics = getAnalytics(app);

// 🔥 Exporta Firestore para usarlo en tus componentes
export { db };
