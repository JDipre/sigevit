<template>
  <v-navigation-drawer app color="#012D3A" dark v-model="showMenu" expand-on-hover permanent :rail="true">
    <v-list nav dense density="compact">
      <!-- Menú superior -->
      <v-list-item to="/app/home" prepend-icon="mdi-home" :active="router.name === 'Home'" active-class="active-link">
        <v-list-item-title>Inicio</v-list-item-title>
      </v-list-item>

      <v-list-item to="/app/casos" prepend-icon="mdi-folder" :active="router.name === 'Casos'"
        active-class="active-link">
        <v-list-item-title>Gestión de Casos</v-list-item-title>
      </v-list-item>

      <v-list-item to="/app/reportes" prepend-icon="mdi-file-chart" :active="router.name === 'Reportes'"
        active-class="active-link">
        <v-list-item-title>Reportes</v-list-item-title>
      </v-list-item>

      <v-list-item to="/app/recursos" prepend-icon="mdi-cloud-upload" :active="router.name === 'Recursos'"
        active-class="active-link">
        <v-list-item-title>Recursos</v-list-item-title>
      </v-list-item>


      <v-hover>
        <v-list-item to="/app/notificaciones" :active="router.name === 'Notificaciones'" active-class="active-link"
          title="Notificaciones">
          <template v-slot:prepend>
            <v-badge color="error" v-model="showBadge" :content="pendientes">
              <v-icon>mdi-bell</v-icon>
            </v-badge>
          </template>
        </v-list-item>
      </v-hover>
    </v-list>

    <!-- Separador visual -->
    <v-divider color="white" />

    <!-- Menú inferior -->
    <v-list nav dense density="compact">
      <v-list-subheader class="text-white">Opciones de Sistema</v-list-subheader>
      <v-list-item v-if="esAdmin" to="/app/configuracion" prepend-icon="mdi-cog"
        :active="router.name === 'Configuracion'" active-class="active-link">
        <v-list-item-title>Configuración</v-list-item-title>
      </v-list-item>
      <v-list-item to="/app/ayuda" prepend-icon="mdi-help-circle" :active="router.name === 'Ayuda'"
        active-class="active-link">
        <v-list-item-title>Ayuda y Soporte</v-list-item-title>
      </v-list-item>
      <v-list-item to="/app/acerca" prepend-icon="mdi-information-outline" :active="router.name === 'Acerca'"
        active-class="active-link">
        <v-list-item-title>Acerca de</v-list-item-title>
      </v-list-item>
    </v-list>
    <template #append>
      <v-divider color="white" />
      <v-list-item @click="logOut" prepend-icon="mdi-logout" active-class="active-link">
        <v-list-item-title>Cerrar Sesión</v-list-item-title>
      </v-list-item>
    </template>
  </v-navigation-drawer>
</template>

<script setup>
import { defineProps, defineEmits, ref, watch, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router'
import axios from 'axios';
import { useUserStore } from '@/stores/userStore';
const userStore = useUserStore();
const esAdmin = userStore.user?.role === 'Administrador'

const router = useRouter()
const showMenu = ref(false)
const props = defineProps({
  valueModel: {
    type: Boolean,
    // required: true
  },
  pendientes: {
    type: Number,
    required: true
  }
});


const logOut = () => {
  localStorage.removeItem('token');
  router.push({ name: 'Login' });
}

// const pendientes = ref(0);
const showBadge = computed(() => props.pendientes > 0);
// const getPendientes = async () => {
//   try {
//     const { data } = await axios.get('http://localhost:3002/api/notificaciones/pendientes', {
//       params: { Tipo: userStore.user?.role, userId: userStore.user?.id }
//     });
//     console.log('Notificaciones pendientes:', data);
//     pendientes.value = data;
//   } catch (error) {
//     console.error('Error al obtener notificaciones pendientes:', error);
//   }
// };


watch(showMenu, (newX) => {
  console.log(newX)
  emit('update:valueModel', newX);
})

onMounted(() => {
  // getPendientes();
  // setInterval(() => {
  //   getPendientes();
  // }, 5 * 1000 * 60);
})
</script>

<style scoped>
.v-list-item__prepend {
  margin-right: 6px !important;
}

.v-list-item__content {
  margin-left: -4px;
}

.active-link {
  background-color: #F77F00 !important;
  color: #012D3A !important;
  font-weight: bold;
}
</style>