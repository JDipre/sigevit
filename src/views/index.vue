<template>
  <!-- Métricas clave -->
  <v-row class="mb-4" dense>
    <!-- <v-col cols="12" md="3" v-for="(valor, etiqueta) in metricas" :key="etiqueta">
        <v-card class="pa-4 text-center">
          <h3 class="text-h4 font-weight-bold" :class="etiqueta === 'Cierre Satisfactorio' ? 'amber--text' : ''">{{ valor }}</h3>
          <p>{{ etiqueta }}</p>
        </v-card>
      </v-col>
       -->

    <v-col cols="12" md="3">
      <v-card class="pa-4 text-center">
        <h3 class="text-h4 font-weight-bold">{{ cerrados }}</h3>
        <p> Casos Cerrados</p>
      </v-card>
    </v-col>

    <v-col cols="12" md="3">
      <v-card class="pa-4 text-center">
        <h3 class="text-h4 font-weight-bold">{{ satisfactorios }}</h3>
        <p> Cierre Satisfactorio</p>
      </v-card>
    </v-col>

    <v-col cols="12" md="3">
      <v-card class="pa-4 text-center">
        <h3 class="text-h4 font-weight-bold">{{ enprocesos }}</h3>
        <p> En Proceso</p>
      </v-card>
    </v-col>

    <v-col cols="12" md="3">
      <v-card class="pa-4 text-center">
        <h3 class="text-h4 font-weight-bold">{{ incompletos }}</h3>
        <p> Cierre Incompleto</p>
      </v-card>
    </v-col>

  </v-row>

  <!-- Gráficas -->
  <v-row dense>
    <v-col cols="12" md="6">
      <v-card class="mb-4" height="400">
        <v-card-title>Casos por Nacionalidad</v-card-title>
        <v-card-text>
          <div>
            <BarChart :chart-data="chartData" />
          </div>
        </v-card-text>
      </v-card>
    </v-col>
    <v-col cols="12" md="6">
      <v-card class="mb-4" height="400">
        <v-card-title>Distribución de Cierre</v-card-title>
        <v-card-text>
          <div>
            <PieChart :chart-data="pieData"></PieChart>
          </div>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup>
import { ref, computed, onMounted, watch, reactive } from 'vue'
import BarChart from '@/components/Reportes/BarChart.vue'
import PieChart from '@/components/Reportes/Piechart.vue'
import LineChart from '@/components/Reportes/LineChart.vue'
import axios from 'axios'

const filtros = ref({ fecha: '', nombre: '', ciudad: '', sexo: '', anio: '' })
const casos = ref([])
const cargando = ref(false)
const filtroLabels = {
  fecha: 'Fecha',
  nombre: 'Nombre',
  ciudad: 'Ciudad',
  sexo: 'Sexo',
  anio: 'Año'
}

const filtroItems = {
  fecha: ['Enero', 'Febrero', 'Marzo'],
  nombre: ['María', 'José', 'Ana'],
  ciudad: ['Santo Domingo', 'Santiago', 'Puerto Plata'],
  sexo: ['Femenino', 'Masculino'],
  anio: ['2024', '2025']
}

const datosFiltrados = ref([
  { nombre: 'María López', ciudad: 'Santo Domingo', sexo: 'Femenino', año: '2025', estado: 'Cerrado' },
  { nombre: 'Juan Pérez', ciudad: 'Santiago', sexo: 'Masculino', año: '2025', estado: 'Proceso' }
])

const headers = [
  { text: 'Nombre', value: 'nombre' },
  { text: 'Ciudad', value: 'ciudad' },
  { text: 'Sexo', value: 'sexo' },
  { text: 'Año', value: 'año' },
  { text: 'Estado', value: 'estado' }
]

const chartData = ref({
  labels: [

  ],
  datasets: [
    // {
    //   label: 'Casos por Provincia',
    //   backgroundColor: '#F2B705',
    //   data: [25, 15, 5]
    // }
  ]
})

const pieData = ref({
  labels: ['Satisfactorio', 'Incompleto', 'Proceso'],
  datasets: [
    {
      label: 'Distribución de Cierre',
      backgroundColor: ['#F2B705', '#8884d8', '#00BCD4'],
      data: [0, 0, 0]
    }
  ]
})

const lineData = ref({
  labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'],
  datasets: [
    {
      label: 'Casos Registrados',
      backgroundColor: 'transparent',
      borderColor: '#F2B705',
      data: [5, 10, 20, 20, 25, 35, 28],
      tension: 0.4,
      fill: false
    }
  ]
})

const filtrarDatos = () => {
  console.log('Filtrando...')
}

const exportarExcel = () => {
  console.log('Exportar Excel')
}

const imprimir = () => {
  window.print()
}


const cerrados = computed(() => {
  return casos.value.filter(c => c.Estado === 'Cerrado').length
})
const satisfactorios = computed(() => {
  return casos.value.filter(c => c.Estado === 'Completo').length
})
const enprocesos = computed(() => {
  return casos.value.filter(c => c.Estado === 'Activo').length
})
const incompletos = computed(() => {
  return casos.value.filter(c => c.Estado === 'Incompleto').length
})

const obtenerCasos = async () => {
  cargando.value = true
  try {
    const { data } = await axios.get('http://localhost:3002/api/casos')
    casos.value = data;
  } finally {
    cargando.value = false
  }
  // obtener lista única de provincias
  const provincias = [...new Set(casos.value.map(c => c.nacionalidad))];

  // inicializar contadores
  const hombres = [];
  const mujeres = [];

  provincias.forEach(prov => {
    const casosProv = casos.value.filter(c => c.nacionalidad === prov);
    const countH = casosProv.filter(c => c.sexo === 'Masculino').length;
    const countM = casosProv.filter(c => c.sexo != 'Masculino').length;

    hombres.push(countH);
    mujeres.push(countM);
  });

  chartData.value = {
    datasets: [
      {
        label: 'Hombres',
        backgroundColor: '#36A2EB',
        data: hombres
      },
      {
        label: 'Mujeres',
        backgroundColor: '#FF6384',
        data: mujeres
      }
    ],
    labels: provincias
  }


  pieData.value = {
    labels: ['Satisfactorio', 'Incompleto', 'Proceso'],
    datasets: [
      {
        label: 'Distribución de Cierre',
        backgroundColor: ['#F2B705', '#8884d8', '#00BCD4'],
        data: [satisfactorios.value, incompletos.value, enprocesos.value]
      }
    ]
  }
}

onMounted(obtenerCasos)

</script>

<style scoped>
.content-wrapper {
  padding-top: 24px;
}

.filtro-input {
  max-width: 160px;
}
</style>