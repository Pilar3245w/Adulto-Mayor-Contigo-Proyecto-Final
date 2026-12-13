<script setup>
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../services/api';
const id = useRoute().params.id, router = useRouter();
const f = reactive({ sexo: 'Femenino' }), vista = ref(''), error = ref(''), enviando = ref(false);
let archivo = null;
if (id) api('/adultos/' + id).then(a => { Object.assign(f, a); vista.value = a.fotografia; }).catch(e => error.value = e.message);
const edad = computed(() => {
  if (!f.fecha_nacimiento) return '';
  const [y, m, d] = f.fecha_nacimiento.split('-').map(Number), h = new Date();
  return h.getFullYear() - y - (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d) ? 1 : 0);
});
function elegir(e) {
  const x = e.target.files[0];
  if (!x) return;
  if (!['image/jpeg','image/png','image/webp'].includes(x.type) || x.size > 2097152) {
    error.value = 'Usa una foto JPG, PNG o WEBP de hasta 2 MB'; e.target.value = ''; return;
  }
  archivo = x; error.value = '';
  const lector = new FileReader(); // data: es compatible con la CSP
  lector.onload = () => vista.value = lector.result;
  lector.readAsDataURL(x);
}
async function guardar() {
  const datos = new FormData();
  for (const [k, v] of Object.entries(f)) datos.append(k, v ?? '');
  if (archivo) datos.append('foto', archivo);
  enviando.value = true;
  try { await api(id ? '/adultos/' + id : '/adultos', id ? 'PUT' : 'POST', datos); router.push('/adultos'); }
  catch (e) { error.value = e.message; enviando.value = false; }
}
</script>
<template>
  <h1>{{ id ? 'Editar' : 'Registrar' }} adulto mayor</h1>
  <form class="panel rejilla" @submit.prevent="guardar">
    <label>Fotografía<input class="form-control" type="file" accept="image/jpeg,image/png,image/webp" :required="!id" @change="elegir"></label>
    <div><img v-if="vista" class="grande" :src="vista" alt="Vista previa"></div>
    <label>Nombres<input class="form-control" v-model="f.nombres" required maxlength="80"></label>
    <label>Apellidos<input class="form-control" v-model="f.apellidos" required maxlength="80"></label>
    <label>DNI<input class="form-control" v-model="f.dni" required pattern="\d{8}" maxlength="8" title="8 dígitos"></label>
    <label>Fecha de nacimiento<input class="form-control" v-model="f.fecha_nacimiento" type="date" required></label>
    <label>Edad<input class="form-control" :value="edad" disabled></label>
    <label>Sexo<select class="form-select" v-model="f.sexo"><option>Femenino</option><option>Masculino</option></select></label>
    <label>Dirección<input class="form-control" v-model="f.direccion" required maxlength="200"></label>
    <label>Teléfono (opcional)<input class="form-control" v-model="f.telefono" maxlength="15"></label>
    <label>Situación de vulnerabilidad<textarea class="form-control" v-model="f.situacion_vulnerabilidad" required></textarea></label>
    <label>Observaciones (opcional)<textarea class="form-control" v-model="f.observaciones"></textarea></label>
    <p class="error">{{ error }}</p>
    <button class="btn btn-success" :disabled="enviando">Guardar registro</button>
  </form>
</template>
