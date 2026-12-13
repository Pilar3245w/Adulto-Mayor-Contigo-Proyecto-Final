<script setup>
import { computed, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { api, sesion } from '../services/api';
const ic = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
  txt: '<path d="M5 6h14M5 12h14M5 18h9"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>'
};
const ruta = useRoute();
const tipos = [{ v: 'Visita domiciliaria', t: 'Visita domiciliaria' }, { v: 'Llamada', t: 'Llamada telefónica' }, { v: 'Otra', t: 'Otro' }];
const estados = ['Pendiente', 'En seguimiento', 'Atendido'];
const cls = { Pendiente: 'pend', 'En seguimiento': 'seg', Atendido: 'aten' };
const tipoTxt = v => tipos.find(t => t.v === v)?.t || v;
const fecha = s => s.split('-').reverse().join('/');
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const nuevo = () => ({ id: null, adulto_mayor_id: '', fecha: new Date().toLocaleDateString('en-CA'), tipo_atencion: 'Visita domiciliaria', estado_caso: 'En seguimiento', descripcion: '' });
const f = reactive(nuevo()), adultos = ref([]), lista = ref([]), vista = ref(null), enviando = ref(false);
const busq = ref(''), abierto = ref(false), buscar = ref(''), filtro = ref('');
const msg = ref({ tipo: '', texto: '' });
const opciones = computed(() => adultos.value.filter(a => norm(`${a.nombres} ${a.apellidos} ${a.dni}`).includes(norm(busq.value))).slice(0, 50));
const filtrada = computed(() => lista.value.filter(s => norm(s.adulto).includes(norm(buscar.value)) && (!filtro.value || s.estado_caso === filtro.value)));
const puede = s => sesion.user.rol === 'administrador' || s.usuario_id === sesion.user.id;
const cargar = async () => { lista.value = await api('/seguimientos'); };
function elegir(a) { f.adulto_mayor_id = a.id; busq.value = `${a.nombres} ${a.apellidos}`; abierto.value = false; }
function limpiar() { Object.assign(f, nuevo()); busq.value = ''; }
async function accion(fn, ok) {
  msg.value = { tipo: '', texto: '' };
  try { await fn(); if (ok) msg.value = { tipo: 'ok', texto: ok }; return true; }
  catch (e) { msg.value = { tipo: 'error', texto: e.message }; return false; }
}
async function guardar() {
  if (!f.adulto_mayor_id) { msg.value = { tipo: 'error', texto: 'Selecciona un adulto mayor de la lista' }; return; }
  const editando = !!f.id;
  enviando.value = true;
  const { id, ...datos } = f;
  if (await accion(async () => { await api(editando ? '/seguimientos/' + id : '/seguimientos', editando ? 'PUT' : 'POST', datos); await cargar(); },
    editando ? 'Seguimiento actualizado correctamente' : 'Seguimiento guardado correctamente')) limpiar();
  enviando.value = false;
}
function editar(s) {
  Object.assign(f, { id: s.id, adulto_mayor_id: s.adulto_mayor_id, fecha: s.fecha, tipo_atencion: s.tipo_atencion, estado_caso: s.estado_caso, descripcion: s.descripcion });
  busq.value = s.adulto; msg.value = { tipo: '', texto: '' };
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
const eliminar = s => confirm(`¿Eliminar el seguimiento del ${fecha(s.fecha)} de ${s.adulto}?`)
  && accion(async () => { await api('/seguimientos/' + s.id, 'DELETE'); await cargar(); if (f.id === s.id) limpiar(); }, 'Seguimiento eliminado correctamente');
Promise.all([api('/adultos'), cargar()]).then(([a]) => {
  adultos.value = a;
  const pre = a.find(x => x.id === Number(ruta.query.adulto));
  if (pre) elegir(pre);
}).catch(e => msg.value = { tipo: 'error', texto: e.message });
</script>

<template>
  <h1>Seguimiento</h1>
  <p v-if="msg.texto" :class="['s-msg', msg.tipo]" role="status">{{ msg.texto }}</p>

  <form class="panel" @submit.prevent="guardar">
    <h2>{{ f.id ? 'Editar seguimiento' : 'Nuevo seguimiento' }}</h2>
    <div class="s-form">
      <label>Adulto mayor
        <div class="s-combo">
          <div class="input-group">
            <span class="input-group-text s-ic"><svg viewBox="0 0 24 24" v-html="ic.user"></svg></span>
            <input v-model="busq" class="form-control" placeholder="Escribe un nombre o DNI para buscar" autocomplete="off"
              @focus="abierto = true" @input="f.adulto_mayor_id = ''; abierto = true" @blur="abierto = false">
          </div>
          <ul v-if="abierto" class="s-lista">
            <li v-for="a in opciones" :key="a.id" :class="{ sel: a.id === f.adulto_mayor_id }" @mousedown.prevent="elegir(a)">
              {{ a.nombres }} {{ a.apellidos }} <small>DNI {{ a.dni }}</small>
            </li>
            <li v-if="!opciones.length" class="vacio">Sin resultados</li>
          </ul>
        </div>
      </label>
      <label>Fecha
        <div class="input-group"><span class="input-group-text s-ic"><svg viewBox="0 0 24 24" v-html="ic.cal"></svg></span>
          <input v-model="f.fecha" type="date" class="form-control" required></div>
      </label>
      <label>Tipo de atención
        <div class="input-group"><span class="input-group-text s-ic"><svg viewBox="0 0 24 24" v-html="ic.tel"></svg></span>
          <select v-model="f.tipo_atencion" class="form-select"><option v-for="t in tipos" :key="t.v" :value="t.v">{{ t.t }}</option></select></div>
      </label>
      <label>Estado del caso
        <div class="input-group"><span class="input-group-text s-ic"><svg viewBox="0 0 24 24" v-html="ic.flag"></svg></span>
          <select v-model="f.estado_caso" class="form-select"><option v-for="e in estados" :key="e">{{ e }}</option></select></div>
      </label>
      <label class="s-ancho">Descripción
        <div class="input-group"><span class="input-group-text s-ic"><svg viewBox="0 0 24 24" v-html="ic.txt"></svg></span>
          <textarea v-model="f.descripcion" class="form-control" rows="3" maxlength="2000" required placeholder="Detalles del seguimiento realizado"></textarea></div>
      </label>
    </div>
    <div class="d-flex flex-wrap gap-2 mt-3">
      <button class="btn btn-success" :disabled="enviando">Guardar seguimiento</button>
      <button v-if="f.id" type="button" class="btn btn-light border" @click="limpiar">Cancelar edición</button>
    </div>
  </form>

  <div class="panel">
    <div class="s-titulo">
      <h2>Seguimientos registrados <small>({{ filtrada.length }})</small></h2>
      <div class="s-filtros">
        <div class="input-group"><span class="input-group-text s-ic"><svg viewBox="0 0 24 24" v-html="ic.search"></svg></span>
          <input v-model="buscar" class="form-control" placeholder="Buscar por nombre" aria-label="Buscar por nombre"></div>
        <select v-model="filtro" class="form-select" aria-label="Filtrar por estado">
          <option value="">Todos los estados</option><option v-for="e in estados" :key="e">{{ e }}</option>
        </select>
      </div>
    </div>
    <div class="tabla">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Adulto mayor</th><th>Fecha</th><th>Tipo de atención</th><th>Descripción</th><th>Estado del caso</th><th>Acciones</th></tr></thead>
        <tbody>
          <tr v-for="s in filtrada" :key="s.id">
            <td>{{ s.adulto }}</td><td class="text-nowrap">{{ fecha(s.fecha) }}</td><td>{{ tipoTxt(s.tipo_atencion) }}</td>
            <td><div class="s-desc" :title="s.descripcion">{{ s.descripcion }}</div></td>
            <td><span :class="['s-estado', cls[s.estado_caso]]">{{ s.estado_caso }}</span></td>
            <td><div class="d-flex gap-2">
              <button class="btn btn-sm btn-success" @click="vista = s">Ver</button>
              <template v-if="puede(s)">
                <button class="btn btn-sm s-editar" @click="editar(s)">Editar</button>
                <button class="btn btn-sm btn-danger" @click="eliminar(s)">Eliminar</button>
              </template>
            </div></td>
          </tr>
          <tr v-if="!filtrada.length"><td colspan="6">No hay seguimientos para mostrar.</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <div v-if="vista" class="s-fondo" @click.self="vista = null">
    <div class="s-modal" role="dialog" aria-modal="true" aria-label="Detalle del seguimiento">
      <h2>Detalle del seguimiento</h2>
      <p><b>Adulto mayor:</b> {{ vista.adulto }} (DNI {{ vista.dni }})</p>
      <p><b>Fecha:</b> {{ fecha(vista.fecha) }}</p>
      <p><b>Tipo de atención:</b> {{ tipoTxt(vista.tipo_atencion) }}</p>
      <p><b>Estado:</b> <span :class="['s-estado', cls[vista.estado_caso]]">{{ vista.estado_caso }}</span></p>
      <p><b>Registrado por:</b> {{ vista.responsable }}</p>
      <p class="s-texto"><b>Descripción:</b><br>{{ vista.descripcion }}</p>
      <button class="btn btn-success" @click="vista = null">Cerrar</button>
    </div>
  </div>
</template>

<style scoped>
h2 { margin: 0 0 14px; font-size: 1.1rem; }
h2 small { color: #7A6F5F; font-weight: 400; }
.s-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 20px; }
.s-ancho { grid-column: 1 / -1; }
.s-ic { background: var(--lino); border-color: var(--avena); color: var(--cafe); }
.s-ic svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.s-msg { margin: 0 0 14px; padding: 12px 16px; border-radius: 10px; }
.s-msg.ok { background: #E6EDDD; color: #3F5A2E; }
.s-msg.error { background: #F4E3DF; color: #7A332A; }
.s-combo { position: relative; }
.s-lista { position: absolute; z-index: 20; top: 100%; left: 0; right: 0; max-height: 240px; margin: 4px 0 0; padding: 4px; overflow: auto; list-style: none; background: #fff; border: 1px solid var(--avena); border-radius: 10px; box-shadow: 0 8px 20px #6B5E4C33; }
.s-lista li { padding: 8px 10px; border-radius: 6px; cursor: pointer; }
.s-lista li:hover, .s-lista li.sel { background: var(--lino); }
.s-lista small { margin-left: 6px; color: #7A6F5F; }
.s-lista .vacio { color: #7A6F5F; cursor: default; }
.s-titulo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.s-titulo h2 { margin: 0; }
.s-filtros { display: flex; flex-wrap: wrap; gap: 10px; width: min(100%, 520px); }
.s-filtros > * { flex: 1 1 200px; }
.s-desc { display: -webkit-box; max-width: 280px; min-width: 160px; overflow: hidden; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.s-estado { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: .82rem; font-weight: 600; white-space: nowrap; }
.s-estado.pend { background: #F4E3DF; color: #7A332A; }
.s-estado.seg { background: #F5ECD3; color: #735A1E; }
.s-estado.aten { background: #E6EDDD; color: #3F5A2E; }
.s-editar { background: var(--avena); border-color: var(--avena); color: var(--texto); }
.s-editar:hover { background: var(--avena-oscuro); border-color: var(--avena-oscuro); }
.s-fondo { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; padding: 16px; background: #3D362C80; }
.s-modal { width: min(520px, 100%); max-height: 90vh; padding: 22px; overflow: auto; background: #fff; border-radius: 14px; }
.s-modal p { margin: 0 0 8px; }
.s-texto { white-space: pre-wrap; margin-bottom: 16px !important; }
@media (max-width: 700px) { .s-form { grid-template-columns: minmax(0, 1fr); } }
</style>
