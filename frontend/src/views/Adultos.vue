<script setup>
import { ref } from 'vue';
import { api, sesion } from '../services/api';
const lista = ref([]), buscar = ref(''), error = ref('');
let turno = 0;
async function cargar() {
  const n = ++turno;
  try { const d = await api('/adultos?buscar=' + encodeURIComponent(buscar.value)); if (n === turno) lista.value = d; }
  catch (e) { error.value = e.message; }
}
async function eliminar(a) {
  if (!confirm(`¿Eliminar a ${a.nombres} ${a.apellidos} y sus seguimientos?`)) return;
  try { await api('/adultos/' + a.id, 'DELETE'); await cargar(); } catch (e) { error.value = e.message; }
}
cargar();
</script>
<template>
  <h1>Adultos mayores</h1>
  <div class="barra">
    <input class="form-control" v-model="buscar" @input="cargar" placeholder="Buscar por nombre o DNI" aria-label="Buscar">
    <RouterLink class="btn btn-success" to="/adultos/nuevo">Registrar adulto mayor</RouterLink>
  </div>
  <p class="error">{{ error }}</p>
  <div class="panel tabla"><table class="table table-hover align-middle mb-0">
    <thead><tr><th>Foto</th><th>Nombre completo</th><th>DNI</th><th>Edad</th><th>Dirección</th><th>Estado</th><th>Acciones</th></tr></thead>
    <tbody>
      <tr v-for="a in lista" :key="a.id">
        <td><img class="mini" :src="a.fotografia" alt=""></td>
        <td>{{ a.nombres }} {{ a.apellidos }}</td><td>{{ a.dni }}</td><td>{{ a.edad }}</td><td>{{ a.direccion }}</td><td>{{ a.estado_caso }}</td>
        <td><div class="d-flex gap-2"><RouterLink class="btn btn-primary" :to="`/adultos/${a.id}`">Ver</RouterLink><RouterLink class="btn btn-success" :to="`/adultos/${a.id}/editar`">Editar</RouterLink>
          <button class="btn btn-danger" v-if="sesion.user.rol === 'administrador'" @click="eliminar(a)">Eliminar</button></div></td>
      </tr>
      <tr v-if="!lista.length"><td colspan="7">No hay registros para mostrar.</td></tr>
    </tbody>
  </table></div>
</template>
