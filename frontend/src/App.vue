<script setup>
import { useRoute, useRouter } from 'vue-router';
import { sesion, guardarSesion } from './services/api';
import Logo from './components/Logo.vue';
const route = useRoute(), router = useRouter();
function salir() { guardarSesion(); router.push('/login'); }
</script>
<template>
  <RouterView v-if="route.path === '/login' || !sesion.user" />
  <div v-else class="app">
    <aside>
      <Logo />
      <nav>
        <RouterLink to="/">Inicio</RouterLink>
        <RouterLink to="/adultos">Adultos mayores</RouterLink>
        <RouterLink to="/seguimiento">Seguimiento</RouterLink>
        <template v-if="sesion.user.rol === 'administrador'">
          <RouterLink to="/reportes">Reportes</RouterLink>
          <RouterLink to="/usuarios">Usuarios</RouterLink>
        </template>
      </nav>
      <span>{{ sesion.user.nombres }} {{ sesion.user.apellidos }}</span>
      <button class="btn btn-success" @click="salir">Cerrar sesión</button>
    </aside>
    <main><RouterView :key="route.fullPath" /></main>
  </div>
</template>
