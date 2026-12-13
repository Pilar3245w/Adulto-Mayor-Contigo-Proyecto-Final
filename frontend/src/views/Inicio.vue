<script setup>
import { computed, ref } from 'vue';
import { api, sesion } from '../services/api';
const d = ref(null), error = ref('');
const hoy = new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fecha = s => s.slice(0, 10).split('-').reverse().join('/');
const color = { Pendiente: '#B5645A', 'En seguimiento': '#A8832F', Atendido: '#6A8553' };
const items = [
  { k: 'total', t: 'Adultos mayores registrados', c: '#6B5E4C', f: '#E8E2D8', i: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c3 0 5 1.5 5 5"/>' },
  { k: 'pendientes', t: 'Casos pendientes', c: color.Pendiente, f: '#F4E3DF', i: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
  { k: 'seguimiento', t: 'Casos en seguimiento', c: color['En seguimiento'], f: '#F5ECD3', i: '<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>' },
  { k: 'atendidos', t: 'Casos atendidos', c: color.Atendido, f: '#E6EDDD', i: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>' }];
const R = computed(() => d.value?.resumen || {});
const suma = computed(() => (R.value.pendientes || 0) + (R.value.seguimiento || 0) + (R.value.atendidos || 0));
const trozos = computed(() => {
  let acum = 0;
  return items.slice(1).map((it, n) => {
    const v = R.value[it.k] || 0, pct = suma.value ? v * 100 / suma.value : 0;
    const x = { ...it, nombre: ['Pendientes', 'En seguimiento', 'Atendidos'][n], v, pct, off: -acum };
    acum += pct; return x;
  });
});
api('/inicio').then(x => d.value = x).catch(e => error.value = e.message);
</script>

<template>
  <div class="ini-cabecera">
    <h1>Panel principal</h1>
    <p class="ini-saludo">¡Hola, {{ sesion.user.nombres }}! Te damos la bienvenida a Adulto Mayor Contigo.</p>
    <p class="ini-fecha">{{ hoy }}</p>
  </div>
  <p class="error">{{ error }}</p>

  <div class="ini-tarjetas">
    <div v-for="it in items" :key="it.k" class="panel ini-tarjeta">
      <div class="ini-icono" :style="{ background: it.f, color: it.c }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="it.i"></svg>
      </div>
      <div><b :style="{ color: it.c }">{{ R[it.k] ?? '…' }}</b><span>{{ it.t }}</span></div>
    </div>
  </div>

  <div class="ini-fila">
    <div class="panel">
      <div class="ini-titulo">
        <h2>Últimos adultos mayores registrados</h2>
        <RouterLink class="btn btn-success btn-sm" to="/adultos">Ver adultos mayores</RouterLink>
      </div>
      <div class="tabla">
        <table class="table table-hover align-middle mb-0">
          <thead><tr><th>Foto</th><th>Nombre completo</th><th>DNI</th><th>Registro</th><th>Estado</th></tr></thead>
          <tbody>
            <tr v-for="a in d?.adultos" :key="a.id">
              <td><img class="mini" :src="a.fotografia" alt=""></td>
              <td>{{ a.nombres }} {{ a.apellidos }}</td><td>{{ a.dni }}</td><td>{{ fecha(a.fecha_registro) }}</td>
              <td><i class="ini-punto" :style="{ background: color[a.estado_caso] }"></i>{{ a.estado_caso }}</td>
            </tr>
            <tr v-if="d && !d.adultos.length"><td colspan="5">Aún no hay adultos mayores registrados.</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="panel">
      <h2>Distribución de casos</h2>
      <div class="ini-pastel">
        <svg viewBox="0 0 42 42" role="img" aria-label="Gráfico circular de casos por estado">
          <g transform="rotate(-90 21 21)" fill="none" stroke-width="6">
            <circle cx="21" cy="21" r="15.9155" stroke="#E8E2D8"/>
            <template v-for="z in trozos" :key="z.k">
              <circle v-if="z.pct" cx="21" cy="21" r="15.9155" pathLength="100" :stroke="z.c" :stroke-dasharray="`${z.pct} ${100 - z.pct}`" :stroke-dashoffset="z.off"/>
            </template>
          </g>
          <text x="21" y="21" dy=".35em" text-anchor="middle" font-size="8" font-weight="700" fill="#3D362C">{{ suma }}</text>
        </svg>
        <ul>
          <li v-for="z in trozos" :key="z.k"><i class="ini-punto" :style="{ background: z.c }"></i>{{ z.nombre }}: <b>{{ z.v }}</b></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="panel">
    <h2>Últimos seguimientos realizados</h2>
    <div class="tabla">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Adulto mayor</th><th>Fecha</th><th>Tipo de atención</th><th>Estado</th></tr></thead>
        <tbody>
          <tr v-for="s in d?.seguimientos" :key="s.id">
            <td>{{ s.adulto }}</td><td>{{ fecha(s.fecha) }}</td><td>{{ s.tipo_atencion }}</td>
            <td><i class="ini-punto" :style="{ background: color[s.estado_caso] }"></i>{{ s.estado_caso }}</td>
          </tr>
          <tr v-if="d && !d.seguimientos.length"><td colspan="4">Aún no hay seguimientos registrados.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.ini-cabecera h1 { margin-bottom: 4px; }
.ini-cabecera p { margin: 0 0 2px; }
.ini-saludo { font-size: 1.05rem; color: var(--cafe); }
.ini-fecha { display: block; color: #7A6F5F; }
.ini-fecha::first-letter { text-transform: uppercase; }
.ini-tarjetas { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin: 14px 0; }
.ini-tarjeta { display: flex; align-items: center; gap: 14px; margin: 0; }
.ini-icono { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 14px; }
.ini-icono svg { width: 26px; height: 26px; }
.ini-tarjeta b { display: block; font-size: 1.9rem; line-height: 1.1; }
.ini-tarjeta span { font-size: .9rem; }
.ini-fila { display: grid; grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); gap: 14px; }
.ini-fila .panel { margin: 0; }
.ini-titulo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 14px; }
h2 { margin: 0 0 14px; font-size: 1.1rem; }
.ini-titulo h2 { margin: 0; }
.ini-pastel { display: flex; flex-direction: column; align-items: center; gap: 16px; }
.ini-pastel svg { width: 190px; height: 190px; }
.ini-pastel ul { margin: 0; padding: 0; list-style: none; }
.ini-pastel li { margin: 6px 0; }
.ini-punto { display: inline-block; width: 10px; height: 10px; margin-right: 8px; border-radius: 50%; }
.ini-fila + .panel { margin-top: 14px; }
@media (max-width: 900px) { .ini-fila { grid-template-columns: minmax(0, 1fr); } }
</style>
