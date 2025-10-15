<script setup>
import { ref, onMounted, watch } from "vue";
import { db } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";

const props = defineProps({ id: { type: Number, required: true } });
const emit = defineEmits(["close"]);

const loading = ref(true);
const error = ref("");
const data = ref(null);
const fromCache = ref(false);
const CACHE_KEY = "pokeCache_v1";

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}
function writeCache(id, obj) {
  const cache = readCache();
  cache[id] = { ts: Date.now(), data: obj };
  localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
}
function getCached(id) {
  const cache = readCache();
  return cache[id]?.data || null;
}

// ✅ Primero intenta cargar desde Firestore y si no existe, usa la API
async function load() {
  loading.value = true;
  error.value = "";
  fromCache.value = false;

  const cached = getCached(props.id);
  if (cached) {
    data.value = cached;
    fromCache.value = true;
  }

  try {
    // Intentar leer desde Firestore
    const refDoc = doc(db, "pokemons", props.id.toString());
    const docSnap = await getDoc(refDoc);

    if (docSnap.exists()) {
      data.value = docSnap.data();
      writeCache(props.id, docSnap.data());
    } else {
      // Si no existe en Firestore, usar la API de PokeAPI
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${props.id}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const parsed = {
        id: json.id,
        name: json.name,
        height: json.height,
        weight: json.weight,
        types: json.types.map(t => t.type.name),
        image: json.sprites.other["official-artwork"].front_default,
      };
      data.value = parsed;
      writeCache(props.id, parsed);
    }
  } catch (e) {
    if (!data.value) error.value = `Error al cargar Pokémon #${props.id}: ${e.message}`;
  } finally {
    loading.value = false;
  }
}

onMounted(load);
watch(() => props.id, load);

const typeColors = {
  normal: "#e5e7eb", fire: "#fee2e2", water: "#dbeafe", grass: "#dcfce7",
  electric: "#fef9c3", ice: "#e0f2fe", fighting: "#fee2e2", poison: "#f5d0fe",
  ground: "#fde68a", flying: "#e9d5ff", psychic: "#ffe4e6", bug: "#f0fdf4",
  rock: "#f5f5f4", ghost: "#ede9fe", dragon: "#e0e7ff", dark: "#e5e7eb",
  steel: "#f1f5f9", fairy: "#ffe4f3"
};
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <div class="panel">
      <button class="close" @click="emit('close')" aria-label="Cerrar">✕</button>

      <div v-if="loading && !data">Cargando…</div>
      <div v-else-if="error">{{ error }}</div>

      <div v-else>
        <header class="hdr">
          <img v-if="data.image" :src="data.image" :alt="data.name" />
          <div>
            <h2>#{{ data.id }} — {{ data.name }}</h2>
            <p class="muted">
              Altura: {{ data.height }} | Peso: {{ data.weight }}
              <span v-if="fromCache" class="cacheTag"> • (local)</span>
            </p>
            <div class="types">
              <span
                v-for="t in data.types"
                :key="t"
                class="chip"
                :style="{ background: typeColors[t] || '#eee' }"
              >
                {{ t }}
              </span>
            </div>
          </div>
        </header>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 2rem;
  z-index: 50;
}
.panel {
  background: #fff;
  color: #111;
  border-radius: 12px;
  padding: 1rem 1.2rem;
  width: min(780px, 95vw);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  position: relative;
}
.close {
  position: absolute;
  right: 0.6rem;
  top: 0.6rem;
  border: 0;
  background: transparent;
  font-size: 1.1rem;
  cursor: pointer;
}
.hdr {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 0.5rem;
}
.hdr img {
  width: 140px;
  height: 140px;
  object-fit: contain;
}
.types {
  display: flex;
  gap: 0.4rem;
  margin-top: 0.4rem;
  flex-wrap: wrap;
}
.chip {
  padding: 0.25rem 0.5rem;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.05);
}
.muted {
  opacity: 0.7;
}
</style>
