<script setup>
import { db } from "@/firebase";
import { collection, addDoc, deleteDoc, doc, getDocs, query, where } from "firebase/firestore";

// Props originales
const props = defineProps({
  pokemon: { type: Object, required: true }, // { id, name, image, link }
  isMine: { type: Boolean, default: false }  // indica si ya está en mi colección
});

// Eventos al padre (para que actualice UI si lo usas)
const emit = defineEmits(["toggle-mine", "show-details"]);

// Función para agregar o eliminar en Firestore
async function toggleMine(pokemon) {
  try {
    if (props.isMine) {
      // Quitar coleccion
      const q = query(collection(db, "pokemons"), where("id", "==", pokemon.id));
      const snapshot = await getDocs(q);
      snapshot.forEach(async (d) => {
        await deleteDoc(doc(db, "pokemons", d.id));
      });
      console.log(`🗑️ Pokémon ${pokemon.name} eliminado de Firestore`);
    } else {
      // Meter coleccion
      await addDoc(collection(db, "pokemons"), {
        id: pokemon.id,
        name: pokemon.name,
        image: pokemon.image,
        link: pokemon.link || "",
      });
      console.log(`✅ Pokémon ${pokemon.name} agregado a Firestore`);
    }

    // Notifica al componente padre para actualizar la lista o estado
    emit("toggle-mine", pokemon);

  } catch (error) {
    console.error("❌ Error al actualizar Firestore:", error);
  }
}
</script>

<template>
  <div class="card">
    <h3 class="title">#{{ pokemon.id }} — {{ pokemon.name }}</h3>

    <!-- imagen oficial -->
    <img
      class="art"
      :src="pokemon.image"
      :alt="pokemon.name"
      width="120"
      height="120"
      loading="lazy"
    />

    <!-- acciones -->
    <div class="actions">
      <button @click="emit('show-details', pokemon.id)">Detalles</button>
      <button @click="toggleMine(pokemon)">
        {{ isMine ? "Quitar" : "Agregar" }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.card {
  border: 1px solid #e5e7eb;
  padding: 1rem;
  border-radius: .75rem;
  background: #ffffff;
  color: #111;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .04);
}
.title { margin: .1rem 0 .6rem 0; text-transform: capitalize; }
.art {
  display: block;
  background: #f8fafc;
  border-radius: .5rem;
  padding: .25rem;
  object-fit: contain;
}
.actions {
  margin-top: .6rem;
  display: flex;
  flex-wrap: wrap;
  gap: .5rem;
  align-items: center;
}
.actions button {
  padding: .45rem .75rem;
  border: 1px solid #d1d5db;
  background: #f3f4f6;
  color: #111;
  border-radius: .5rem;
  cursor: pointer;
}
.actions button:hover { filter: brightness(1.05); }
</style>
