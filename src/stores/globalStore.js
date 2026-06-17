import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useGlobalStore = defineStore('user', () => {
  const rutaLocal = ref(localStorage.getItem('rutaLocal')||"C:\Sigevit\Perfiles");

  // Guardar datos de usuario y persistir en localStorage
  const setRutaLocal = (userData) => {
    user.value = userData;
    localStorage.setItem('user', JSON.stringify(userData));
  };

  return {rutaLocal,  setRutaLocal };
});