<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, guardarSesion } from '../services/api';
const guardado = localStorage.getItem('usuario') || '';
const f = reactive({ username: guardado, password: '' }), recordar = ref(!!guardado);
const error = ref(''), ayuda = ref(false), router = useRouter();
async function entrar() {
  error.value = '';
  try {
    guardarSesion(await api('/login', 'POST', f));
    recordar.value ? localStorage.setItem('usuario', f.username) : localStorage.removeItem('usuario');
    router.push('/');
  } catch (e) { error.value = e.message; }
}
</script>
<template>
  <div class="login">
    <form @submit.prevent="entrar">
      <div class="circulo"><img src="/logo.png" alt="Logo"></div>
      <h1>Adulto Mayor Contigo</h1>
      <div class="campo">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="5"/><path d="M3 22c0-12 18-12 18 0z"/></svg></span>
        <input v-model="f.username" placeholder="Usuario" aria-label="Usuario" autocomplete="username" required>
      </div>
      <div class="campo">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10V8a7 7 0 0 1 14 0v2h1v12H4V10zm3 0h8V8a4 4 0 0 0-8 0z"/></svg></span>
        <input v-model="f.password" type="password" placeholder="Contraseña" aria-label="Contraseña" autocomplete="current-password" required>
      </div>
      <div class="opciones">
        <label><input v-model="recordar" type="checkbox"> Recordar usuario</label>
        <button type="button" @click="ayuda = !ayuda">¿Olvidaste tu contraseña?</button>
      </div>
      <p v-if="ayuda">Pide al administrador que te asigne una nueva.</p>
      <p class="error" role="alert">{{ error }}</p>
      <button class="entrar">INICIAR SESIÓN</button>
    </form>
  </div>
</template>
