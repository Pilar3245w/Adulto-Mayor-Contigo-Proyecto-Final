<script setup>
import { computed, reactive, ref } from 'vue';
import { api } from '../services/api';
const f = reactive({ desde: '', hasta: '', estado: '' }), ap = ref({}), d = ref(null), error = ref('');
const hoy = new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
const fecha = s => s.split('-').reverse().join('/');
const svg = i => `<circle cx="12" cy="12" r="9"/>${i}`;
const items = [
  { k: 'total', t: 'Adultos mayores registrados', c: '#6B5E4C', f: '#E8E2D8', i: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c3 0 5 1.5 5 5"/>' },
  { k: 'pendientes', t: 'Casos pendientes', c: '#B5645A', f: '#F4E3DF', i: svg('<path d="M12 7v5l3 2"/>') },
  { k: 'seguimiento', t: 'Casos en seguimiento', c: '#A8832F', f: '#F5ECD3', i: '<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>' },
  { k: 'atendidos', t: 'Casos atendidos', c: '#6A8553', f: '#E6EDDD', i: svg('<path d="M8 12.5l3 3 5-6"/>') }];
const T = computed(() => d.value?.tarjetas || {});
const suma = computed(() => (T.value.pendientes || 0) + (T.value.seguimiento || 0) + (T.value.atendidos || 0));
const trozos = computed(() => {
  let acum = 0;
  return items.slice(1).map((it, n) => {
    const v = T.value[it.k] || 0, pct = suma.value ? v * 100 / suma.value : 0;
    const x = { ...it, nombre: ['Pendientes', 'En seguimiento', 'Atendidos'][n], v, pct, off: -acum };
    acum += pct; return x;
  });
});
const max = computed(() => Math.max(1, ...(d.value?.meses || []).map(m => m.total)));
const mes = s => { const [y, m] = s.split('-'); return new Date(y, m - 1).toLocaleDateString('es-PE', { month: 'short', year: '2-digit' }); };
const aplicados = computed(() => [ap.value.desde && `desde ${fecha(ap.value.desde)}`, ap.value.hasta && `hasta ${fecha(ap.value.hasta)}`, ap.value.estado && `estado: ${ap.value.estado}`].filter(Boolean).join(', '));
async function cargar() {
  error.value = '';
  try { d.value = await api('/reportes?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v))); ap.value = { ...f }; }
  catch (e) { error.value = e.message; }
}
function limpiar() { Object.assign(f, { desde: '', hasta: '', estado: '' }); cargar(); }
const imprimir = () => window.print();
cargar();
</script>

<template>
  <div class="rp-cabecera">
    <div>
      <h1>Reporte de casos</h1>
      <p class="rp-sistema">Adulto Mayor Contigo</p>
      <p>Generado el {{ hoy }}</p>
      <p class="rp-desc">Resumen de los adultos mayores registrados y de los seguimientos realizados.</p>
      <p v-if="aplicados" class="rp-desc">Filtros aplicados: {{ aplicados }}</p>
    </div>
    <button class="btn btn-success no-print" @click="imprimir">Imprimir reporte</button>
  </div>

  <form class="panel rejilla no-print" @submit.prevent="cargar">
    <label>Fecha de inicio<input v-model="f.desde" type="date" class="form-control"></label>
    <label>Fecha de fin<input v-model="f.hasta" type="date" class="form-control"></label>
    <label>Estado del caso
      <select v-model="f.estado" class="form-select">
        <option value="">Todos</option><option>Pendiente</option><option>En seguimiento</option><option>Atendido</option>
      </select>
    </label>
    <div class="d-flex gap-2"><button class="btn btn-success">Filtrar</button><button type="button" class="btn btn-light border" @click="limpiar">Limpiar filtros</button></div>
    <small class="rp-desc">Las fechas filtran por el registro del adulto mayor (tarjetas y gráficos) y por la fecha del seguimiento (tabla).</small>
  </form>
  <p class="error no-print">{{ error }}</p>

  <div class="rp-tarjetas">
    <div v-for="it in items" :key="it.k" class="panel rp-tarjeta">
      <div class="rp-icono" :style="{ background: it.f, color: it.c }">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="it.i"></svg>
      </div>
      <div><b :style="{ color: it.c }">{{ T[it.k] ?? '…' }}</b><span>{{ it.t }}</span></div>
    </div>
  </div>

  <div class="rp-graficos">
    <div class="panel">
      <h2>Casos por estado</h2>
      <div class="rp-pastel">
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
          <li v-for="z in trozos" :key="z.k"><i :style="{ background: z.c }"></i>{{ z.nombre }}: <b>{{ z.v }}</b> ({{ Math.round(z.pct) }}%)</li>
        </ul>
      </div>
      <p v-if="!suma" class="rp-desc">No hay casos para este filtro.</p>
    </div>

    <div class="panel">
      <h2>Adultos mayores registrados por mes</h2>
      <div v-if="d?.meses.length" class="rp-barras">
        <div v-for="m in d.meses" :key="m.mes" class="rp-col">
          <div class="rp-area"><div class="rp-barra" :style="{ height: m.total / max * 100 + '%' }"><b>{{ m.total }}</b></div></div>
          <span>{{ mes(m.mes) }}</span>
        </div>
      </div>
      <p v-else class="rp-desc">No hay registros para este filtro.</p>
    </div>
  </div>

  <div class="panel">
    <h2>Últimos seguimientos realizados</h2>
    <div class="tabla">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Adulto mayor</th><th>Fecha</th><th>Tipo de atención</th><th>Estado del caso</th><th>Responsable</th></tr></thead>
        <tbody>
          <tr v-for="s in d?.seguimientos" :key="s.id">
            <td>{{ s.adulto }}</td><td>{{ fecha(s.fecha) }}</td><td>{{ s.tipo_atencion }}</td><td>{{ s.estado_caso }}</td><td>{{ s.responsable }}</td>
          </tr>
          <tr v-if="d && !d.seguimientos.length"><td colspan="5">No hay seguimientos para este filtro.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.rp-cabecera { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 16px; }
.rp-cabecera h1 { margin-bottom: 4px; }
.rp-cabecera p { margin: 0 0 2px; }
.rp-sistema { font-weight: 600; color: var(--cafe); }
.rp-desc { color: #7A6F5F; }
.rp-tarjetas { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin: 14px 0; }
.rp-tarjeta { display: flex; align-items: center; gap: 14px; margin: 0; }
.rp-icono { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 14px; }
.rp-icono svg { width: 26px; height: 26px; }
.rp-tarjeta b { display: block; font-size: 1.9rem; line-height: 1.1; }
.rp-tarjeta span { font-size: .9rem; }
.rp-graficos { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; }
.rp-graficos .panel { margin: 0; }
h2 { margin-bottom: 14px; font-size: 1.1rem; }
.rp-pastel { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 24px; }
.rp-pastel svg { width: 190px; height: 190px; }
.rp-pastel ul { margin: 0; padding: 0; list-style: none; }
.rp-pastel li { margin: 6px 0; }
.rp-pastel i { display: inline-block; width: 12px; height: 12px; margin-right: 8px; border-radius: 50%; }
.rp-barras { display: flex; align-items: stretch; gap: 8px; height: 230px; }
.rp-col { display: flex; flex: 1; flex-direction: column; align-items: center; min-width: 0; }
.rp-area { display: flex; flex: 1; align-items: flex-end; justify-content: center; width: 100%; padding-top: 24px; }
.rp-barra { position: relative; width: min(100%, 56px); min-height: 3px; background: #8A7B66; border-radius: 8px 8px 0 0; }
.rp-barra b { position: absolute; top: -1.5em; left: -10px; right: -10px; font-size: .85rem; text-align: center; }
.rp-col span { margin-top: 6px; font-size: .8rem; }
@media print {
  :global(body) { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  :global(main) { padding: 0; }
  .panel, .rp-graficos, .rp-tarjetas { break-inside: avoid; }
}
</style>
