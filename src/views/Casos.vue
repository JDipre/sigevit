<template>
  <div class="d-flex mb-5">
    <v-spacer></v-spacer>

    <v-responsive class="mx-auto" max-width="450">
      <v-text-field v-model="filtro" clearable hide-details placeholder="Buscar caso..."
        append-inner-icon="mdi-magnify">
        <template #append>
          <v-btn color="primary" @click="newCaso = true">
            <v-icon left>mdi-plus</v-icon>
            Nuevo caso
          </v-btn>
        </template>
      </v-text-field>
    </v-responsive>


    <!-- <v-btn color="primary" @click="newCaso = true">
      <v-icon left>mdi-plus</v-icon>
      Nuevo caso
    </v-btn> -->
  </div>

  <v-card flat class="table-card elevation-1">
    <v-data-table :search="filtro" :headers="headers" :items="casos" :loading="cargando"
      loading-text="Cargando casos..." dense no-data-text="No se han registrado casos">
      <template #item.acciones="{ item }">
        <v-btn density="comfortable" variant="flat" class="mr-1" icon small color="primary" @click="verCaso(item)">
          <v-icon>mdi-eye</v-icon>
        </v-btn>
        <!-- <v-btn density="comfortable" variant="flat"  class="mr-1" icon small color="warning" @click="editarCaso(item)">
          <v-icon  >mdi-pencil</v-icon>
        </v-btn> -->
        <v-btn v-if="esAdmin" density="comfortable" variant="flat" class="mr-1" icon small color="error"
          @click="eliminarCaso(item)">
          <v-icon>mdi-delete</v-icon>
        </v-btn>
      </template>
    </v-data-table>
  </v-card>

  <v-dialog v-model="newCaso" max-width="600px">
    <v-card>
      <v-card-title class="bg-primary text-white">
        <v-icon left>mdi-plus</v-icon>
        Nuevo Caso
      </v-card-title>
      <v-card-text style="height: 550px; overflow-y: auto;">
        <v-form @submit.prevent="guardarCaso">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field v-model="nuevoCaso.nombreCaso" label="Nombre del Caso" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="nuevoCaso.institucion" label="Institución *" required />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="nuevoCaso.nombre" label="Nombre *" required />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="nuevoCaso.apellido" label="Apellido *" required />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="nuevoCaso.fechaNacimiento" type="date" label="Fecha de Nacimiento" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="nuevoCaso.seudonimo" label="Seudónimo" />
            </v-col>
            <v-col cols="12" md="6">
              <v-select v-model="nuevoCaso.sexo" :items="['Femenino', 'Masculino']" label="Sexo" required />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="nuevoCaso.nacionalidad" label="Nacionalidad" required />
            </v-col>
            <v-col cols="12" md="6">
              <!-- <v-text-field v-model="nuevoCaso.provincia" label="Provincia" required /> -->
              <v-select v-model="nuevoCaso.provincia" :items="provincias" label="Provincia" item-value="provincia_id"
                item-title="provincia" :return-object="false" @update:modelValue="getMunicipios" />
            </v-col>
            <v-col cols="12" md="6">
              <!-- <v-text-field v-model="nuevoCaso.provincia" label="Municipio" required /> -->
              <v-select v-model="nuevoCaso.municipio" :items="municipios" label="Municipio" item-value="municipio_id"
                item-title="municipio" :return-object="false" @update:modelValue="getSectores" />
            </v-col>
            <v-col cols="12" md="6">
              <!-- <v-text-field v-model="nuevoCaso.provincia" label="Sector" required /> -->
              <v-select v-model="nuevoCaso.sector" :items="sectores" label="Sector" item-value="sector_id"
                item-title="sector" :return-object="false" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="nuevoCaso.fechaRescate" label="Fecha de Rescate" type="date" required />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="nuevoCaso.resumen" label="Breve reseña del caso" rows="1" />
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="nuevoCaso.descripcion" label="Descripción" rows="2" />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" @click="guardarCaso" :loading="cargando" :disabled="cargando" variant="flat">
          Guardar Caso
        </v-btn>
        <v-btn text color="red" @click="newCaso = false">Cancelar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  <v-snackbar v-model="snackbar.visible" :text="snackbar.message" :color="snackbar.color">

  </v-snackbar>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore.js';

