<template>
  <div class="d-flex justify-space-between align-center mb-4">
    <h2 class="mb-4">Reporte</h2>
    <v-spacer></v-spacer>
    <v-btn color="orange" @click="limpiarFiltros" class="mr-2">Limpiar Filtros</v-btn>
    <v-btn color="primary" @click="obtenerCasos">Filtrar</v-btn>
  </div>

  <!-- Filtros -->
  <v-row class="mb-4" dense>
    <v-col>
      <v-select v-model="filtros.mes" :items="fechas" label="Mes" :return-object="false" dense outlined />
    </v-col>
    <v-col v-for="(label, key) in filtroLabels" :key="key">
      <v-select v-model="filtros[key]" :items="filtroItems[key]" :label="label" dense outlined />
    </v-col>
    <v-col>
      <v-select v-model="filtros.ciudad" :items="filtroItems.ciudad" label="Ciudad" item-value="provincia_id"
        item-title="provincia" :return-object="false" dense outlined />
    </v-col>

  </v-row>

  <!-- Botones de Exportación -->
  <v-row justify="end" class="mb-4">
    <v-btn color="success" class="mr-2" @click="exportarExcel">
      <v-icon left>mdi-file-excel</v-icon>
      Exportar Excel
    </v-btn>
  </v-row>

  <!-- Tabla de Reporte -->
  <v-data-table :headers="headers" :items="casos" class="elevation-1">
    <template #item.fechaRescate="{ item }">
      {{ moment(item.fechaRescate).format('DD/MM/YYYY') }}
    </template>
    <template #no-data>
      No hay datos disponibles
    </template>
    <template #loading>
      Cargando...
    </template>
  </v-data-table>
</template>

<script setup>
import { ref, computed, onMounted, watch, reactive } from 'vue'
import axios from 'axios'
import moment from 'moment'

import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'

const filtros = ref({ mes: '', nombre: '', ciudad: '', sexo: '', year: '', nacionalidades: '' })
const casos = ref([])
const cargando = ref(false)
const filtroLabels = {
  // fecha: 'Mes',
  year: 'Año',
  nombre: 'Nombre',
  sexo: 'Sexo',
  nacionalidades: 'Nacionalidad',
  status: 'Estado'
}

const fechas = [
  { title: 'Enero', value: 1 },
  { title: 'Febrero', value: 2 },
  { title: 'Marzo', value: 3 },
  { title: 'Abril', value: 4 },
  { title: 'Mayo', value: 5 },
  { title: 'Junio', value: 6 },
  { title: 'Julio', value: 7 },
  { title: 'Agosto', value: 8 },
  { title: 'Septiembre', value: 9 },
  { title: 'Octubre', value: 10 },
  { title: 'Noviembre', value: 11 },
  { title: 'Diciembre', value: 12 }];

const filtroItems = ref({
  year: [],
  nombre: ['María', 'José', 'Ana'],
  ciudad: [],
  sexo: ['Femenino', 'Masculino'],
  mayor: ['', 'Si', 'No'],
  nacionalidades: [],
  status: ['Activo', 'Incompleto', 'Cerrado', 'Completo', 'Abierto'],
})

const headers = [
  { title: 'Fecha Rescate', value: 'fechaRescate' },
  { title: 'Caso', value: 'NombreCaso' },
  { title: 'Nombre', value: 'nombre' },
  { title: 'Apellido', value: 'apellido' },
  { title: 'Nacionalidad', value: 'nacionalidad' },
  { title: 'Sexo', value: 'sexo' },
  { title: 'Edad', value: 'edad' },
  { title: 'Estado', value: 'Estado' },
  { title: 'Reseña', value: 'resumen' },
]

const getProvincias = async () => {
  const { data } = await axios.get('http://localhost:3002/api/casos/ciudades');
  filtroItems.value.ciudad = data;
}

const limpiarFiltros = () => {
  filtros.value = { mes: '', nombre: '', ciudad: '', sexo: '', year: '', nacionalidades: '' }
  obtenerCasos()
}

const exportarExcel = async () => {
  // console.log('Exportar Excel')
  // const ws = XLSX.utils.json_to_sheet(casos.value)
  // const wb = XLSX.utils.book_new()
  // XLSX.utils.book_append_sheet(wb, ws, 'Reporte')
  // XLSX.writeFile(wb, 'reporte.xlsx')

  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Reporte')

  // Definir columnas a partir de las keys (puedes mapear headers bonitos aquí)
  const headers = Object.keys(casos.value?.[0] ?? {})
  ws.columns = headers.map(h => ({
    header: h,             // Cambia por un label si quieres: headerMap[h] || h
    key: h,
    width: Math.max(12, String(h).length + 2),
  }))

  // Agregar datos
  casos.value.forEach(row => ws.addRow(row))

  // Estilos del encabezado (fila 1)
  const headerRow = ws.getRow(1)
  headerRow.eachCell(cell => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      // Usa ARGB (prefijo FF para opaco). Ej: azul SIGEVIT
      fgColor: { argb: 'FF024059' },
    }
    cell.font = {
      bold: true,
      color: { argb: 'FFFFFFFF' }, // texto blanco
    }
    cell.alignment = { vertical: 'middle', horizontal: 'center' }
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    }
  })
  headerRow.height = 30

  // Autofiltro sobre el rango del header
  const lastCol = ws.columns.length
  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: lastCol },
  }

  // (Opcional) formato de fecha/num para columnas específicas
  // ws.getColumn('Fecha').numFmt = 'yyyy-mm-dd'
  // ws.getColumn('Monto').numFmt = '#,##0.00'

  const buffer = await wb.xlsx.writeBuffer()
  saveAs(new Blob([buffer]), 'reporte.xlsx')

}

const obtenerCasos = async () => {
  cargando.value = true
  try {
    const { data } = await axios.get('http://localhost:3002/api/casos/filtros', { params: filtros.value })
    casos.value = data;
  } finally {
    cargando.value = false
  }
  // obtener lista única de provincias
  const provincias = [...new Set(casos.value.map(c => c.provincia))];

  // inicializar contadores
  const hombres = [];
  const mujeres = [];

  provincias.forEach(prov => {
    const casosProv = casos.value.filter(c => c.provincia === prov);
    const countH = casosProv.filter(c => c.sexo === 'Masculino').length;
    const countM = casosProv.filter(c => c.sexo != 'Masculino').length;

    hombres.push(countH);
    mujeres.push(countM);
  });
}

const getNombres = async () => {
  const { data } = await axios.get('http://localhost:3002/api/casos/names')
  filtroItems.value.nombre = data.map(c => c.NombreCaso);
}

const getNacionalidades = async () => {
  const { data } = await axios.get('http://localhost:3002/api/casos/nacionalidades')
  filtroItems.value.nacionalidades = data.map(c => c.nacionalidad);
}

onMounted(() => {
  obtenerCasos()
  // llenar años en filtro
  getNombres();
  getNacionalidades();
  getProvincias();

  const anioActual = new Date().getFullYear();
  for (let anio = anioActual; anio >= 2000; anio--) {
    filtroItems.value.year.push(anio.toString());
  }
  console.log(filtroItems.value.anio);
}
)

</script>

<style scoped>
.content-wrapper {
  padding-top: 24px;
}

.filtro-input {
  max-width: 160px;
}
</style>