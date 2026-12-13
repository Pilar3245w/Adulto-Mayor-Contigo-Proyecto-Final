import { createRouter, createWebHistory } from 'vue-router';
import { sesion } from '../services/api';
import Login from '../views/Login.vue';
import Inicio from '../views/Inicio.vue';
import Adultos from '../views/Adultos.vue';
import AdultoForm from '../views/AdultoForm.vue';
import Seguimiento from '../views/Seguimiento.vue';
import Ficha from '../views/Ficha.vue';
import Reportes from '../views/Reportes.vue';
import Usuarios from '../views/Usuarios.vue';
const router = createRouter({ history: createWebHistory(), routes: [
  { path: '/login', component: Login },
  { path: '/', component: Inicio },
  { path: '/adultos', component: Adultos },
  { path: '/adultos/nuevo', component: AdultoForm },
  { path: '/adultos/:id/editar', component: AdultoForm },
  { path: '/adultos/:id', component: Ficha },
  { path: '/seguimiento', component: Seguimiento },
  { path: '/reportes', component: Reportes, meta: { admin: true } },
  { path: '/usuarios', component: Usuarios, meta: { admin: true } }
] });
router.beforeEach(to => {
  if (to.path !== '/login' && !sesion.token) return '/login';
  if (to.meta.admin && sesion.user?.rol !== 'administrador') return '/';
});
export default router;
