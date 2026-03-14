// ============================================================
// pages.js — Navegación, páginas: dashboard, llamadas, correos, reportes
// Deps: todos los anteriores
// ============================================================

const PAGE_META = {
  'dashboard':     { title:'Dashboard',              subtitle:'Resumen general del estado de Espacios de Lectura' },
  'registros':     { title:'Espacios de Lectura',    subtitle:'Listado completo con filtros y actualización rápida' },
  'mis-registros': { title:'Mis Registros',          subtitle:'Registros asignados a ti para contactar' },
  'llamadas':      { title:'Gestión de Llamadas',    subtitle:'Cola de registros pendientes de contactar' },
  'correos':       { title:'Seguimiento de Correos', subtitle:'Estado de envío y respuesta de correos' },
  'reportes':      { title:'Reportes',               subtitle:'Avance del equipo con trazabilidad completa' },
  'colaboradores': { title:'Colaboradores',          subtitle:'Equipo de trabajo y asignación de registros' },
  'usuarios':      { title:'Usuarios del Sistema',   subtitle:'Gestión de cuentas y permisos' },
};

window.showPage = function(name) {
  // Verificar permiso
  const allowed = window.ROLE_PERMS[window.currentUser?.role]?.pages || [];
  if (!allowed.includes(name)) { window.showToast('Sin acceso a esta sección', 'error'); return; }

  // Cerrar sidebar en móvil
  if (window.closeSidebar) window.closeSidebar();

  // Ocultar todas las páginas
  document.querySelectorAll('[id^="page-"]').forEach(el => el.classList.add('hidden'));
  const target = document.getElementById('page-' + name);
  if (target) target.classList.remove('hidden');

  // Meta
  const meta = PAGE_META[name] || { title: name, subtitle: '' };
  document.getElementById('page-title').textContent    = meta.title;
  document.getElementById('page-subtitle').textContent = meta.subtitle;

  // Header actions
  _renderHeaderActions(name);

  // Sidebar
  window.setSidebarActive(name);

  // Render contenido
  if      (name === 'dashboard')     window.renderDashboard();
  else if (name === 'registros')     { window.populateFilters(); window.renderTable(); }
  else if (name === 'mis-registros') window.renderMisRegistros();
  else if (name === 'llamadas')      window.renderLlamadas();
  else if (name === 'correos')       window.renderCorreos();
  else if (name === 'reportes')      window.renderReportes();
  else if (name === 'colaboradores') window.renderColaboradores();
  else if (name === 'usuarios')      window.renderUsers();
};

function _renderHeaderActions(page) {
  const el = document.getElementById('header-actions');
  if (!el) return;
  const canCreate = window.canDo('canCreateRecord');
  let html = `<span class="text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">${new Date().toLocaleDateString('es-PE',{day:'2-digit',month:'short',year:'numeric'})}</span>`;
  if (page === 'registros' && canCreate) {
    html += `<button onclick="showPage('registros');openNewRecord()" class="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ml-2">
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>
      Nuevo Registro
    </button>`;
  }
  if (page === 'registros') {
    html += `
    <div class="view-toggle ml-2">
      <button id="view-btn-list" onclick="setView('list')" class="active">
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>
        Lista
      </button>
      <button id="view-btn-kanban" onclick="setView('kanban')">
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"/></svg>
        Tablero
      </button>
    </div>
    <button onclick="exportRecordsCSV()" title="Exportar CSV" class="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 ml-1 transition-colors">
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
      Exportar
    </button>`;
  }
  if (page === 'reportes') {
    html += `<button onclick="window.print()" class="flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-lg ml-2">
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
      Imprimir
    </button>`;
  }
  el.innerHTML = html;
}

