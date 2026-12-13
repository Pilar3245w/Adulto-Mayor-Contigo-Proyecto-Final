<script setup>
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../services/api';
const id = useRoute().params.id, a = ref(null), lista = ref([]), error = ref('');
const campos = { dni: 'DNI', edad: 'Edad', fecha_nacimiento: 'Nacimiento', sexo: 'Sexo', direccion: 'Dirección', telefono: 'Teléfono', situacion_vulnerabilidad: 'Vulnerabilidad', observaciones: 'Observaciones', estado_caso: 'Estado' };
Promise.all([api('/adultos/' + id), api(`/adultos/${id}/seguimientos`)])
  .then(([x, s]) => { a.value = x; lista.value = s; }).catch(e => error.value = e.message);
</script>
<template>
  <p class="error">{{ error }}</p>
  <template v-if="a">
    <h1>{{ a.nombres }} {{ a.apellidos }}</h1>
    <div class="panel ficha">
      <div><p v-for="(t, k) in campos" :key="k"><b>{{ t }}:</b> {{ a[k] || 'Sin dato' }}</p></div>
      <div class="foto"><img :src="a.fotografia" alt="Fotografía"></div>
    </div>
    <h2>Seguimientos</h2>
    <RouterLink class="btn btn-success" :to="`/seguimiento?adulto=${a.id}`">Registrar seguimiento</RouterLink>
    <p v-if="!lista.length">Aún no tiene seguimientos.</p>
    <div v-for="s in lista" :key="s.id" class="panel">
      <b>{{ s.fecha }}, {{ s.tipo_atencion }}, {{ s.estado_caso }}</b><p>{{ s.descripcion }}</p><small>Registrado por {{ s.responsable }}</small>
    </div>
  </template>
</template>
