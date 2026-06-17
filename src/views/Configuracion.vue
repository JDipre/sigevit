<template>
  <h2 class="mb-4"> Configuración </h2>

  <!-- Administración de Usuarios -->
  <v-card class="mb-6">
    <v-card-title class="font-weight-bold">
      <div class="d-flex justify-space-between">
        <h4 class="mb-4">Administración de Usuarios </h4>
        <v-spacer></v-spacer>
        <v-btn color="success" @click="dialog = true">
          <v-icon start>mdi-account-plus</v-icon>Nuevo Usuario
        </v-btn>
      </div>
    </v-card-title>
    <v-card-text>
      <v-row dense>
        <v-col cols="12" sm="4">
          <v-text-field v-model="search" label="Buscar por nombre, correo o rol" append-inner-icon="mdi-magnify" dense
            outlined />
        </v-col>
      </v-row>
      <v-data-table :search="search" :headers="userHeaders" :items="usuarios" class="elevation-1">
        <template #item.Status="{ item }">
          <v-chip :color="item.Status ? 'green lighten-2' : 'orange lighten-2'"
            :text-color="item.Status ? 'green--text' : 'orange--text'" small>
            {{ item.Status ? 'Activa' : 'Inactiva' }}
          </v-chip>
        </template>

        <template #item.FechaCreacion="{ item }">
          {{ new Date(item.FechaCreacion).toLocaleDateString() }}
        </template>

        <template #item.acciones="{ item }">
          <v-btn color="primary" variant="flat" small density="comfortable" icon @click="editUser(item)">
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
  </v-card>

  <!-- Modal Agregar Usuario -->
  <v-dialog v-model="dialog" max-width="600">
    <v-card>
      <v-card-title class="text-h6 font-weight-bold">{{ !actualUser.UserID ? 'Agregar nuevo' : 'Editar' }}
        usuario</v-card-title>
      <v-card-text>
        <v-form v-model="valid">
          <v-text-field label="Nombre completo" v-model="actualUser.Name" outlined dense required />
          <v-text-field label="Correo electrónico" :rules="[rules.required, rules.email]" v-model="actualUser.Email"
            type="email" outlined dense required />
          <v-text-field label="Contraseña" :rules="[rules.required]" v-model="actualUser.Password" type="password"
            outlined dense required />
          <v-select label="Rol" :items="roles.map(r => r.nombre)" v-model="actualUser.Role" outlined dense required />
          <v-select v-if="actualUser.UserID" label="Estado" :return-object="false"
            :items="[{ value: true, title: 'Activa' }, { value: false, title: 'Inactiva' }]" v-model="actualUser.Status"
            outlined dense required />
        </v-form>
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn text @click="dialog = false">Cancelar</v-btn>
        <v-btn color="primary" @click="guardarUsuario" :disabled="!valid">Guardar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-card>
    <v-card-title class="font-weight-bold">Historial de Actividades</v-card-title>
    <v-card-text>
      <v-row>
        <v-col cols="12" sm="4">
          <v-text-field v-model="filtroHistorial" label="Buscar por nombre o ID" append-inner-icon="mdi-magnify"
            outlined dense class="mb-4" />
        </v-col>
      </v-row>
      <v-data-table :search="filtroHistorial" :headers="headersHistorial" :items="actividades" item-value="id"
        class="elevation-1">
        <template #item.fecha="{ item }">
          {{ new Date(item.fecha).toLocaleDateString() }}
        </template>
        <template #item.acciones="{ item }">
          <v-btn variant="flat" color="primary" @click="verDetalleActividad(item)">Ver Detalle</v-btn>
        </template>
      </v-data-table>
    </v-card-text>

  </v-card>

  <!-- Modal Detalle de Actividad -->
  <v-dialog v-model="dialogDetalleActividad" max-width="600px">
    <v-card>
      <v-card-title class="font-weight-bold">Detalle de Actividad</v-card-title>
      <v-card-text>
        <p><strong>Usuario:</strong> {{ actividadSeleccionada.userName }} ({{ actividadSeleccionada.Role }})</p>
        <p><strong>Correo:</strong> {{ actividadSeleccionada.Email }}</p>
        <!-- <p><strong>Fecha:</strong> {{ actividadSeleccionada.fecha }}</p>
          <p><strong>IP:</strong> {{ actividadSeleccionada.ip }}</p> -->
        <v-divider class="my-3" />
        <h4 class="mb-2">Acciones realizadas:</h4>

        <v-list lines="two">
          <v-list-item v-for="(accion, index) in actividadSeleccionada.acciones" :key="index" :subtitle="accion.fecha"
            :title="accion.title">
            <template v-slot:prepend>
              <v-icon color="primary">mdi-check-circle</v-icon>
            </template>
          </v-list-item>

        </v-list>
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn text @click="dialogDetalleActividad = false">Cerrar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import axios from 'axios'
import moment from 'moment'