// ── DASHBOARD ────────────────────────────────────────────────
window.renderDashboard = function() {
  const total    = window.records.length;
  const llamadas = window.records.filter(r => r.estado_llamada && r.estado_llamada !== 'Pendiente').length;
  const confs    = window.records.filter(r => r.confirmo_dotacion === 'Sí').length;
  const aptos    = window.records.filter(r => r.apto_dist == '1').length;
  const envCor   = window.records.filter(r => r.estado_envio_correo === 'Enviado').length;
  const pctLl    = total ? Math.round(llamadas / total * 100) : 0;
  const pctConf  = total ? Math.round(confs    / total * 100) : 0;

  // KPIs
  _setTxt('kpi-total',     total);
  _setTxt('kpi-llamadas',  llamadas);
  _setTxt('kpi-conf',      confs);
  _setTxt('kpi-aptos',     aptos);
  _setHTML('kpi-ll-bar',   window.progressBar(pctLl));
  _setHTML('kpi-conf-bar', window.progressBar(pctConf, 'bg-green-500'));

  // Estado llamadas
  const estColores = { 'Contestó':'bg-green-500','No contestó':'bg-blue-400','No existe':'bg-red-400','Pendiente':'bg-amber-400' };
  _setHTML('dash-estados', ['Contestó','No contestó','No existe','Pendiente'].map(e => {
    const cnt = window.records.filter(r => (r.estado_llamada || 'Pendiente') === e).length;
    const pct = total ? Math.round(cnt / total * 100) : 0;
    return `<div>
      <div class="flex justify-between mb-1">
        <span class="text-xs text-slate-600">${e}</span>
        <span class="text-xs font-semibold text-slate-700">${cnt} <span class="text-slate-400 font-normal">(${pct}%)</span></span>
      </div>
      <div class="prog-track"><div class="prog-fill ${estColores[e]||'bg-slate-400'}" style="width:${pct}%;background:currentColor"></div></div>
    </div>`;
  }).join(''));

  // Por colaborador
  const colabs = [...new Set(window.records.map(r => r.encargado || 'Sin asignar'))];
  _setHTML('dash-colabs', colabs.map(c => {
    const mine = window.records.filter(r => (r.encargado || 'Sin asignar') === c);
    const done = mine.filter(r => r.estado_llamada && r.estado_llamada !== 'Pendiente').length;
    const pct  = mine.length ? Math.round(done / mine.length * 100) : 0;
    return `<div>
      <div class="flex justify-between mb-1">
        <span class="text-xs font-medium text-slate-700">${c}</span>
        <span class="text-xs text-slate-500">${done}/${mine.length}</span>
      </div>
      ${window.progressBar(pct)}
    </div>`;
  }).join(''));

  // Estado correos
  const corrData = [
    { l:'No enviado',          f: r => r.estado_envio_correo !== 'Enviado' },
    { l:'Enviado',             f: r => r.estado_envio_correo === 'Enviado' },
    { l:'Respondió',           f: r => r.estado_respuesta_correo === 'Respondió' },
    { l:'Pendiente respuesta', f: r => r.estado_respuesta_correo === 'Pendiente de respuesta' },
    { l:'No respondió',        f: r => r.estado_respuesta_correo === 'No respondió' },
  ];
  _setHTML('dash-correos', corrData.map(({ l, f }) => {
    const cnt = window.records.filter(f).length;
    return `<div class="flex justify-between py-1.5 border-b border-slate-100 last:border-0">
      <span class="text-xs text-slate-600">${l}</span>
      <span class="text-xs font-semibold text-slate-700">${cnt}</span>
    </div>`;
  }).join(''));

  // Pendientes urgentes
  const pend = window.records.filter(r => !r.estado_llamada || r.estado_llamada === 'Pendiente').slice(0, 6);
  _setHTML('dash-pendientes', pend.length === 0
    ? `<p class="text-xs text-slate-400 text-center py-3">¡Sin pendientes urgentes! 🎉</p>`
    : pend.map(r => `<div class="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2 gap-3">
        <div class="min-w-0 flex-1">
          <div class="text-xs font-medium text-slate-700 truncate">${r.nombre_edl || 'Sin nombre'}</div>
          <div class="text-[10px] text-slate-400">${r.codigo_edl || ''} · <span class="${r.encargado ? '' : 'text-red-400'}">${r.encargado || 'Sin asignar'}</span></div>
        </div>
        <button onclick="openRecord(${r.id});switchPanelTab('llamada')" class="text-[10px] bg-amber-100 text-amber-700 hover:bg-amber-200 px-2.5 py-1 rounded-md font-semibold flex-shrink-0">
          Llamar
        </button>
      </div>`).join(''));
};

