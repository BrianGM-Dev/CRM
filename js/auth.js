// ============================================================
// auth.js — Autenticación, sesión, permisos, sidebar
// Deps: data.js, utils.js
// ============================================================

// ── PERMISOS POR ROL ────────────────────────────────────────
window.ROLE_PERMS = {
  admin: {
    pages:              ['dashboard','registros','llamadas','correos','reportes','colaboradores','usuarios'],
    canEditInfo:        true,
    canEditLlamada:     true,
    canEditCorreo:      true,
    canEditActualizacion: true,
    canManageUsers:     true,
    canReassign:        true,
    canDeleteRecord:    true,
    canCreateRecord:    true,
    seeAllRecords:      true,
  },
  supervisor: {
    pages:              ['dashboard','registros','llamadas','correos','reportes','colaboradores'],
    canEditInfo:        true,
    canEditLlamada:     true,
    canEditCorreo:      true,
    canEditActualizacion: true,
    canManageUsers:     false,
    canReassign:        true,
    canDeleteRecord:    false,
    canCreateRecord:    true,
    seeAllRecords:      true,
  },
  operador: {
    pages:              ['mis-registros'],
    canEditInfo:        false,
    canEditLlamada:     true,
    canEditCorreo:      true,
    canEditActualizacion: false,
    canManageUsers:     false,
    canReassign:        false,
    canDeleteRecord:    false,
    canCreateRecord:    false,
    seeAllRecords:      false,
  },
};

window.canDo = function(action) {
  if (!window.currentUser) return false;
  return !!window.ROLE_PERMS[window.currentUser.role]?.[action];
};

// ── LOGIN / LOGOUT ──────────────────────────────────────────
window.doLogin = function(e) {
  e.preventDefault();
  const username = document.getElementById('login-user').value.trim();
  const password = document.getElementById('login-pass').value;
  const user = window.users.find(u => u.username === username && u.password === password && u.activo);
  const errEl = document.getElementById('login-error');
  if (!user) {
    errEl.classList.remove('hidden');
    document.getElementById('login-pass').value = '';
    return;
  }
  errEl.classList.add('hidden');
  window.currentUser = user;
  localStorage.setItem('edl_session', JSON.stringify({ id: user.id, username: user.username }));
  window.bootApp();
};

window.doLogout = function() {
  window.currentUser = null;
  localStorage.removeItem('edl_session');
  document.getElementById('app').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('login-user').value = '';
  document.getElementById('login-pass').value = '';
};

window.checkSession = function() {
  const s = localStorage.getItem('edl_session');
  if (!s) return false;
  const { id } = JSON.parse(s);
  const user = window.users.find(u => u.id === id && u.activo);
  if (user) { window.currentUser = user; return true; }
  localStorage.removeItem('edl_session');
  return false;
};

// ── SIDEBAR ─────────────────────────────────────────────────
const SIDEBAR_ITEMS = {
  admin: [
    { id:'dashboard',    label:'Dashboard',            icon:'grid' },
    { id:'registros',    label:'Espacios de Lectura',  icon:'list', counter: true },
    { id:'llamadas',     label:'Gestión de Llamadas',  icon:'phone' },
    { id:'correos',      label:'Correos',               icon:'mail' },
    { id:'reportes',     label:'Reportes',              icon:'chart' },
    { id:'divider' },
    { id:'colaboradores',label:'Colaboradores',         icon:'users' },
    { id:'usuarios',     label:'Usuarios del Sistema', icon:'shield' },
  ],
  supervisor: [
    { id:'dashboard',    label:'Dashboard',            icon:'grid' },
    { id:'registros',    label:'Espacios de Lectura',  icon:'list', counter: true },
    { id:'llamadas',     label:'Gestión de Llamadas',  icon:'phone' },
    { id:'correos',      label:'Correos',               icon:'mail' },
    { id:'reportes',     label:'Reportes',              icon:'chart' },
    { id:'divider' },
    { id:'colaboradores',label:'Colaboradores',         icon:'users' },
  ],
  operador: [
    { id:'mis-registros',label:'Mis Registros',         icon:'list' },
  ],
};

const ICONS = {
  grid:  '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>',
  list:  '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>',
  phone: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>',
  mail:  '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>',
  chart: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>',
  users: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>',
  shield:'<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>',
};

window.renderSidebar = function() {
  const u = window.currentUser;
  if (!u) return;
  const items = SIDEBAR_ITEMS[u.role] || [];
  const nav = document.getElementById('sidebar-nav');
  const pendCount = window.records.filter(r => !r.estado_llamada || r.estado_llamada === 'Pendiente' || r.estado_llamada === 'No contestó').length;

  nav.innerHTML = items.map(item => {
    if (item.id === 'divider') return `<div class="pt-2 pb-1 px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Configuración</div>`;
    const counter = item.counter && pendCount > 0
      ? `<span class="ml-auto text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-semibold">${pendCount}</span>`
      : '';
    return `<a class="sidebar-link" data-page="${item.id}" onclick="showPage('${item.id}')">
      ${ICONS[item.icon]||''}
      ${item.label}
      ${counter}
    </a>`;
  }).join('');

  // User info en sidebar
  const uc = window.avatarColor(u.name);
  const roleLabels = { admin:'Administrador', supervisor:'Supervisora', operador:'Operador' };
  document.getElementById('sidebar-user').innerHTML = `
    <div class="flex items-center justify-between px-4 py-3 border-t border-slate-100">
      <div class="flex items-center gap-2 min-w-0">
        <div class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${uc}">
          ${window.avatarInitials(u.name)}
        </div>
        <div class="min-w-0">
          <div class="text-xs font-semibold text-slate-700 truncate">${u.name}</div>
          <div class="text-[10px] text-slate-400">${roleLabels[u.role]||u.role}</div>
        </div>
      </div>
      <button onclick="doLogout()" title="Cerrar sesión" class="w-6 h-6 flex items-center justify-center rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex-shrink-0 ml-1">
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
      </button>
    </div>`;
};

window.setSidebarActive = function(page) {
  document.querySelectorAll('.sidebar-link').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });
};
