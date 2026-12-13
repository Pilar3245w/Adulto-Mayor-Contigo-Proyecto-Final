<script setup>
import { computed, reactive, ref } from 'vue';
import { api, sesion } from '../services/api';
const ic = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  card: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17c.5-2 2-3 3.5-3s3 1 3.5 3M15 9h3M15 13h3"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.8M6.5 7.5C3.8 9.3 2 12 2 12s4 7 10 7a9.4 9.4 0 0 0 4-.9"/>'
};
const campos = [
  { k: 'nombres', t: 'Nombres', i: ic.user }, { k: 'apellidos', t: 'Apellidos', i: ic.user },
  { k: 'correo', t: 'Correo electrónico', i: ic.mail, tipo: 'email' }, { k: 'username', t: 'Usuario', i: ic.card }];
const vacio = { id: null, nombres: '', apellidos: '', correo: '', username: '', password: '', rol: 'trabajador_social' };
const f = reactive({ ...vacio }), lista = ref([]), buscar = ref(''), ver = ref(false), enviando = ref(false);
const msg = ref({ tipo: '', texto: '' });
const roles = { administrador: 'Administrador', trabajador_social: 'Trabajador social' };
const filtrada = computed(() => {
  const b = buscar.value.trim().toLowerCase();
  return lista.value.filter(u => `${u.nombres} ${u.apellidos} ${u.username}`.toLowerCase().includes(b));
});
const cargar = async () => { lista.value = await api('/usuarios'); };
function limpiar() { Object.assign(f, vacio); ver.value = false; }
async function accion(fn, ok) {
  msg.value = { tipo: '', texto: '' };
  try { await fn(); await cargar(); if (ok) msg.value = { tipo: 'ok', texto: ok }; return true; }
  catch (e) { msg.value = { tipo: 'error', texto: e.message }; return false; }
}
async function guardar() {
  const editando = !!f.id;
  enviando.value = true;
  const ok = await accion(() => api(editando ? '/usuarios/' + f.id : '/usuarios', editando ? 'PUT' : 'POST', f),
    editando ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente');
  if (ok) limpiar();
  enviando.value = false;
}
function editar(u) {
  Object.assign(f, u, { password: '' }); ver.value = false; msg.value = { tipo: '', texto: '' };
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
const eliminar = u => confirm(`¿Eliminar la cuenta de ${u.nombres} ${u.apellidos} (${u.username})?`)
  && accion(() => api('/usuarios/' + u.id, 'DELETE'), 'Usuario eliminado correctamente');
cargar().catch(e => msg.value = { tipo: 'error', texto: e.message });
</script>

<template>
  <h1>Usuarios</h1>
  <p v-if="msg.texto" :class="['u-msg', msg.tipo]" role="status">{{ msg.texto }}</p>

  <form class="panel" @submit.prevent="guardar">
    <h2>{{ f.id ? 'Editar usuario' : 'Nuevo usuario' }}</h2>
    <div class="u-form">
      <label v-for="c in campos" :key="c.k">{{ c.t }}
        <div class="input-group">
          <span class="input-group-text u-ic"><svg viewBox="0 0 24 24" v-html="c.i"></svg></span>
          <input v-model="f[c.k]" :type="c.tipo || 'text'" class="form-control" required maxlength="120">
        </div>
      </label>
      <label>Contraseña
        <div class="input-group">
          <span class="input-group-text u-ic"><svg viewBox="0 0 24 24" v-html="ic.lock"></svg></span>
          <input v-model="f.password" :type="ver ? 'text' : 'password'" class="form-control" minlength="8" :required="!f.id"
            :placeholder="f.id ? 'Vacía para no cambiarla' : 'Mínimo 8 caracteres'" autocomplete="new-password">
          <button type="button" class="btn btn-light border u-ic" :aria-label="ver ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="ver = !ver">
            <svg viewBox="0 0 24 24" v-html="ver ? ic.eyeOff : ic.eye"></svg>
          </button>
        </div>
      </label>
      <label>Rol
        <div class="input-group">
          <span class="input-group-text u-ic"><svg viewBox="0 0 24 24" v-html="ic.shield"></svg></span>
          <select v-model="f.rol" class="form-select">
            <option value="administrador">Administrador</option><option value="trabajador_social">Trabajador social</option>
          </select>
        </div>
      </label>
    </div>
    <div class="d-flex flex-wrap gap-2 mt-3">
      <button class="btn btn-success" :disabled="enviando">{{ f.id ? 'Guardar cambios' : 'Crear usuario' }}</button>
      <button type="button" class="btn btn-light border" @click="limpiar">Limpiar</button>
    </div>
  </form>

  <div class="panel">
    <div class="u-titulo">
      <h2>Lista de usuarios <small>({{ filtrada.length }})</small></h2>
      <div class="input-group u-buscar">
        <span class="input-group-text u-ic"><svg viewBox="0 0 24 24" v-html="ic.search"></svg></span>
        <input v-model="buscar" class="form-control" placeholder="Buscar por nombre o usuario" aria-label="Buscar">
      </div>
    </div>
    <div class="tabla">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Nombre completo</th><th>Correo electrónico</th><th>Usuario</th><th>Rol</th><th>Acciones</th></tr></thead>
        <tbody>
          <tr v-for="u in filtrada" :key="u.id">
            <td>{{ u.nombres }} {{ u.apellidos }}</td><td>{{ u.correo }}</td><td>{{ u.username }}</td>
            <td><span :class="['u-rol', u.rol]">{{ roles[u.rol] }}</span></td>
            <td><div class="d-flex gap-2">
              <button class="btn btn-sm u-editar" @click="editar(u)">Editar</button>
              <button class="btn btn-sm btn-danger" :disabled="u.id === sesion.user.id" :title="u.id === sesion.user.id ? 'No puedes eliminar tu propia cuenta' : ''" @click="eliminar(u)">Eliminar</button>
            </div></td>
          </tr>
          <tr v-if="!filtrada.length"><td colspan="5">No se encontraron usuarios.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
h2 { margin: 0 0 14px; font-size: 1.1rem; }
h2 small { color: #7A6F5F; font-weight: 400; }
.u-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 20px; }
.u-ic { background: var(--lino); border-color: var(--avena); color: var(--cafe); }
.u-ic svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.u-msg { margin: 0 0 14px; padding: 12px 16px; border-radius: 10px; }
.u-msg.ok { background: #E6EDDD; color: #3F5A2E; }
.u-msg.error { background: #F4E3DF; color: #7A332A; }
.u-titulo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.u-titulo h2 { margin: 0; }
.u-buscar { width: min(100%, 320px); }
.u-rol { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: .82rem; font-weight: 600; white-space: nowrap; }
.u-rol.administrador { background: var(--cafe); color: #fff; }
.u-rol.trabajador_social { background: #E6EDDD; color: #3F5A2E; }
.u-editar { background: var(--avena); border-color: var(--avena); color: var(--texto); }
.u-editar:hover { background: var(--avena-oscuro); border-color: var(--avena-oscuro); }
@media (max-width: 700px) { .u-form { grid-template-columns: minmax(0, 1fr); } }
</style>
