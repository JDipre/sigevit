<template>
  <v-container fluid class="fill-height d-flex align-center justify-center" style="background-color: #024059">
    <v-row align="center" justify="center">
      <v-col cols="12" sm="6" md="4">
        <v-form v-model="valid">
          <v-card elevation="12" class="pa-6 rounded-lg">
            <v-card-title class="justify-center text-h5 font-weight-bold">
              Iniciar Sesión
            </v-card-title>

            <v-card-text>
              <v-text-field v-model="email" :rules="[rules.required, rules.email]" label="Correo electrónico"
                prepend-inner-icon="mdi-email" type="email" dense outlined clearable />
              <v-text-field :rules="[rules.required]" v-model="password" label="Contraseña"
                prepend-inner-icon="mdi-lock" type="password" dense outlined clearable />
            </v-card-text>

            <v-card-actions class="flex-column">
              <v-btn :disabled="!valid" color="primary" variant="flat" class="mb-2" block rounded @click="login">
                Ingresar
              </v-btn>
              <v-btn text color="grey darken-1" block rounded @click="forgotPassword">
                ¿Olvidaste tu contraseña?
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-form>
      </v-col>
    </v-row>
  </v-container>
  <v-snackbar v-model="snackbar" :timeout="3000" color="red" top right elevation="6">
    Por favor ingresa correo y contraseña
    <template #actions>
      <v-btn text @click="snackbar = false">Cerrar</v-btn>
    </template>
  </v-snackbar>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/userStore.js';
import axios from 'axios'

const router = useRouter();
const userStore = useUserStore();

const email = ref('');
const password = ref('');
const valid = ref(false);
const snackbar = ref(false);

const rules = {
  required: v => !!v || 'Este campo es obligatorio',
  email: v => /.+@.+\..+/.test(v) || 'Debe ser un correo válido'
}

const login = async () => {
  if (!email.value || !password.value) {
    snackbar.value = true;
    return;
  }

  try {
    const { data } = await axios.post('http://localhost:3002/api/users/login', {
      correo: email.value,
      password: password.value
    })

    if (!data) {
      snackbar.value = true;
      return;
    }
    // console.log(data);
    userStore.setUser(data);
    // // Simulación de login 
    router.push({ name: 'Home' });

  } catch (error) {
    snackbar.value = true;
  }
};

const forgotPassword = async () => {
  if (!email.value) {
    alert('Por favor ingresa tu correo para recuperar la contraseña.');
    return;
  }

  const { data } = await axios.post('http://localhost:3002/api/notificaciones', {
    mensaje: 'El usuario ' + email.value + ' ha solicitado recuperar su contraseña.',
    tipo: "Administrador",
    // userId: email.value
  })
  alert('Si el correo existe en el sistema, recibirás un email con instrucciones para recuperar tu contraseña.');
};

const register = () => {
  router.push({ name: 'Register' }); // si tienes vista de registro
};
</script>

<style scoped>
.fill-height {
  height: 100vh !important;
}
</style>