// ── LLAMADAS ─────────────────────────────────────────────────
window.renderLlamadas = function() {
  const filterEnc = document.getElementById('filter-llamadas-enc')?.value || '';
  window.populateFilters();
  if (filterEnc) document.getElementById('filter-llamadas-enc').value = filterEnc;

  const pending = window.records.filter(r => {
    const matchEnc  = !filterEnc || r.encargado === filterEnc;
    const esPend    = !r.estado_llamada || r.estado_llamada === 'Pendiente' || r.estado_llamada === 'No contestó';
    return matchEnc && esPend;
  });

  _setHTML('llamadas-tbody', pending.length === 0
    ? `<tr><td colspan="6" class="px-4 py-10 text-center text-sm text-slate-400">¡No hay registros pendientes! 🎉</td></tr>`
    : pending.map(r => `<tr class="hover:bg-slate-50 transition-colors">
        <td class="px-4 py-3">
          <div class="text-sm font-medium text-slate-800">${r.nombre_edl || 'Sin nombre'}</div>
          <div class="text-[10px] font-mono text-slate-400">${r.codigo_edl || '—'}</div>
        </td>
        <td class="px-3 py-3 text-xs text-slate-600 max-w-[160px] truncate">${r.nombre_gestor || '—'}</td>
        <td class="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">${r.region || '—'}<br><span class="text-slate-400">${r.distrito || ''}</span></td>
        <td class="px-3 py-3">
          ${r.encargado ? `<span class="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">${r.encargado}</span>` : '<span class="text-xs text-red-400 font-medium">Sin asignar</span>'}
        </td>
        <td class="px-3 py-3">${window.llamadaBadge(r.estado_llamada)}</td>
        <td class="px-3 py-3">
          <button onclick="openRecord(${r.id});switchPanelTab('llamada')"
            class="text-xs bg-brand-600 hover:bg-brand-700 text-white px-3 py-1.5 rounded-lg font-medium">
            Registrar llamada
          </button>
        </td>
      </tr>`).join(''));
};

// ── CORREOS ──────────────────────────────────────────────────
window._correoFilter = window._correoFilter || '';

