<template>
  <v-btn variant="flat" class="mb-5" color="primary" @click="volver">
    <v-icon start>mdi-arrow-left</v-icon>
    Volver
  </v-btn>

  <v-card class="mb-4">
    <v-card-title class="bg-primary text-white d-flex pr-2">
      Resumen del Caso - Caso #{{ id }}
      <v-spacer></v-spacer>
      <v-btn color="warning" @click="editarCaso">
        <v-icon start>mdi-pencil</v-icon>
        Editar caso
      </v-btn>
    </v-card-title>
    <v-card-text class="pa-5">
      <v-row>
        <v-col cols="12" md="6">
          <v-row>
            <v-col cols="12">
              <v-sheet border="md" class="pa-2">
                <strong>Nombre completo:</strong> {{ caso.nombre }} {{ caso.apellido }}
              </v-sheet>
            </v-col>
            <v-col cols="12" md="6">
              <v-sheet border="md" class="pa-2">
                <strong>Edad:</strong> {{ caso.edad }}
              </v-sheet>
            </v-col>
            <v-col cols="12" md="6">
              <v-sheet border="md" class="pa-2">
                <strong>Sexo:</strong> {{ caso.sexo }}
              </v-sheet>
            </v-col>
            <v-col cols="12">
              <v-sheet border="md" class="pa-2">
                <strong>Nacionalidad:</strong> {{ caso.nacionalidad }}
              </v-sheet>
            </v-col>
          </v-row>
        </v-col>

        <v-col cols="12" md="6">
          <v-row>
            <v-col cols="12">
              <v-sheet border="md" class="pa-2">
                <strong>Estado:</strong> {{ caso.Estado }}<br />
              </v-sheet>
            </v-col>
            <v-col cols="12">
              <v-sheet border="md" class="pa-2">
                <strong>Institución Responsable:</strong> {{ caso.institucion }}<br />
              </v-sheet>
            </v-col>
            <v-col cols="12">
              <v-sheet border="md" class="pa-2">
                <strong>Responsable asignado:</strong> {{ caso.responsable }}
              </v-sheet>
            </v-col>
          </v-row>
        </v-col>
        <v-row>
          <v-col cols="12">
            <v-col cols="6">
              <v-sheet border="md" class="pa-2">
                <strong>Reseña del caso:</strong>
                {{ caso.resumen }}
              </v-sheet>
            </v-col>

            <v-col cols="12">
              <v-sheet border="md" class="pa-2">
                <strong>Descripción del caso:</strong>
                {{ caso.Descripcion }}
              </v-sheet>
            </v-col>
          </v-col>
        </v-row>

      </v-row>
    </v-card-text>
  </v-card>

  <!-- Historial de seguimientosList -->
  <div class=" text-secondary text-h5 d-flex mb-1 mt-5">
    Historial de Seguimientos
    <v-spacer></v-spacer>
    <v-btn color="success" class="ml-2" @click="dialog = true">
      <v-icon left>mdi-plus</v-icon>
      Agregar seguimiento
    </v-btn>
  </div>
  <v-card>
    <v-data-table :headers="headers" :items="seguimientosList" class="elevation-1">
      <template v-slot:item.FechaSeguimiento="{ item }">
        {{ moment(item.FechaSeguimiento).format('DD/MM/YYYY') }}
      </template>
      <template v-slot:item.acciones="{ item, index }">
        <v-btn size="small" variant="flat" icon="mdi-eye" class="mr-1" color="primary"
          @click="verSeguimiento(index)"></v-btn>
        <v-btn size="small" variant="flat" icon="mdi-pencil" class="mr-1" color="warning"
          @click="editarSeguimiento(index)"></v-btn>
        <v-btn size="small" variant="flat" icon="mdi-delete" class="mr-1" color="error" v-if="esAdmin"
          @click="confirmarEliminar(index)"></v-btn>
      </template>
    </v-data-table>
  </v-card>

  <!-- Modal Agregar/Editar Seguimiento -->
  <v-dialog v-model="dialog" max-width="700px">
    <v-card>
      <v-card-title class="bg-primary text-white">
        <v-icon left>mdi-plus</v-icon>
        {{ editando ? 'Editar Seguimiento' : 'Nuevo Seguimiento' }}
      </v-card-title>
      <v-card-text>
        <!-- {{ actual }} -->
        <v-form>
          <v-row>
            <!-- <v-col cols="12" md="6">
                <v-text-field label="Fecha" v-model="actual.fecha" type="date" outlined />
              </v-col> -->
            <v-col cols="12" md="6">
              <v-select v-model="actual.TipoServicio"
                :items="['Legal', 'Médico', 'Psicológico', 'Empoderamiento económico', 'Educación', 'Otro']"
                label="Tipo de Servicio" outlined />
            </v-col>
            <v-col cols="12">
              <v-textarea label="Notas del seguimiento" v-model="actual.Notas" outlined rows="3" />
            </v-col>
            <v-col cols="12" v-if="!editando">
              <!-- <v-file-input label="Anexos" v-model="actual.anexo" @change="onChangeFile" show-size prepend-icon="mdi-paperclip" outlined /> -->

              <v-file-input label="Anexo" v-model="actual.anexo" show-size prepend-icon="mdi-paperclip" outlined
                @change="onChangeFile" />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn text @click="dialog = false">Cancelar</v-btn>
        <v-btn color="primary" @click="guardarSeguimiento">
          <v-icon left>mdi-content-save</v-icon>
          Guardar seguimiento
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Modal Ver Detalles Seguimiento -->
  <v-dialog v-model="dialogDetalle" max-width="600">
    <v-card>
      <v-card-title class="bg-info text-white">
        <v-icon left>mdi-information-outline</v-icon>
        Detalles del Seguimiento
      </v-card-title>
      <v-card-text>
        <p><strong>Fecha:</strong> {{ moment(actual.FechaSeguimiento).format('DD/MM/YYYY') }}</p>
        <p><strong>Tipo de Servicio:</strong> {{ actual.TipoServicio }}</p>
        <p><strong>Usuario:</strong> {{ actual.userName }}</p>
        <p><strong>Notas:</strong> {{ actual.Notas }}</p>
        <p><strong>Anexo:</strong> <a target="_blank" :href="`/src/assets/Seguimientos/${actual.NombreUnico}`">{{
          actual.Anexos }}</a>
        </p>
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn text @click="dialogDetalle = false">Cerrar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- Modal Confirmar Eliminación -->
  <v-dialog v-model="dialogConfirmarEliminar" max-width="400">
    <v-card>
      <v-card-title class="text-h6">Confirmar Eliminación</v-card-title>
      <v-card-text>¿Estás seguro de que deseas eliminar este seguimiento?</v-card-text>
      <v-card-actions class="justify-end">
        <v-btn text @click="dialogConfirmarEliminar = false">Cancelar</v-btn>
        <v-btn color="error" @click="eliminarSeguimientoConfirmado">Eliminar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import moment from 'moment'
