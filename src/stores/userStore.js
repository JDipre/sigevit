import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUserStore = defineStore('user', () => {
  const user = ref(JSON.parse(localStorage.getItem('user')) || null);

  // Guardar datos de usuario y persistir en localStorage
  const setUser = (userData) => {
    user.value = userData;
    localStorage.setItem('user', JSON.stringify(userData));
  };

  // Cerrar sesión
  const clearUser = () => {
    user.value = null;
    localStorage.removeItem('user');
  };

  const isLogined = ref(!!user.value);
  
  const cantDelete = ref(!!user.value && user.value.role === 'Administrador');

  return { user, setUser, clearUser, isLogined, cantDelete };
});