window.renderCorreos = function() {
  const all      = window.records;
  const enviados = all.filter(r => r.estado_envio_correo === 'Enviado');
  const noEnv    = all.filter(r => r.estado_envio_correo !== 'Enviado');
  const respOK   = all.filter(r => r.estado_respuesta_correo === 'Respondió');
  const pendResp = all.filter(r => r.estado_respuesta_correo === 'Pendiente de respuesta');
  const noResp   = all.filter(r => r.estado_respuesta_correo === 'No respondió');
  const aptos    = all.filter(r => r.apto_dist == '1');

  const CARDS = [
    { key:'No enviado',           label:'No Enviado',          count: noEnv.length,    icon:'📭', cls:'bg-slate-50  hover:bg-slate-100  border-slate-200  text-slate-700',  act:'border-slate-400  bg-slate-100' },
    { key:'Enviado',              label:'Enviados',             count: enviados.length, icon:'📨', cls:'bg-violet-50 hover:bg-violet-100 border-violet-200 text-violet-700', act:'border-violet-500 bg-violet-100' },
    { key:'Pendiente de respuesta',label:'Pend. Respuesta',    count: pendResp.length, icon:'⏳', cls:'bg-amber-50  hover:bg-amber-100  border-amber-200  text-amber-700',  act:'border-amber-500  bg-amber-100' },
    { key:'Respondió',            label:'Respondió',           count: respOK.length,   icon:'✅', cls:'bg-green-50  hover:bg-green-100  border-green-200  text-green-700',  act:'border-green-500  bg-green-100' },
    { key:'No respondió',         label:'No Respondió',        count: noResp.length,   icon:'❌', cls:'bg-red-50    hover:bg-red-100    border-red-200    text-red-700',    act:'border-red-500    bg-red-100' },
    { key:'apto',                 label:'Aptos Distribución',  count: aptos.length,    icon:'🏆', cls:'bg-brand-50  hover:bg-brand-100  border-brand-200  text-brand-700',  act:'border-brand-500  bg-brand-100' },
  ];

  const af = window._correoFilter;
  _setHTML('correo-stats', `
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-4">
      ${CARDS.map(c => {
        const isAct = af === c.key;
        const pct   = all.length ? Math.round(c.count / all.length * 100) : 0;
        return `<button onclick="window._correoFilter='${isAct ? '' : c.key}';renderCorreos()"
          class="rounded-xl p-3 text-left border-2 transition-all ${isAct ? c.act : c.cls.replace('border-','border-')} ${c.cls} ${isAct ? 'ring-2 ring-offset-1 ring-current' : ''}">
          <div class="flex items-center justify-between mb-1">
            <span class="text-lg leading-none">${c.icon}</span>
            ${isAct ? `<svg class="w-3.5 h-3.5 opacity-60" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>` : ''}
          </div>
          <div class="text-2xl font-bold tabular-nums">${c.count}</div>
          <div class="text-[10px] font-semibold mt-0.5 leading-tight">${c.label}</div>
          <div class="text-[10px] opacity-60 mt-0.5">${pct}% del total</div>
        </button>`;
      }).join('')}
    </div>`);

  // Badge y botón limpiar
  const badge    = document.getElementById('correo-filter-badge');
  const clearBtn = document.getElementById('correo-clear-btn');
  if (badge)   { badge.textContent = af ? `Filtrando: ${CARDS.find(c=>c.key===af)?.label||af}` : ''; badge.classList.toggle('hidden', !af); }
  if (clearBtn) clearBtn.classList.toggle('hidden', !af);

  // Filtrar filas
  const rows = all.filter(r => {
    if (!af) return true;
    if (af === 'apto') return r.apto_dist == '1';
    if (af === 'No enviado') return r.estado_envio_correo !== 'Enviado';
    if (af === 'Enviado') return r.estado_envio_correo === 'Enviado';
    return r.estado_respuesta_correo === af;
  });

  const correoCount = document.querySelector('#page-correos .text-sm.font-semibold');

  _setHTML('correos-tbody', rows.length === 0
    ? `<tr><td colspan="7" class="px-4 py-10 text-center text-sm text-slate-400">Sin registros para este filtro</td></tr>`
    : rows.map(r => `<tr onclick="openRecord(${r.id});switchPanelTab('correo')" class="hover:bg-slate-50 cursor-pointer">
        <td class="px-4 py-3">
          <div class="text-sm font-medium text-slate-800">${r.nombre_edl || 'Sin nombre'}</div>
          <div class="text-[10px] font-mono text-slate-400">${r.codigo_edl || '—'} · <span class="text-slate-400">${r.region||''}${r.distrito?', '+r.distrito:''}</span></div>
        </td>
        <td class="px-3 py-3 text-xs ${r.correo_contacto?'text-slate-600':'text-slate-300'}">${r.correo_contacto || 'Sin correo'}</td>
        <td class="px-3 py-3">${window.correoBadge(r.estado_envio_correo)}</td>
        <td class="px-3 py-3 text-xs text-slate-600">${r.fecha_envio_correo ? window.formatDate(r.fecha_envio_correo) : '—'}</td>
        <td class="px-3 py-3">${r.estado_respuesta_correo ? window.correoBadge(r.estado_respuesta_correo) : '<span class="text-xs text-slate-300">—</span>'}</td>
        <td class="px-3 py-3 text-xs text-slate-600">${r.fecha_respuesta_correo ? window.formatDate(r.fecha_respuesta_correo) : '—'}</td>
        <td class="px-3 py-3 text-xs text-center">${r.apto_dist=='1'?'<span class="text-green-600 font-bold text-sm">✓</span>':'<span class="text-slate-300">—</span>'}</td>
      </tr>`).join(''));
};

// ── REPORTES ─────────────────────────────────────────────────
window.renderReportes = function() {
  const tab = document.getElementById('reporte-active-tab')?.value || 'priorizacion';
  window.renderReportesTab(tab);
};

window.renderReportesTab = function(tab) {
  ['priorizacion','resumen','colaboradores','trazabilidad'].forEach(t => {
    document.getElementById('rep-tab-' + t)?.classList.toggle('hidden', t !== tab);
    document.getElementById('rep-btn-' + t)?.classList.toggle('active', t === tab);
  });
  if (tab === 'priorizacion')  _renderPriorizacion();
  if (tab === 'resumen')       _renderResumen();
  if (tab === 'colaboradores') _renderRepColabs();
  if (tab === 'trazabilidad')  _renderTrazabilidad();
};

