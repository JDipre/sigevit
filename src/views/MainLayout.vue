<template>
    <v-app>
        <!-- BARRA LATERAL COMO COMPONENTE -->
        <Sidebar v-model="showMenu" :pendientes="pendientes"></Sidebar>
        <!-- BARRA SUPERIOR -->
        <v-app-bar app color="#024059" dark flat scroll-behavior="elevate">
            <v-icon class="ml-4" @click="showMenu = !showMenu">mdi-menu</v-icon>
            <div class="d-flex flex-column pa-4">
                <span class="text-h6 font-weight-bold">SIGEVIT</span>
                <span class="">Sistema de Gestión de Víctimas de Trata</span>
            </div>

            <v-spacer></v-spacer>

            <!--   BUSCADOR CENTRAL  -->
            <!-- <v-text-field v-model="busqueda" hide-details flat dense append-inner-icon="mdi-magnify"
                placeholder="Búsqueda" style="max-width: 300px" class="mr-4" color="white" /> -->

            <!-- PERFIL USUARIO -->
            <v-list bg-color="primary">
                <v-list-item>
                    <v-list-item-title> {{ userStore.user?.name }}</v-list-item-title>
                    <v-list-item-subtitle> {{ userStore.user?.role }} </v-list-item-subtitle>
                </v-list-item>
            </v-list>

            <template v-slot:append>
                <v-menu>
                    <template v-slot:activator="{ props }">
                        <v-btn icon color="white" v-bind="props">
                            <v-avatar v-if="userStore.user?.image"
                                :image="`/src/assets/Profiles/${userStore.user?.image}`" border></v-avatar>
                            <v-avatar v-else border="lg" class="text-white">{{ userStore.user?.name.slice('0', 1)
                                }}</v-avatar>
                            <!-- <v-avatar border="lg" class="text-white">A</v-avatar> -->
                        </v-btn>
                    </template>
                    <v-list border="lg" bg-color="primary">
                        <template v-for="(opcion, index) in opciones" :key="index">
                            <v-divider v-if="index"></v-divider>
                            <v-list-item :class="opcion.clase" @click="opcion.fn" :prepend-icon="opcion.icon">
                                <v-list-item-title :class="opcion.clase">{{ opcion.title }}</v-list-item-title>
                                <template v-slot:append v-if="opcion.isBadge">
                                    <v-badge v-model="showBadge" color="error" :content="pendientes" inline></v-badge>
                                </template>
                            </v-list-item>
                        </template>
                    </v-list>
                </v-menu>
            </template>
        </v-app-bar>
        <!-- CONTENIDO PRINCIPAL -->
        <v-main class="">
            <v-container fluid>
                <router-view />
            </v-container>
        </v-main>

        <!-- MODAL CAMBIO DE CONTRASEÑA -->
        <v-dialog v-model="showChangePassword" max-width="500px">
            <v-card>
                <v-card-title class="bg-primary text-white">
                    <v-icon left>mdi-form-textbox-password</v-icon>
                    Cambiar Contraseña
                </v-card-title>
                <v-card-text>
                    <v-form>
                        <v-text-field label="Contraseña Actual" v-model="payloadP.actual" type="password"
                            prepend-inner-icon="mdi-lock" dense outlined clearable />
                        <v-text-field label="Nueva Contraseña" v-model="payloadP.nueva" type="password"
                            prepend-inner-icon="mdi-lock" dense outlined clearable />
                        <v-text-field label="Confirmar Nueva Contraseña" v-model="payloadP.nuevaR" type="password"
                            prepend-inner-icon="mdi-lock" dense outlined clearable />
                    </v-form>
                </v-card-text>
                <v-card-actions class="justify-end">
                    <v-btn text @click="showChangePassword = false">Cancelar</v-btn>
                    <v-btn color="primary" @click="changePassword">Guardar</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

        <v-footer :app="false" class="d-flex px-2 py-2 pa-0 ga-2 justify-center text-caption " color="primary"
            border="t" style="max-height: 37px;">
            <p class="text-blue-grey-lighten-2"><strong>Versión:</strong> 2.51
                <span> (Sin programar) </span>
            </p>

            <p class="text-blue-grey-lighten-2"><strong>Última actualización:</strong>
                28/09/2025
            </p>
        </v-footer>
    </v-app>
</template>


<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import Sidebar from '@/components/Sidebar.vue'
import { useUserStore } from '@/stores/userStore';
import axios from 'axios';

const router = useRouter();
const userStore = useUserStore();
const showMenu = ref(true);
const pendientes = ref(0);
const showBadge = computed(() => pendientes.value > 0);

const showChangePassword = ref(false);
const opciones = ref([
    {
        title: "Cambiar Contraseña", icon: "mdi-form-textbox-password", fn: () => {
            showChangePassword.value = true;
        }
    },
    {
        title: "Notificaciones", isBadge: true, icon: "mdi-bell-ring", fn: () => {
            router.push({ name: 'Notificaciones' });
        }
    },
    {
        title: "Cerrar Sesión", clase: "text-secondary font-weight-bold", icon: "mdi-logout", fn: () => {
            userStore.clearUser();
            router.push({ name: 'Login' });
            console.log('Cerrando sesión...');
        }
    },
])

const payloadP = ref({
    actual: '',
    nueva: '',
    nuevaR: ''
})

const changePassword = async () => {
    if (payloadP.value.nueva !== payloadP.value.nuevaR) {
        alert('Las nuevas contraseñas no coinciden.');
        return;
    }

    try {
        const { data } = await axios.post('http://localhost:3002/api/users/change-password', {
            UserID: userStore.user?.id,
            nueva: payloadP.value.nueva,
            password: payloadP.value.actual
        });

        if (data.ok) {
            alert('Contraseña cambiada exitosamente.');
            showChangePassword.value = false;
            payloadP.value.actual = '';
            payloadP.value.nueva = '';
            payloadP.value.nuevaR = '';
        } else {
            alert('Error al cambiar la contraseña: ' + data);
        }
    } catch (error) {
        console.log(error);
        console.error('Error al cambiar la contraseña:', error.response.data);
        alert(error.response.data);
    }
};

const getPendientes = async () => {
    try {
        const { data } = await axios.get('http://localhost:3002/api/notificaciones/pendientes', {
            params: { Tipo: userStore.user?.role, userId: userStore.user?.id }
        });
        pendientes.value = data;
    } catch (error) {
        console.error('Error al obtener notificaciones pendientes:', error);
    }
};


const busqueda = ref('')
// const route = useRoute()

onMounted(() => {
    getPendientes();
    setInterval(() => {
        getPendientes();
    }, 5 * 1000 * 60);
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