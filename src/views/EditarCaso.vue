<template>
  <v-card>
    <v-card-title class="bg-primary text-white">
      Editar Caso
    </v-card-title>
    <v-card-text>
      <v-form @submit.prevent="guardarCambios">
        <!-- {{ caso }} -->
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field :readonly="!esAdmin" v-model="caso.NombreCaso" label="Nombre del Caso" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="caso.institucion" label="Institución *" required />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="caso.nombre" label="Nombre *" required />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="caso.apellido" label="Apellido *" required />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="caso.fechaNacimiento" type="date" label="Fecha de Nacimiento" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="caso.seudonimo" label="Seudónimo" />
          </v-col>
          <v-col cols="12" md="6">
            <v-select v-model="caso.sexo" :items="['Femenino', 'Masculino']" label="Sexo" required />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="caso.nacionalidad" label="Nacionalidad" required />
          </v-col>
          <v-col cols="12" md="6">
            <v-select v-model="caso.provincia" :items="provincias" label="Provincia" item-value="provincia_id"
              item-title="provincia" :return-object="false" @update:modelValue="getMunicipios" />
          </v-col>
          <v-col cols="12" md="6">
            <v-select v-model="caso.municipio" :items="municipios" label="Municipio" item-value="municipio_id"
              item-title="municipio" :return-object="false" @update:modelValue="getSectores" />
          </v-col>
          <v-col cols="12" md="6">
            <v-select v-model="caso.sector" :items="sectores" label="Sector" item-value="sector_id" item-title="sector"
              :return-object="false" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="caso.fechaRescate" label="Fecha de Rescate" type="date" required />
          </v-col>
          <v-col cols="12" md="6">
            <v-select v-model="caso.Estado" :items="estados" label="Estado del caso" outlined :return-object="false"
              item-value="value" />
          </v-col>
          <v-col cols="12">
            <v-textarea v-model="caso.resumen" label="Breve reseña del caso" rows="1" />
          </v-col>
          <v-col cols="12">
            <v-textarea v-model="caso.Descripcion" label="Descripción" rows="2" />
          </v-col>
        </v-row>

        <v-row justify="end">
          <v-btn color="primary" type="submit" class="mr-2">
            <v-icon left>mdi-content-save</v-icon>
            Guardar cambios
          </v-btn>
          <v-btn text @click="volver">
            Cancelar
          </v-btn>
        </v-row>
      </v-form>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { useUserStore } from '../stores/userStore.js';

const route = useRoute()
const router = useRouter()
const userStore = useUserStore();
const id = route.params.id

const esAdmin = userStore.user?.role === 'Administrador'

const caso = ref({
  nombre: '',
  apellido: '',
  sexo: '',
  nacionalidad: '',
  tipo: '',
  estado: '',
  institucion: '',
  responsable: '',
  resumen: '',
  descripcion: '',
  fechaNacimiento: '',
  seudonimo: '',
  provincia: '',
  fechaRescate: '',
  NombreCaso: '',
  Estado: '',
  edad: 0,
})

const provincias = ref([])
const municipios = ref([])
const sectores = ref([])

const getProvincias = async () => {
  const { data } = await axios.get('http://localhost:3002/api/casos/ciudades');

  provincias.value = data;
}
const getMunicipios = async () => {
  caso.value.sector = null;
  caso.value.municipio = null;

  municipios.value = [];
  sectores.value = [];

  const { data } = await axios.get('http://localhost:3002/api/casos/municipios', {
    params: { provincia: caso.value.provincia }
  });

  municipios.value = data;
}

const getSectores = async () => {
  const { data } = await axios.get('http://localhost:3002/api/casos/sectores', {
    params: { municipio: caso.value.municipio }
  });

  sectores.value = data;
}

const estados = ref([
  {
    value: 'Incompleto', title: 'Cierre Incompleto'
  },
  {
    value: 'Activo', title: 'En Proceso'
  },
  {
    value: 'Completo', title: 'Satisfactorio'
  },
  {
    value: 'Cerrado', title: 'Cerrado'
  }
]);

onMounted(async () => {
  const response = await axios.get(`http://localhost:3002/api/casos/${id}`);
  response.data.fechaRescate = response.data.fechaRescate ? response.data.fechaRescate.split('T')[0] : '';
  response.data.fechaNacimiento = response.data.fechaNacimiento ? response.data.fechaNacimiento.split('T')[0] : '';
  caso.value = response.data;
  getProvincias()
})

const guardarCambios = async () => {
  caso.value.edad = edad.value;
  const response = await axios.put(`http://localhost:3002/api/casos/${id}`, { ...caso.value, userName: userStore.user?.name, userTipo: userStore.user?.role, userId: userStore.user?.id });

  console.log('Caso actualizado:', response.data);
  router.push(`/app/casos/${id}`)
}

const edad = computed(() => {
  if (!caso.value.fechaNacimiento) return 0;
  const nacimiento = new Date(caso.value.fechaNacimiento);
  const hoy = new Date();
  let age = hoy.getFullYear() - nacimiento.getFullYear();
  const m = hoy.getMonth() - nacimiento.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
    age--;
  }
  return age;
});

const volver = () => {
  router.back()
}
</script>

<style scoped>
.v-text-field,
.v-select {
  margin-bottom: 16px;
}
</style>