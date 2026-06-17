<template>
  <v-row class="align-center" no-gutters>
    <v-col cols="12" md="6" class="d-flex align-center">
      <h2 class="text-h5 font-weight-bold mr-4">Notificaciones</h2>
      <!-- <v-chip-group v-model="filters.status" column mandatory>
          <v-chip value="all" size="small" variant="tonal">Todas</v-chip>
          <v-chip value="unread" size="small" variant="tonal" color="primary">No leídas</v-chip>
        </v-chip-group> -->
    </v-col>

    <v-col cols="12" md="6" class="d-flex justify-end align-center">
      <v-btn variant="text" icon :loading="loading" @click="reload">
        <v-icon>mdi-refresh</v-icon>
      </v-btn>
    </v-col>
  </v-row>

  <v-row>
    <!-- Lista (panel izquierdo) -->
    <v-col cols="12" md="4">
      <v-card elevation="1" class="d-flex flex-column" max-height="500" min-height="100">
        <v-list class="flex-grow-1" lines="two" nav>
          <template v-if="loading && items.length === 0">
            <v-skeleton-loader type="list-item-two-line" v-for="n in 8" :key="n" />
          </template>
          <template v-else>
            <v-list-item v-for="n in items" :key="n.id" :active="selected?.id === n.id" @click="select(n)"
              :class="{ 'py-3': true, 'bg-orange-lighten-4': !n.leido }" color="primary">
              <template #prepend>
                <v-avatar size="10" :color="!n.leido ? 'primary' : 'transparent'"></v-avatar>
              </template>

              <v-list-item-title :class="{ 'font-weight-black': !n.leido }">
                {{ n.tipo }}
              </v-list-item-title>
              <v-list-item-subtitle class="text-truncate-2">
                {{ n.mensaje }}
              </v-list-item-subtitle>

              <template #append>
                <div class="text-right">
                  <div class="text-caption">{{ formatDate(n.fecha) }}</div>
                </div>
              </template>
            </v-list-item>

            <div v-if="items.length === 0 && !loading" class="pa-6 text-center text-medium-emphasis">
              <v-icon size="32" class="mb-2">mdi-email-off-outline</v-icon><br />
              No hay notificaciones para mostrar.
            </div>
          </template>
        </v-list>

        <v-divider />
        <div class="d-flex align-center justify-space-between px-3 py-2">
          <div class="text-caption">
            {{ total }} total
          </div>
          <!-- <div>
              <v-btn size="small" icon :disabled="pagination.page===1 || loading" @click="goPrev">
                <v-icon>mdi-chevron-left</v-icon>
              </v-btn>
              <v-btn size="small" icon :disabled="pagination.page===totalPages || loading" @click="goNext">
                <v-icon>mdi-chevron-right</v-icon>
              </v-btn>
            </div> -->
        </div>
      </v-card>
    </v-col>

    <!-- Detalle (panel derecho) -->
    <v-col cols="12" md="8">
      <v-card v-if="selected" elevation="1">
        <v-card-title class="d-flex align-center justify-space-between">
          <div class="pr-4">
            <div class="text-subtitle-1 font-weight-bold">{{ selected.tipo }}</div>
            <div class="text-caption text-medium-emphasis mt-1">
              {{ formatFullDate(selected.fecha) }}
              <span v-if="selected.origen"> • {{ selected.origen }}</span>
            </div>
          </div>
        </v-card-title>

        <v-divider />

        <v-card-text class="py-4">
          <p class="mb-4" style="white-space: pre-wrap;">{{ selected.mensaje }}</p>
        </v-card-text>
      </v-card>

      <v-card v-else elevation="1" class="d-flex align-center justify-center" style="min-height: 280px;">
        <div class="text-center text-medium-emphasis">
          <v-icon size="36" class="mb-2">mdi-email-outline</v-icon>
          <div>Selecciona una notificación para ver el detalle</div>
        </div>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import axios from 'axios'
import { useUserStore } from '../stores/userStore.js';
const userStore = useUserStore();

type Notificacion = {
  estadoID?: number
  id: number
  mensaje: string
  tipo?: string
  fecha: string // ISO
  leido: boolean
}

const items = ref<Notificacion[]>([])
const selected = ref<Notificacion | null>(null)
const loading = ref(false)
const rowLoading = ref(false)
const total = ref(0)

onMounted(() => {
  reload()
})

function select(n: Notificacion) {
  selected.value = n
  // marca como leída al abrir (opcional). Comenta si no deseas auto-leer.
  if (!n.leido) toggleRead(n)
}

function formatDate(iso: string) {
  try {
    const dt = new Date(iso)
    return new Intl.DateTimeFormat('es-DO', { month: 'short', day: '2-digit' }).format(dt)
  } catch { return '' }
}

function formatFullDate(iso: string) {
  try {
    const dt = new Date(iso)
    return new Intl.DateTimeFormat('es-DO', {
      dateStyle: 'full',
      timeStyle: 'short'
    }).format(dt)
  } catch { return '' }
}

async function reload() {
  loading.value = true
  try {
    const params: Record<string, any> = {
      userId: userStore.user?.id,
      Tipo: userStore.user?.role,
    }
    // if (filters.status === 'unread') params.leido = false
    // if (filters.q?.trim()) params.q = filters.q.trim()

    const { data } = await axios.get('http://localhost:3002/api/notificaciones/user', { params })

    // Espera un payload: { data: Notificacion[], total: number }
    items.value = data ?? data.items ?? []
    total.value = items.value.length
    // Mantener la selección si existe
    if (selected.value) {
      const updated = items.value.find(n => n.id === selected.value?.id)
      selected.value = updated ?? null
    }
  } catch (e) {
    console.error('Error cargando notificaciones', e)
    items.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

async function toggleRead(n: Notificacion, forceRead?: boolean) {
  rowLoading.value = true
  try {
    if (!n.leido) {
      await axios.put(`http://localhost:3002/api/notificaciones/read/${n.estadoID ?? 0}`, { notificacionId: n.id, userId: userStore.user?.id, leida: true });
      n.leido = true
    }
  } catch (e) {
    console.error('No se pudo actualizar el estado de lectura', e)
  } finally {
    rowLoading.value = false
  }
}

</script>

<style scoped>
.text-truncate-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>