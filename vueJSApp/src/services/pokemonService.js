import { db } from "@/firebase";
import { collection, getDocs, addDoc, doc, getDoc } from "firebase/firestore";

const pokemonsRef = collection(db, "pokemons");

// Obtener todos los Pokémon
export async function getPokemons() {
  const snapshot = await getDocs(pokemonsRef);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

// Obtener un Pokémon por ID
export async function getPokemonById(id) {
  const ref = doc(db, "pokemons", id);
  const snapshot = await getDoc(ref);
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

// Agregar un nuevo Pokémon
export async function addPokemon(pokemon) {
  await addDoc(pokemonsRef, pokemon);
}