const search = ref('')
const dialog = ref(false)
const actualUser = ref({})
const oldUser = ref({})

const usuarios = ref([])
const valid = ref(false)
const rules = {
  required: v => !!v || 'Este campo es obligatorio',
  email: v => /.+@.+\..+/.test(v) || 'Debe ser un correo válido'
}

const userHeaders = [
  { title: 'Nombre', value: 'Name', sortable: true },
  { title: 'Correo', value: 'Email', sortable: true },
  { title: 'Rol', value: 'Role', sortable: true },
  { title: 'Estado', value: 'Status', sortable: true },
  { title: 'Fecha de creación', value: 'FechaCreacion' },
  { title: 'Acciones', value: 'acciones', sortable: false }
]

const roles = [
  { nombre: 'Administrador' },
  { nombre: 'Coordinador' },
  { nombre: 'Psicólogo' },
  { nombre: 'Legal' },
  { nombre: 'Trabajador social' }
]

const guardarUsuario = async () => {
  if (actualUser.value.UserID) {
    // Editar usuario existente
    await axios.put(`http://localhost:3002/api/users/${actualUser.value.UserID}`, {
      Name: actualUser.value.Name,
      Email: actualUser.value.Email,
      Role: actualUser.value.Role,
      Status: actualUser.value.Status,
      Password: actualUser.value.Password == oldUser.value.Password ? undefined : actualUser.value.Password // Solo enviar si se cambió
    });
  } else {
    // Crear nuevo usuario
    await axios.post(`http://localhost:3002/api/users`, { ...actualUser.value, Status: true });
  }

  dialog.value = false
  getUsers();
}


const dialogHistorial = ref(false)
const dialogDetalleActividad = ref(false)
const filtroHistorial = ref('')

const actividades = ref([])

const headersHistorial = [
  { title: 'Usuario', value: 'userName' },
  { title: 'Correo', value: 'Email' },
  { title: 'Rol', value: 'Role' },
  { title: 'Acciones', value: 'acciones', sortable: false }
]

const actividadSeleccionada = ref({})

const editUser = (user) => {
  console.log(user)
  oldUser.value = { ...user }
  actualUser.value = { ...user }
  dialog.value = true
}

const verHistorial = () => {
  dialogHistorial.value = true
}

const getUsers = async () => {
  const { data } = await axios.get(`http://localhost:3002/api/users`);
  usuarios.value = data;
}

const verDetalleActividad = (item) => {
  actividadSeleccionada.value = item
  dialogDetalleActividad.value = true
}

const getActivities = async () => {
  const { data } = await axios.get(`http://localhost:3002/api/notificaciones/historial`);
  const dataGrouped = data.reduce((acc, curr) => {
    const existing = acc.find(a => a.userId === curr.userId);
    if (existing) {
      existing.acciones.push({ fecha: moment(curr.fecha).format('LLLL'), title: curr.mensaje });
    } else {
      acc.push({
        userId: curr.userId,
        userName: curr.userName,
        Email: curr.Email,
        Role: curr.Role,
        acciones: [{ fecha: moment(curr.fecha).format('LLLL'), title: curr.mensaje }]
      });
    }
    return acc;
  }, []);
  actividades.value = dataGrouped
}

watch(dialog, val => {
  if (!val) {
    actualUser.value = {}
    oldUser.value = {}
  }
})

onMounted(() => {
  getUsers();
  getActivities();
})
</script>

<style scoped>
.content-wrapper {
  padding-top: 24px;
}
</style>