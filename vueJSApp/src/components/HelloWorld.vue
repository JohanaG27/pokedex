<script setup>
import { ref } from "vue";
import { db } from "@/firebase";
import { collection, addDoc } from "firebase/firestore";

const name = ref("");
const type = ref("");
const image = ref("");
const description = ref("");

async function addPokemon() {
  if (!name.value || !type.value) return alert("Faltan datos");

  await addDoc(collection(db, "pokemons"), {
    name: name.value,
    type: type.value,
    image: image.value,
    description: description.value,
  });

  alert("Pokémon guardado exitosamente en Firestore!");
  name.value = type.value = image.value = description.value = "";
}
</script>

<template>
  <div class="form-container">
    <h2>Agregar nuevo Pokémon</h2>
    <form @submit.prevent="addPokemon">
      <input v-model="name" placeholder="Nombre" required />
      <input v-model="type" placeholder="Tipo" required />
      <input v-model="image" placeholder="URL de imagen" />
      <textarea v-model="description" placeholder="Descripción"></textarea>
      <button type="submit">Guardar Pokémon</button>
    </form>
  </div>
</template>

<style scoped>
.form-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 400px;
  margin: 20px auto;
}
input,
textarea {
  width: 100%;
  padding: 8px;
  border-radius: 5px;
  border: 1px solid #ccc;
}
button {
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 10px;
  border-radius: 5px;
  cursor: pointer;
}
</style>