function _renderPriorizacion() {
  const recs = window.records;
  const total = recs.length;

  // ── Criterios / Grupos ──────────────────────────────────────
  const criterios = ['Criterio 1','Criterio 2','Criterio 3','Criterio 4'];
  const GRUPO_DESC = {
    'Criterio 1': 'Solicitudes aprobadas y pendientes de su primera dotación',
    'Criterio 2': 'Nuevas solicitudes esperadas en 2026',
    'Criterio 3': 'Con ≥1 reporte trimestral de funcionamiento y 2 dotaciones previas',
    'Criterio 4': 'Espacios de lectura de tipo público y comunal',
  };

  const criterioStats = criterios.map((c, i) => {
    const mine     = recs.filter(r => r.criterio === c);
    const proceso  = mine.filter(r => r.estado_llamada && r.estado_llamada !== 'Pendiente');
    const aptos    = mine.filter(r => r.apto_dist == '1');
    const confVerb = mine.filter(r => r.confirmo_dotacion === 'Sí');
    return { criterio: c, grupo: `Grupo ${i+1}`, desc: GRUPO_DESC[c], total: mine.length, proceso: proceso.length, aptos: aptos.length, confVerb: confVerb.length };
  });

  const totRow = {
    total:    criterioStats.reduce((s,c)=>s+c.total,0),
    proceso:  criterioStats.reduce((s,c)=>s+c.proceso,0),
    aptos:    criterioStats.reduce((s,c)=>s+c.aptos,0),
    confVerb: criterioStats.reduce((s,c)=>s+c.confVerb,0),
  };

  // ── Tracking table ──────────────────────────────────────────
  const atend   = recs.filter(r => r.estado_llamada === 'Contestó');
  const noAtend = recs.filter(r => r.estado_llamada === 'No contestó' || r.estado_llamada === 'No existe');
  const pend    = recs.filter(r => !r.estado_llamada || r.estado_llamada === 'Pendiente');

  const confVerbTotal = atend.filter(r => r.confirmo_dotacion === 'Sí').length;
  const confFormal    = atend.filter(r => r.apto_dist == '1' || r.estado_respuesta_correo === 'Respondió').length;
  const pendConfirm   = atend.filter(r => r.estado_envio_correo === 'Enviado' && r.estado_respuesta_correo !== 'Respondió').length;
  const negVerb       = atend.filter(r => r.confirmo_dotacion === 'No').length;

  const now = new Date().toLocaleDateString('es-PE',{day:'2-digit',month:'2-digit',year:'numeric'});

  _setHTML('rep-priorizacion-content', `
    <div class="mb-1 flex items-center justify-between">
      <h2 class="text-sm font-bold text-slate-700">Priorización de espacios de lectura beneficiarios para la adquisición de material bibliográfico</h2>
      <span class="text-[10px] text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">Actualizado ${now}</span>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5 mt-3">

      <!-- Tabla 1: Grupos -->
      <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div class="bg-brand-700 text-white px-4 py-2.5">
          <div class="text-xs font-bold">Tabla 1 · Grupos de EDL priorizados para la distribución 2026-1</div>
        </div>
        <table class="w-full text-xs">
          <thead><tr class="bg-brand-800/10 border-b border-slate-200">
            <th class="px-3 py-2 text-left font-semibold text-slate-600">Grupo</th>
            <th class="px-3 py-2 text-left font-semibold text-slate-600">Consideraciones</th>
            <th class="px-3 py-2 text-right font-semibold text-slate-600">N° EDL</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            ${criterioStats.map(c => `
              <tr class="hover:bg-slate-50 cursor-pointer" onclick="showPage('registros');document.getElementById('filter-coleccion').value='';document.getElementById('filter-region').value='';renderTable()">
                <td class="px-3 py-2.5 font-semibold text-slate-700 whitespace-nowrap">${c.grupo}</td>
                <td class="px-3 py-2.5 text-slate-600">${c.desc}</td>
                <td class="px-3 py-2.5 text-right font-bold text-slate-800 tabular-nums">${c.total || '—'}</td>
              </tr>`).join('')}
            <tr class="bg-brand-50 border-t-2 border-brand-200">
              <td class="px-3 py-2.5 font-bold text-brand-800" colspan="2">Total</td>
              <td class="px-3 py-2.5 text-right font-bold text-brand-800 tabular-nums text-sm">${totRow.total}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Tabla criterios detalle -->
      <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div class="bg-slate-700 text-white px-4 py-2.5">
          <div class="text-xs font-bold">Avance por Criterio · Consulta Previa</div>
        </div>
        <table class="w-full text-xs">
          <thead><tr class="bg-slate-50 border-b border-slate-200">
            <th class="px-3 py-2 text-left font-semibold text-slate-600">Criterio</th>
            <th class="px-3 py-2 text-right font-semibold text-slate-600">Total EDL</th>
            <th class="px-3 py-2 text-right font-semibold text-slate-600">En Proceso</th>
            <th class="px-3 py-2 text-right font-semibold text-slate-600">Conf. Verbal</th>
            <th class="px-3 py-2 text-right font-semibold text-slate-600">Aptos</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            ${criterioStats.map(c => {
              const pctApto = c.total ? Math.round(c.aptos/c.total*100) : 0;
              return `<tr class="hover:bg-slate-50">
                <td class="px-3 py-2.5 font-semibold text-slate-700">${c.criterio}</td>
                <td class="px-3 py-2.5 text-right tabular-nums text-slate-600">${c.total || '—'}</td>
                <td class="px-3 py-2.5 text-right tabular-nums text-blue-700">${c.proceso || '—'}</td>
                <td class="px-3 py-2.5 text-right tabular-nums text-green-700">${c.confVerb || '—'}</td>
                <td class="px-3 py-2.5 text-right tabular-nums font-semibold text-brand-700">${c.aptos || '—'}${c.total ? `<span class="text-slate-400 font-normal ml-0.5">(${pctApto}%)</span>` : ''}</td>
              </tr>`;
            }).join('')}
            <tr class="bg-slate-50 border-t-2 border-slate-200 font-bold">
              <td class="px-3 py-2.5 text-slate-700">Total</td>
              <td class="px-3 py-2.5 text-right text-slate-800 tabular-nums">${totRow.total}</td>
              <td class="px-3 py-2.5 text-right text-blue-800 tabular-nums">${totRow.proceso}</td>
              <td class="px-3 py-2.5 text-right text-green-800 tabular-nums">${totRow.confVerb}</td>
              <td class="px-3 py-2.5 text-right text-brand-800 tabular-nums">${totRow.aptos}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Avance del proceso de Consulta Previa -->
    <div class="bg-white border border-slate-200 rounded-xl overflow-hidden mb-4">
      <div class="bg-slate-800 text-white px-4 py-2.5 flex items-center justify-between">
        <div class="text-xs font-bold">Avance del proceso de Consulta Previa por EDL</div>
        <div class="flex gap-4 text-[10px] text-slate-300">
          <span>I+L = Confirmación verbal + formal</span>
          <span>I = Confirmación formal vía correo</span>
          <span>L = Negativa</span>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-xs">
          <thead><tr class="bg-slate-50 border-b border-slate-200">
            <th class="px-4 py-2.5 text-left font-semibold text-slate-600 min-w-[220px]">Seguimiento</th>
            <th class="px-3 py-2.5 text-right font-semibold text-slate-600">Cant. EDL</th>
            <th class="px-3 py-2.5 text-right font-semibold text-green-700">Conf. verbal a la dotación</th>
            <th class="px-3 py-2.5 text-right font-semibold text-blue-700">Conf. formal vía correo</th>
            <th class="px-3 py-2.5 text-right font-semibold text-amber-700">Pendiente conf. formal</th>
            <th class="px-3 py-2.5 text-right font-semibold text-red-700">Negativa verbal</th>
          </tr></thead>
          <tbody class="divide-y divide-slate-100">
            <tr class="hover:bg-slate-50 cursor-pointer" onclick="window._correoFilter='';showPage('correos')">
              <td class="px-4 py-3 font-medium text-slate-700">EDL que han atendido las llamadas</td>
              <td class="px-3 py-3 text-right font-bold tabular-nums text-slate-800">${atend.length}</td>
              <td class="px-3 py-3 text-right tabular-nums text-green-700 font-semibold">${confVerbTotal}</td>
              <td class="px-3 py-3 text-right tabular-nums text-blue-700 font-semibold">${confFormal}</td>
              <td class="px-3 py-3 text-right tabular-nums text-amber-700 font-semibold">${pendConfirm}</td>
              <td class="px-3 py-3 text-right tabular-nums text-red-700 font-semibold">${negVerb}</td>
            </tr>
            <tr class="hover:bg-slate-50 cursor-pointer" onclick="showPage('llamadas')">
              <td class="px-4 py-3 font-medium text-slate-700">EDL que no han atendido las llamadas</td>
              <td class="px-3 py-3 text-right font-bold tabular-nums text-slate-800">${noAtend.length}</td>
              <td class="px-3 py-3 text-right text-slate-300">—</td>
              <td class="px-3 py-3 text-right text-slate-300">—</td>
              <td class="px-3 py-3 text-right text-slate-300">—</td>
              <td class="px-3 py-3 text-right text-slate-300">—</td>
            </tr>
            <tr class="hover:bg-slate-50 cursor-pointer" onclick="showPage('llamadas')">
              <td class="px-4 py-3 font-medium text-slate-700">EDL pendientes de llamar</td>
              <td class="px-3 py-3 text-right font-bold tabular-nums text-amber-700">${pend.length}</td>
              <td class="px-3 py-3 text-right text-slate-300">—</td>
              <td class="px-3 py-3 text-right text-slate-300">—</td>
              <td class="px-3 py-3 text-right text-slate-300">—</td>
              <td class="px-3 py-3 text-right text-slate-300">—</td>
            </tr>
            <tr class="bg-slate-800 text-white font-bold">
              <td class="px-4 py-3">TOTAL</td>
              <td class="px-3 py-3 text-right tabular-nums text-base">${total}</td>
              <td class="px-3 py-3 text-right tabular-nums text-green-300">${confVerbTotal}</td>
              <td class="px-3 py-3 text-right tabular-nums text-blue-300">${confFormal}</td>
              <td class="px-3 py-3 text-right tabular-nums text-amber-300">${pendConfirm}</td>
              <td class="px-3 py-3 text-right tabular-nums text-red-300">${negVerb}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Mini KPIs visuales -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      ${[
        { label:'Contactados', val: atend.length, pct: total?Math.round(atend.length/total*100):0, color:'text-blue-700', bg:'bg-blue-50 border-blue-200' },
        { label:'Confirmaron dotación', val: confVerbTotal, pct: total?Math.round(confVerbTotal/total*100):0, color:'text-green-700', bg:'bg-green-50 border-green-200' },
        { label:'Correo confirmado', val: confFormal, pct: total?Math.round(confFormal/total*100):0, color:'text-brand-700', bg:'bg-brand-50 border-brand-200' },
        { label:'Aptos para distribución', val: totRow.aptos, pct: total?Math.round(totRow.aptos/total*100):0, color:'text-violet-700', bg:'bg-violet-50 border-violet-200' },
      ].map(k => `<div class="border rounded-xl p-4 ${k.bg}">
        <div class="text-2xl font-bold ${k.color} tabular-nums">${k.val}</div>
        <div class="text-xs font-semibold text-slate-600 mt-0.5">${k.label}</div>
        <div class="mt-2">
          <div class="prog-track"><div class="prog-fill" style="width:${k.pct}%"></div></div>
          <div class="text-[10px] text-slate-500 mt-1 text-right">${k.pct}% del total</div>
        </div>
      </div>`).join('')}
    </div>
  `);
}