const router = useRouter()
const casos = ref([])
const cargando = ref(false)
const filtro = ref('')
const pagina = ref(1)
const itemsPorPagina = ref(10)
const userStore = useUserStore();
const esAdmin = userStore.user?.role === 'Administrador'
const newCaso = ref(false);
const nuevoCaso = ref({
  nombre: '',
  apellido: '',
  seudonimo: '',
  sexo: '',
  nacionalidad: '',
  provincia: '',
  fechaRescate: '',
  resumen: '',
  institucion: '',
  nombreCaso: '',
  fechaNacimiento: '',
  descripcion: '',
  edad: 0,
  responsable: userStore.user ? `${userStore.user?.name}` : ''
})

const provincias = ref([])
const municipios = ref([])
const sectores = ref([])

const guardarCaso = async () => {
  cargando.value = true
  try {
    nuevoCaso.value.edad = edad.value; // Calcular edad antes de enviar
    await axios.post('http://localhost:3002/api/casos', { ...nuevoCaso.value, userName: userStore.user?.name, userTipo: userStore.user?.role, userId: userStore.user?.id });
    mostrarSnackbar('✅ Caso guardado correctamente.')
    resetFormulario()
    // Redirigir luego de 2 segundos
    obtenerCasos();
    newCaso.value = false;
  } catch (error) {
    console.error(error)
    mostrarSnackbar(error.response.data, 'error')
  } finally {
    cargando.value = false;
  }
}

const getProvincias = async () => {
  const { data } = await axios.get('http://localhost:3002/api/casos/ciudades');

  provincias.value = data;
}
const getMunicipios = async () => {
  nuevoCaso.value.sector = null;
  nuevoCaso.value.municipio = null;

  municipios.value = [];
  sectores.value = [];

  const { data } = await axios.get('http://localhost:3002/api/casos/municipios', {
    params: { provincia: nuevoCaso.value.provincia }
  });

  municipios.value = data;
}

const getSectores = async () => {
  const { data } = await axios.get('http://localhost:3002/api/casos/sectores', {
    params: { municipio: nuevoCaso.value.municipio }
  });

  sectores.value = data;
}

const snackbar = ref({
  visible: false,
  message: '',
  color: 'success'
})

const resetFormulario = () => {
  nuevoCaso.value = {
    nombre: '',
    apellido: '',
    seudonimo: '',
    sexo: '',
    nacionalidad: '',
    provincia: '',
    fechaRescate: '',
    resumen: '',
    institucion: '',
    nombreCaso: '',
    fechaNacimiento: '',
    descripcion: '',
    provincia: '',
    municipio: '',
    sector: '',
  }
}

const edad = computed(() => {
  if (!nuevoCaso.value.fechaNacimiento) return 0;
  const birthDate = new Date(nuevoCaso.value.fechaNacimiento);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

const mostrarSnackbar = (mensaje, color = 'success') => {
  snackbar.value.message = mensaje
  snackbar.value.color = color
  snackbar.value.visible = true
}


const obtenerCasos = async () => {
  cargando.value = true
  try {
    const { data } = await axios.get('http://localhost:3002/api/casos')
    casos.value = data;
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  getProvincias();
  obtenerCasos();
})

// Headers sin columna de selección
const headers = [
  { title: 'Nº Caso', key: 'CasoID', },
  { title: 'Nombre Caso', key: 'NombreCaso', },
  { title: 'Nombre', key: 'nombre', },
  { title: 'Apellido', key: 'apellido', },
  { title: 'Sexo', key: 'sexo', },
  { title: 'Edad', key: 'edad', },
  { title: 'Nacionalidad', key: 'nacionalidad', },
  { title: 'Acciones', key: 'acciones', sortable: false, align: 'center' }
]

const verCaso = item => router.push(`/app/casos/${item.CasoID}`)
const eliminarCaso = async item => {
  if (!confirm(`¿Eliminar caso #${item.CasoID}?`)) return
  await axios.delete(`http://localhost:3002/api/casos/${item.CasoID}`)
  obtenerCasos()
}

// Si cambian itemsPorPagina o filtro, reajustar página
watch([itemsPorPagina, filtro], () => (pagina.value = 1))
</script>

<style scoped>
/* Ajuste del ancho máximo para no salirse del viewport */
/* .casos-table {
  max-width: calc(100vw - 272px - 32px);
} */

/* Ocultar checkboxes y cualquier control de selección por defecto */
/* :deep(.v-simple-checkbox),
:deep(.v-data-table__checkbox) {
  display: none !important;
} */
</style>