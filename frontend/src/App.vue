<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { sesion, cerrarSesion } from './services/api';
import Logo from './components/Logo.vue';
const route = useRoute(), router = useRouter(), abierto = ref(false);
watch(() => route.path, () => abierto.value = false);
async function salir() { await cerrarSesion(); router.push('/login'); }
</script>
<template>
  <RouterView v-if="route.path === '/login' || !sesion.user" />
  <div v-else class="app">
    <aside>
      <div class="cabecera-menu">
        <Logo />
        <button class="menu-btn" aria-label="Abrir o cerrar el menú" :aria-expanded="abierto" @click="abierto = !abierto">☰</button>
      </div>
      <div :class="['menu', { abierto }]">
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
        <button @click="salir">Cerrar sesión</button>
      </div>
    </aside>
    <main><RouterView :key="route.fullPath" /></main>
  </div>
</template>

<style>
.cabecera-menu { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.menu { display: flex; flex: 1; flex-direction: column; gap: 16px; }
.menu-btn { display: none; padding: 0 8px; background: transparent; border: 0; color: var(--texto); font-size: 1.7rem; line-height: 1; cursor: pointer; }
@media (max-width: 700px) {
  .menu-btn { display: block; }
  .menu { display: none; }
  .menu.abierto { display: flex; }
}
</style>