import { useUserStore } from '../stores/userStore.js';

const router = useRouter()
const route = useRoute()
const id = route.params.id

const dialog = ref(false)
dialog.value = false
const dialogDetalle = ref(false)
const dialogConfirmarEliminar = ref(false)
const editando = ref(false)
const indexAEliminar = ref(null)
const userStore = useUserStore();
const esAdmin = userStore.user?.role === 'Administrador'

const actual = ref({
  // FechaSeguimiento: new Date(),
  // TipoServicio: '',
  // userName: userStore.user?.Name,
  // UsuarioID: userStore.user?.id, // ID ficticio, en un caso real debería ser el ID del usuario logueado
  // Notas: '',
  // Anexos: ""
})

const caso = ref({})
const seguimientosList = ref([])

const headers = [
  { title: 'Fecha', value: 'FechaSeguimiento' },
  { title: 'Servicio', value: 'TipoServicio' },
  { title: 'Usuario', value: 'userName' },
  { title: 'Descripción', value: 'Notas' },
  // { title: 'Anexos', value: 'Anexos' },
  { title: 'Acciones', value: 'acciones', sortable: false }
]

const volver = () => {
  router.push({ name: 'Casos' })
}

const editarCaso = () => {
  router.push(`/app/editar-caso/${id}`)
}