function _renderResumen() {
  const total = window.records.length;
  const ll    = window.records.filter(r => r.estado_llamada && r.estado_llamada !== 'Pendiente').length;
  const conf  = window.records.filter(r => r.confirmo_dotacion === 'Sí').length;
  const env   = window.records.filter(r => r.estado_envio_correo === 'Enviado').length;
  const resp  = window.records.filter(r => r.estado_respuesta_correo === 'Respondió').length;
  const apto  = window.records.filter(r => r.apto_dist == '1').length;

  _setHTML('rep-resumen-stats', [
    ['Total EDL registrados', total, 'text-slate-800'],
    ['Llamadas realizadas',   `${ll} (${total ? Math.round(ll/total*100) : 0}%)`,  'text-blue-700'],
    ['Confirmaron dotación',  `${conf} (${total ? Math.round(conf/total*100) : 0}%)`,'text-green-700'],
    ['Correos enviados',      `${env} (${total ? Math.round(env/total*100) : 0}%)`, 'text-violet-700'],
    ['Con respuesta',         `${resp} (${env ? Math.round(resp/env*100) : 0}%)`,   'text-green-700'],
    ['Aptos para distribución',apto, 'text-brand-700'],
  ].map(([l,v,cls]) => `<div class="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
    <span class="text-xs text-slate-600">${l}</span>
    <span class="text-sm font-bold ${cls}">${v}</span>
  </div>`).join(''));

  // Por colección
  const cols = [...new Set(window.records.map(r => r.coleccion).filter(Boolean))];
  _setHTML('rep-coleccion', cols.map(c => {
    const mine = window.records.filter(r => r.coleccion === c);
    const done = mine.filter(r => r.estado_llamada && r.estado_llamada !== 'Pendiente').length;
    const pct  = mine.length ? Math.round(done / mine.length * 100) : 0;
    return `<div><div class="flex justify-between mb-1">
      <span class="text-xs font-medium text-slate-700">${c}</span>
      <span class="text-xs text-slate-500">${done}/${mine.length} · ${pct}%</span>
    </div>${window.progressBar(pct)}</div>`;
  }).join(''));

  // Por región
  const regs = [...new Set(window.records.map(r => r.region).filter(Boolean))];
  _setHTML('rep-regiones', regs.map(reg => {
    const mine = window.records.filter(r => r.region === reg);
    const done = mine.filter(r => r.estado_llamada && r.estado_llamada !== 'Pendiente').length;
    const pct  = mine.length ? Math.round(done / mine.length * 100) : 0;
    return `<div class="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
      <div class="text-xs font-semibold text-slate-700 mb-1 truncate">${reg}</div>
      <div class="text-2xl font-bold text-slate-800">${mine.length}</div>
      <div class="text-[10px] text-slate-400 mb-2">EDL</div>
      ${window.progressBar(pct)}
    </div>`;
  }).join(''));
}

