<script setup>
// estado y computadas de Vue
import { ref, computed, onMounted } from 'vue'

// componentes de la app
import PokemonCard from './components/PokemonCard.vue'
import PokemonDetails from './components/PokemonDetails.vue'

// texto de busqueda
const search = ref('')

// ids guardados por el usuario en localStorage
const myIds = ref(new Set())

// pestaña activa: all muestra todos, mine muestra los guardados
const currentTab = ref('all')

// limites para Kanto y paginacion local
const KANTO_LIMIT = 151
const PAGE_SIZE = 30

// arreglo con los 151 mapeados a tarjetas simples
const allKanto = ref([])

// numero de paginas locales visibles (30 por pagina)
const page = ref(0)

// bandera de carga para botones
const loading = ref(false)

// id del pokemon abierto en el modal de detalle
const selectedId = ref(null)

// abre modal
function openDetails(id){ selectedId.value = id }

// cierra modal
function closeDetails(){ selectedId.value = null }

// al montar, recuperar coleccion guardada y cargar Kanto
onMounted(() => {
  const saved = localStorage.getItem('myPokemonIds')
  if (saved) myIds.value = new Set(JSON.parse(saved))
  refreshKanto()
})

// guarda coleccion en localStorage
function saveMine() {
  localStorage.setItem('myPokemonIds', JSON.stringify([...myIds.value]))
}

// trae lista de Kanto y crea tarjetas basicas
async function refreshKanto() {
  loading.value = true
  try {
    const res = await fetch('https://pokeapi.co/api/v2/pokedex/1')
    const data = await res.json()
    allKanto.value = data.pokemon_entries
      .map(e => {
        const id = e.entry_number
        return {
          id,
          name: e.pokemon_species.name,
          image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
          link: `https://pokeapi.co/api/v2/pokemon/${id}/`
        }
      })
      .slice(0, KANTO_LIMIT)
    page.value = 1
  } finally {
    loading.value = false
  }
}

// aumenta una pagina local si aun hay mas
function loadMore() {
  if (canLoadMore.value) page.value++
}

// agrega o quita de Mis Pokemones, luego guarda
function toggleMine(p) {
  if (myIds.value.has(p.id)) myIds.value.delete(p.id)
  else myIds.value.add(p.id)
  myIds.value = new Set(myIds.value)
  saveMine()
}

// funcion comun para aplicar filtro de busqueda
function filterByQuery(arr) {
  const q = search.value.trim().toLowerCase()
  if (!q) return arr
  return arr.filter(p => p.name.includes(q) || String(p.id) === q)
}

// lista visible en la pestaña Pokemones con paginacion
const visibleAll = computed(() => {
  const shown = allKanto.value.slice(0, page.value * PAGE_SIZE)
  return filterByQuery(shown)
})

// lista visible en la pestaña Mis Pokemones sin paginar
const visibleMine = computed(() => {
  const mine = allKanto.value.filter(p => myIds.value.has(p.id))
  return filterByQuery(mine)
})

// habilitacion del boton Cargar mas solo para Pokemones
const canLoadMore = computed(() =>
  (page.value * PAGE_SIZE) < Math.min(KANTO_LIMIT, allKanto.value.length)
)
</script>

<template>
  <main class="container">
    <h1>Pokedex — Kanto (1–151)</h1>

    <!-- bloque de busqueda y acciones -->
    <div class="controls">
      <input v-model="search" placeholder="Buscar por nombre o id…" aria-label="Buscar" />
      <div class="btnrow">
        <button :disabled="loading" @click="refreshKanto">
          {{ loading ? 'Cargando…' : 'Actualizar' }}
        </button>
        <button v-if="currentTab==='all'" :disabled="loading || !canLoadMore" @click="loadMore">
          {{ canLoadMore ? 'Cargar mas' : 'No hay mas' }}
        </button>
      </div>
    </div>

    <!-- selector de pestañas -->
    <div class="tabs">
      <button :class="{active: currentTab==='all'}"  @click="currentTab='all'">Pokemones</button>
      <button :class="{active: currentTab==='mine'}" @click="currentTab='mine'">
        Mis Pokemones ({{ [...myIds].length }})
      </button>
    </div>

    <!-- contenido de la pestaña Pokemones -->
    <div v-if="currentTab==='all'">
      <div class="grid">
        <PokemonCard
          v-for="p in visibleAll"
          :key="p.id"
          :pokemon="p"
          :is-mine="myIds.has(p.id)"
          @toggle-mine="toggleMine"
          @show-details="openDetails"
        />
      </div>
      <p v-if="!visibleAll.length" class="muted">No hay resultados.</p>
    </div>

    <!-- contenido de la pestaña Mis Pokemones -->
    <div v-else>
      <div class="grid">
        <PokemonCard
          v-for="p in visibleMine"
          :key="p.id"
          :pokemon="p"
          :is-mine="true"
          @toggle-mine="toggleMine"
          @show-details="openDetails"
        />
      </div>
      <p v-if="!visibleMine.length" class="muted">No tienes pokemones aun.</p>
    </div>

    <!-- modal de detalle -->
    <PokemonDetails v-if="selectedId" :id="selectedId" @close="closeDetails" />
  </main>
</template>

<style>
/* estilos base claros */
:root { color-scheme: light; }
body { background:#fafafa; color:#111; margin:0; font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; }

/* layout contenedor */
.container { padding: 1.5rem; max-width: 900px; margin: 0 auto; }

/* cuadro de busqueda y botones */
.controls { display:grid; gap:.75rem; grid-template-columns:1fr; align-items:center; }
.btnrow { display:flex; gap:.5rem; flex-wrap:wrap; }

input {
  background:#fff; color:#111;
  border:1px solid #d1d5db; border-radius:.5rem; padding:.55rem .7rem;
  outline: none;
}
button{
  padding:.45rem .75rem;
  border:1px solid #d1d5db;
  background:#f3f4f6;
  color:#111;
  border-radius:.5rem;
  cursor:pointer;
}
button:hover{ filter:brightness(1.05); }
button.active { background:#e5e7eb; }

/* grillas y textos */
.tabs { display:flex; gap:.5rem; margin-top:1rem; }
.grid { display:grid; gap:.8rem; margin-top:.8rem; }
.muted { opacity:.7; margin-top:.5rem; }
</style>