const guardarSeguimiento = async () => {
  if (editando.value) {
    await axios.put(`http://localhost:3002/api/seguimientos/${actual.value.SeguimientoID}`, {
      FechaSeguimiento: moment(actual.value.fecha, "YYYY-MM-DD").toDate(),
      TipoServicio: actual.value.TipoServicio,
      Notas: actual.value.Notas,
      CasoID: id,
      userTipo: userStore.user?.role,
      userId: userStore.user?.id
    });
  } else {
    // 3. Llamar API
    try {
      if (actual.value.base64) {
        const { data } = await axios.post("http://localhost:5240/files", {
          fileName: actual.value.Anexos,
          base64: actual.value.base64,          // aquí ya va el base64 real
          subfolder: "Seguimientos"
        });

        // 4. Guardar la respuesta (por ejemplo el nombre único)
        actual.value.NombreUnico = data.savedFile;
      }
    } catch (err) {
      console.error("Error subiendo archivo:", err);
    }

    await axios.post(`http://localhost:3002/api/seguimientos`, {
      FechaSeguimiento: moment(actual.value.fecha, "YYYY-MM-DD").toDate(),
      TipoServicio: actual.value.TipoServicio,
      UsuarioID: userStore.user?.id,
      Notas: actual.value.Notas,
      Anexos: actual.value.Anexos,
      NombreUnico: actual.value.NombreUnico,
      CasoID: id,
      userTipo: userStore.user?.role,
    });
  }
  loadSeguimientos();
  dialog.value = false
  editando.value = false
  actual.value = {}
}

const verSeguimiento = (index) => {
  actual.value = seguimientosList.value[index];
  dialogDetalle.value = true
}

const editarSeguimiento = (index) => {
  Object.assign(actual.value, seguimientosList.value[index])
  actual.value.fecha = moment(actual.value.FechaSeguimiento).format('YYYY-MM-DD')
  editando.value = true
  dialog.value = true
}

const confirmarEliminar = (index) => {
  indexAEliminar.value = index
  dialogConfirmarEliminar.value = true
}

const eliminarSeguimientoConfirmado = async () => {
  if (indexAEliminar.value !== null) {
    await axios.delete(`http://localhost:3002/api/seguimientos/${seguimientosList.value[indexAEliminar.value].SeguimientoID}`);
  }
  indexAEliminar.value = null;
  dialogConfirmarEliminar.value = false
  loadSeguimientos();
}

watch(dialog, (newVal) => {
  if (!newVal) {
    actual.value = { Anexos: "" }
    editando.value = false
  }
})

const onChangeFile = async (event) => {
  const file = event.target.files[0];

  if (!file) {
    actual.value.Anexos = "";
    return;
  }

  // 1. Convertir a base64
  const toBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file); // devuelve data:*;base64,AAAA
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const base64 = await toBase64(file);

  // 2. Guardar nombre original
  actual.value.Anexos = file.name;
  actual.value.base64 = base64;
};


const loadSeguimientos = async () => {
  const rSeguimientos = await axios.get(`http://localhost:3002/api/seguimientos/${id}`);
  seguimientosList.value = rSeguimientos.data;
  actual.value = {}
}

onMounted(async () => {
  const response = await axios.get(`http://localhost:3002/api/casos/${id}`);
  caso.value = response.data;// await axios.get(`http://localhost:3002/api/casos/${id}`);
  loadSeguimientos();
})


</script>

<style scoped>
.v-data-table {
  font-size: 14px;
}
</style>