function _renderRepColabs() {
  const colabs = [...new Set(window.records.map(r => r.encargado).filter(Boolean))];
  _setHTML('rep-colabs-tbody', colabs.map(c => {
    const mine  = window.records.filter(r => r.encargado === c);
    const ll    = mine.filter(r => r.estado_llamada && r.estado_llamada !== 'Pendiente').length;
    const conf  = mine.filter(r => r.confirmo_dotacion === 'Sí').length;
    const env   = mine.filter(r => r.estado_envio_correo === 'Enviado').length;
    const apto  = mine.filter(r => r.apto_dist == '1').length;
    const pct   = mine.length ? Math.round(ll / mine.length * 100) : 0;
    return `<tr class="border-b border-slate-100 last:border-0">
      <td class="py-3 text-sm font-medium text-slate-800">${c}</td>
      <td class="py-3 text-center text-sm text-slate-600">${mine.length}</td>
      <td class="py-3 text-center text-sm text-slate-600">${ll}</td>
      <td class="py-3 text-center text-sm text-slate-600">${conf}</td>
      <td class="py-3 text-center text-sm text-slate-600">${env}</td>
      <td class="py-3 text-center text-sm text-slate-600">${apto}</td>
      <td class="py-3 min-w-32">${window.progressBar(pct)}</td>
    </tr>`;
  }).join('') || `<tr><td colspan="7" class="py-6 text-center text-xs text-slate-400">Sin datos</td></tr>`);
}

function _renderTrazabilidad() {
  const fUser   = document.getElementById('traza-filter-user')?.value  || '';
  const fFrom   = document.getElementById('traza-filter-from')?.value  || '';
  const fTo     = document.getElementById('traza-filter-to')?.value    || '';

  // Populate user filter
  const sel = document.getElementById('traza-filter-user');
  if (sel) {
    const cur = sel.value;
    const unames = [...new Map(window.auditLog.map(e => [e.userId, e.userName])).entries()];
    sel.innerHTML = `<option value="">Todos los usuarios</option>` +
      unames.map(([id, name]) => `<option value="${id}" ${cur==id?'selected':''}>${name}</option>`).join('');
  }

  const html = window.renderAuditTable({ user: fUser, from: fFrom, to: fTo });
  _setHTML('traza-content', html);
}

// Exponer para los filtros de trazabilidad
window.applyTrazaFilters = function() { _renderTrazabilidad(); };

// ── HELPERS ──────────────────────────────────────────────────
function _setTxt(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }
function _setHTML(id, v) { const el = document.getElementById(id); if (el) el.innerHTML = v; }
