// ============================================================
// records.js — CRUD, filtrado y tabla de registros
// Deps: data.js, utils.js, audit.js
// ============================================================

window.currentPage = 1;
window.PAGE_SIZE   = 20;
window.currentView = 'list'; // 'list' | 'kanban'

// ── TOGGLE VISTA ─────────────────────────────────────────────
window.setView = function(view) {
  window.currentView = view;
  document.getElementById('view-list')?.classList.toggle('hidden', view !== 'list');
  document.getElementById('view-kanban')?.classList.toggle('hidden', view !== 'kanban');
  document.getElementById('view-btn-list')?.classList.toggle('bg-white','shadow-sm', view === 'list');
  document.getElementById('view-btn-kanban')?.classList.toggle('bg-white','shadow-sm', view === 'kanban');
  // Highlight activo
  ['list','kanban'].forEach(v => {
    const btn = document.getElementById('view-btn-' + v);
    if (!btn) return;
    btn.classList.toggle('bg-white',    v === view);
    btn.classList.toggle('shadow-sm',   v === view);
    btn.classList.toggle('text-brand-700', v === view);
    btn.classList.toggle('font-semibold',  v === view);
    btn.classList.toggle('text-slate-500', v !== view);
  });
  if (view === 'kanban') window.renderKanban();
  else window.renderTable();
};

function _kanbanStage(r) {
  if (r.apto_dist == '1' || r.estado_respuesta_correo === 'Respondió') return 'apto';
  if (r.estado_envio_correo === 'Enviado') return 'correo-env';
  if (r.confirmo_dotacion === 'Sí') return 'confirmado';
  if (r.estado_llamada === 'Contestó') return 'contactado';
  if (r.estado_llamada === 'No contestó' || r.estado_llamada === 'No existe') return 'no-contactado';
  return 'por-llamar';
}

window.renderKanban = function() {
  const container = document.getElementById('view-kanban');
  if (!container) return;
  const encFilt = document.getElementById('filter-encargado')?.value || '';
  const search  = (document.getElementById('search-input')?.value || '').toLowerCase();
  let base = [...window.records];
  if (!window.canDo('seeAllRecords') && window.currentUser?.encargado)
    base = base.filter(r => r.encargado === window.currentUser.encargado);
  if (encFilt) base = base.filter(r => r.encargado === encFilt);
  if (search)  base = base.filter(r => [r.nombre_edl, r.codigo_edl, r.distrito, r.encargado].join(' ').toLowerCase().includes(search));

  const cols = {};
  KANBAN_COLS.forEach(c => { cols[c.id] = []; });
  base.forEach(r => { const s = _kanbanStage(r); if (cols[s]) cols[s].push(r); });

  const totalFiltered = base.length;

  container.innerHTML = `
    <div class="mb-3 flex items-center gap-2">
      <span class="text-xs text-slate-500">${totalFiltered} registros en el tablero</span>
      <span class="text-slate-300">·</span>
      <span class="text-xs text-slate-400">Arrastra las tarjetas entre columnas para cambiar su estado</span>
    </div>
    <div class="flex gap-3 overflow-x-auto pb-6" style="min-height:68vh">
      ${KANBAN_COLS.map(col => `
        <div class="flex-shrink-0 w-[220px] flex flex-col">
          <div class="flex flex-col h-full rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
            <div class="border-t-[3px] ${col.border} px-3 pt-3 pb-2.5 flex items-center justify-between">
              <div>
                <div class="text-xs font-bold text-slate-700">${col.title}</div>
                <div class="text-[10px] text-slate-400 mt-0.5">${col.hint}</div>
              </div>
              <span class="text-[11px] font-bold tabular-nums ${cols[col.id].length > 0 ? col.countCls : 'bg-slate-100 text-slate-400'} px-2 py-0.5 rounded-full min-w-[22px] text-center">
                ${cols[col.id].length}
              </span>
            </div>
            <div class="kanban-col flex-1 overflow-y-auto p-2 space-y-2 bg-slate-50/60"
              style="max-height:62vh"
              data-col="${col.id}"
              ondragover="event.preventDefault();document.querySelectorAll('.kanban-col').forEach(c=>c.classList.remove('drag-over'));this.classList.add('drag-over')"
              ondragleave="this.classList.remove('drag-over')"
              ondrop="handleKanbanDrop(event,'${col.id}')">
              ${cols[col.id].length === 0
                ? `<div class="flex flex-col items-center justify-center py-8 text-slate-400 border-2 border-dashed border-slate-200 rounded-lg mt-1">
                    <svg class="w-6 h-6 mb-1.5 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4v16m8-8H4"/></svg>
                    <span class="text-[10px]">Arrastra aquí</span>
                   </div>`
                : cols[col.id].map(r => _kanbanCard(r, col)).join('')}
            </div>
          </div>
        </div>`).join('')}
    </div>`;
};

// Drag-and-drop: mover tarjeta entre columnas
window.handleKanbanDrop = function(event, colId) {
  event.preventDefault();
  document.querySelectorAll('.kanban-col').forEach(c => c.classList.remove('drag-over'));
  const recordId = parseInt(event.dataTransfer.getData('recordId'));
  if (!recordId) return;
  const idx = window.records.findIndex(r => r.id === recordId);
  if (idx < 0) return;
  const oldRec = { ...window.records[idx] };
  const transitions = {
    'por-llamar':    { estado_llamada: 'Pendiente', confirmo_dotacion: '', estado_envio_correo: 'No enviado', apto_dist: '0' },
    'no-contactado': { estado_llamada: 'No contestó' },
    'contactado':    { estado_llamada: 'Contestó', confirmo_dotacion: '' },
    'confirmado':    { estado_llamada: 'Contestó', confirmo_dotacion: 'Sí' },
    'correo-env':    { estado_llamada: 'Contestó', confirmo_dotacion: 'Sí', estado_envio_correo: 'Enviado' },
    'apto':          { apto_dist: '1', estado_llamada: 'Contestó' },
  };
  const update = transitions[colId];
  if (!update) return;
  window.records[idx] = { ...window.records[idx], ...update, updated_at: new Date().toISOString() };
  const changes = window.diffRecords(oldRec, window.records[idx]);
  window.logChange(recordId, window.records[idx].nombre_edl, changes);
  window.saveToStorage();
  window.renderKanban();
  window.showToast(`Movido a "${KANBAN_COLS.find(c=>c.id===colId)?.title||colId}"`);
};

// Columnas con metadatos extra
const KANBAN_COLS = [
  { id:'por-llamar',    title:'Por Llamar',       hint:'Sin contactar',       color:'bg-amber-400',   border:'border-t-amber-400',   countCls:'bg-amber-100 text-amber-700' },
  { id:'no-contactado', title:'No Contactado',    hint:'No contestó / No existe', color:'bg-red-400', border:'border-t-red-400',     countCls:'bg-red-100 text-red-700'    },
  { id:'contactado',    title:'Contactado',       hint:'Llamada exitosa',     color:'bg-blue-400',    border:'border-t-blue-400',    countCls:'bg-blue-100 text-blue-700'  },
  { id:'confirmado',    title:'Confirmó Dotación',hint:'Acepta la dotación',  color:'bg-green-500',   border:'border-t-green-500',   countCls:'bg-green-100 text-green-700'},
  { id:'correo-env',    title:'Correo Enviado',   hint:'Pendiente de respuesta',color:'bg-violet-500',border:'border-t-violet-500',  countCls:'bg-violet-100 text-violet-700'},
  { id:'apto',          title:'Apto / Completo',  hint:'Listo para distribución',color:'bg-brand-600',border:'border-t-brand-600',  countCls:'bg-brand-100 text-brand-700'},
];

function _kanbanCard(r, col) {
  const uc = window.avatarColor(r.encargado || '?');
  const actionBtns = {
    'por-llamar':    `<button onclick="event.stopPropagation();openRecord(${r.id});switchPanelTab('llamada')" class="w-full mt-2 text-[10px] bg-amber-500 hover:bg-amber-600 text-white py-1.5 rounded-lg font-semibold">📞 Registrar llamada</button>`,
    'no-contactado': `<button onclick="event.stopPropagation();openRecord(${r.id});switchPanelTab('llamada')" class="w-full mt-2 text-[10px] bg-slate-600 hover:bg-slate-700 text-white py-1.5 rounded-lg font-semibold">🔁 Reintentar</button>`,
    'contactado':    `<button onclick="event.stopPropagation();openRecord(${r.id});switchPanelTab('llamada')" class="w-full mt-2 text-[10px] bg-blue-500 hover:bg-blue-600 text-white py-1.5 rounded-lg font-semibold">✅ Confirmar dotación</button>`,
    'confirmado':    `<button onclick="event.stopPropagation();openRecord(${r.id});switchPanelTab('correo')"  class="w-full mt-2 text-[10px] bg-violet-600 hover:bg-violet-700 text-white py-1.5 rounded-lg font-semibold">✉️ Enviar correo</button>`,
    'correo-env':    `<button onclick="event.stopPropagation();openRecord(${r.id});switchPanelTab('correo')"  class="w-full mt-2 text-[10px] bg-green-600 hover:bg-green-700 text-white py-1.5 rounded-lg font-semibold">📩 Registrar respuesta</button>`,
    'apto':          ``,
  };
  const now = Date.now();
  const isNew = r.updated_at && (now - new Date(r.updated_at).getTime()) < 24*3600*1000;

  return `<div class="kanban-card bg-white rounded-xl border border-slate-200 p-3 group"
      draggable="true"
      ondragstart="event.dataTransfer.setData('recordId','${r.id}');this.classList.add('dragging')"
      ondragend="this.classList.remove('dragging')"
      onclick="openRecord(${r.id})">
    <div class="flex items-start justify-between gap-1 mb-2">
      <div class="min-w-0 flex-1">
        <div class="text-xs font-semibold text-slate-800 leading-tight group-hover:text-brand-700 transition-colors">
          ${r.nombre_edl || 'Sin nombre'}${isNew ? '<span class="upd-dot ml-1"></span>' : ''}
        </div>
        <div class="text-[10px] font-mono text-slate-400 mt-0.5">${r.codigo_edl || '—'}</div>
      </div>
      <svg class="w-3 h-3 text-slate-300 flex-shrink-0 mt-0.5 group-hover:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8h16M4 16h16"/>
      </svg>
    </div>
    <div class="flex items-center gap-1 text-[10px] text-slate-400 mb-2">
      <svg class="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
      <span class="truncate">${[r.region, r.distrito].filter(Boolean).join(', ') || '—'}</span>
    </div>
    ${r.obs_dotacion
      ? `<div class="text-[10px] text-slate-500 bg-slate-50 rounded-md px-2 py-1 mb-2 italic line-clamp-2">"${r.obs_dotacion}"</div>`
      : ''}
    <div class="flex items-center justify-between">
      <div class="text-[10px] text-slate-400 truncate max-w-[120px]">${r.nombre_gestor ? '🏛 ' + r.nombre_gestor : ''}</div>
      ${r.encargado
        ? `<div class="flex items-center gap-1">
             <div class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${uc}" title="${r.encargado}">${window.avatarInitials(r.encargado)}</div>
           </div>`
        : `<span class="text-[10px] text-red-400 font-medium">Sin asignar</span>`}
    </div>
    ${actionBtns[col.id] || ''}
  </div>`;
}

// ── UPDATE FILTER CHIPS ──────────────────────────────────────
window.updateFilterChips = function() {
  const filterIds = ['filter-encargado','filter-estado-llamada','filter-region','filter-coleccion','filter-est-correo'];
  let activeCount = 0;
  filterIds.forEach(id => {
    const el  = document.getElementById(id);
    const chip = el?.closest('.filter-chip');
    if (!el) return;
    const isActive = !!el.value;
    if (isActive) activeCount++;
    chip?.classList.toggle('active', isActive);
  });
  const badge = document.getElementById('filters-badge');
  const clearBtn = document.getElementById('btn-clear-filters');
  if (badge)   { badge.classList.toggle('hidden', activeCount === 0); badge.querySelector('span')?.textContent !== undefined && (badge.querySelector('span').textContent = activeCount + (activeCount === 1 ? ' filtro' : ' filtros')); }
  if (clearBtn) clearBtn.classList.toggle('hidden', activeCount === 0);
};

// ── FILTROS ACTIVOS ─────────────────────────────────────────
window.getFilteredRecords = function() {
  const search     = (document.getElementById('search-input')?.value || '').toLowerCase();
  const encargado  = document.getElementById('filter-encargado')?.value || '';
  const estLlamada = document.getElementById('filter-estado-llamada')?.value || '';
  const region     = document.getElementById('filter-region')?.value || '';
  const coleccion  = document.getElementById('filter-coleccion')?.value || '';
  const estCorreo  = document.getElementById('filter-est-correo')?.value || '';

  let base = [...window.records];

  // Operadores solo ven sus asignados
  if (!window.canDo('seeAllRecords') && window.currentUser) {
    base = base.filter(r => r.encargado === window.currentUser.encargado);
  }

  return base.filter(r => {
    const hay = [r.nombre_edl, r.codigo_edl, r.distrito, r.nombre_gestor, r.encargado, r.correo_contacto].join(' ').toLowerCase();
    return (!search     || hay.includes(search))
        && (!encargado  || r.encargado === encargado)
        && (!estLlamada || r.estado_llamada === estLlamada)
        && (!region     || r.region === region)
        && (!coleccion  || r.coleccion === coleccion)
        && (!estCorreo  || r.estado_envio_correo === estCorreo || r.estado_respuesta_correo === estCorreo);
  });
};

// ── POPULAR SELECTS ─────────────────────────────────────────
window.populateFilters = function() {
  const enc  = [...new Set(window.records.map(r => r.encargado).filter(Boolean))];
  const regs = window.UBIGEO_DEPTS || [...new Set(window.records.map(r => r.region).filter(Boolean))];
  const cols = [...new Set(window.records.map(r => r.coleccion).filter(Boolean))];
  _fillSelect('filter-encargado',  enc,  'Todos los encargados');
  _fillSelect('filter-region',     regs, 'Todas las regiones');
  _fillSelect('filter-coleccion',  cols, 'Todas las colecciones');

  // También popula el select del panel
  const pEnc = document.getElementById('f-encargado');
  if (pEnc) {
    const cur = pEnc.value;
    pEnc.innerHTML = '<option value="">Sin asignar</option>';
    window.colaboradores.forEach(c => {
      const o = document.createElement('option');
      o.value = c; o.textContent = c;
      pEnc.appendChild(o);
    });
    pEnc.value = cur;
  }
  // select en llamadas
  _fillSelect('filter-llamadas-enc', enc, 'Todos');
};

function _fillSelect(id, options, placeholder) {
  const el = document.getElementById(id);
  if (!el) return;
  const cur = el.value;
  el.innerHTML = `<option value="">${placeholder}</option>`;
  options.forEach(o => { const opt = document.createElement('option'); opt.value = o; opt.textContent = o; el.appendChild(opt); });
  if (cur && options.includes(cur)) el.value = cur;
}

window.clearFilters = function() {
  ['search-input','filter-encargado','filter-estado-llamada','filter-region','filter-coleccion','filter-est-correo'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  window.currentPage = 1;
  window.updateFilterChips();
  if (window.currentView === 'kanban') window.renderKanban();
  else window.renderTable();
};

// ── RENDER TABLA ─────────────────────────────────────────────
window.renderTable = function() {
  const filtered   = window.getFilteredRecords();
  const total      = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / window.PAGE_SIZE));
  if (window.currentPage > totalPages) window.currentPage = totalPages;
  const start    = (window.currentPage - 1) * window.PAGE_SIZE;
  const pageData = filtered.slice(start, start + window.PAGE_SIZE);

  const stats = document.getElementById('table-stats');
  if (stats) stats.textContent = `${total} registro${total !== 1 ? 's' : ''} encontrado${total !== 1 ? 's' : ''}`;

  const pInfo = document.getElementById('page-info');
  if (pInfo) pInfo.textContent = `Página ${window.currentPage} de ${totalPages} · ${total} registros`;

  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  if (btnPrev) btnPrev.disabled = window.currentPage <= 1;
  if (btnNext) btnNext.disabled = window.currentPage >= totalPages;

  // Actualizar contador sidebar
  const sc = document.getElementById('sidebar-count');
  if (sc) sc.textContent = window.records.length;

  const tbody = document.getElementById('registros-tbody');
  if (!tbody) return;

  const now = Date.now();
  tbody.innerHTML = pageData.map(r => {
    const recientementeActualizado = r.updated_at && (now - new Date(r.updated_at).getTime()) < 24 * 3600 * 1000;
    const dot = recientementeActualizado ? `<span class="upd-dot" title="Actualizado recientemente"></span>` : '';

    return `<tr onclick="openRecord(${r.id})">
      <td class="px-4 py-3 text-xs text-slate-400 font-mono">${r.numero}</td>
      <td class="px-3 py-3 text-xs font-mono text-slate-500 whitespace-nowrap">${r.codigo_edl || '—'}</td>
      <td class="px-3 py-3 max-w-[200px]">
        <div class="text-sm font-medium text-slate-800 truncate">${r.nombre_edl || 'Sin nombre'}${dot}</div>
        <div class="text-[10px] text-slate-400">${r.coleccion || ''}</div>
      </td>
      <td class="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">
        ${r.region || '—'}<br><span class="text-slate-400">${r.distrito || ''}</span>
      </td>
      <td class="px-3 py-3 text-xs text-slate-600 max-w-[140px] truncate" title="${r.nombre_gestor || ''}">${r.nombre_gestor || '—'}</td>
      <td class="px-3 py-3">
        ${r.encargado
          ? `<span class="inline-flex text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">${r.encargado}</span>`
          : `<span class="text-xs text-red-400 font-medium">Sin asignar</span>`}
      </td>
      <td class="px-3 py-3">${window.llamadaBadge(r.estado_llamada)}</td>
      <td class="px-3 py-3 text-xs">
        ${r.confirmo_dotacion === 'Sí' ? '<span class="text-green-600 font-semibold">✓ Sí</span>'
          : r.confirmo_dotacion === 'No' ? '<span class="text-red-500">✗ No</span>'
          : '<span class="text-slate-300">—</span>'}
      </td>
      <td class="px-3 py-3">${window.correoBadge(r.estado_envio_correo === 'Enviado' ? (r.estado_respuesta_correo || 'Enviado') : r.estado_envio_correo)}</td>
      <td class="px-3 py-3 text-center">
        ${r.apto_dist == '1' ? '<span class="text-green-600 font-bold text-sm">✓</span>' : '<span class="text-slate-300 text-xs">—</span>'}
      </td>
      <td class="px-3 py-3">
        <button onclick="event.stopPropagation();openRecord(${r.id})" class="text-[10px] text-brand-600 hover:text-brand-700 font-medium px-2 py-1 rounded hover:bg-brand-50">
          Editar
        </button>
      </td>
    </tr>`;
  }).join('');
};

// ── RENDER MIS REGISTROS (operador) ─────────────────────────
window.renderMisRegistros = function() {
  const container = document.getElementById('mis-registros-list');
  if (!container) return;
  const mine = window.records.filter(r => r.encargado === window.currentUser?.encargado);
  const pendiente = mine.filter(r => !r.estado_llamada || r.estado_llamada === 'Pendiente' || r.estado_llamada === 'No contestó');
  const done      = mine.filter(r => r.estado_llamada === 'Contestó' || r.estado_llamada === 'No existe');

  container.innerHTML = `
    <div class="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div class="bg-white border border-slate-200 rounded-xl p-4 text-center">
        <div class="text-2xl font-bold text-slate-800">${mine.length}</div>
        <div class="text-xs text-slate-500 mt-0.5">Asignados</div>
      </div>
      <div class="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
        <div class="text-2xl font-bold text-amber-700">${pendiente.length}</div>
        <div class="text-xs text-amber-600 mt-0.5">Pendientes</div>
      </div>
      <div class="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
        <div class="text-2xl font-bold text-green-700">${done.length}</div>
        <div class="text-xs text-green-600 mt-0.5">Contactados</div>
      </div>
    </div>
    <div class="space-y-2">
      <div class="text-xs font-semibold text-amber-700 uppercase tracking-wide px-1 mb-2">
        Pendientes de llamada (${pendiente.length})
      </div>
      ${pendiente.map(r => _misRegistrosCard(r, true)).join('') || `<p class="text-xs text-slate-400 text-center py-4">¡Sin pendientes! 🎉</p>`}
      ${done.length ? `<div class="text-xs font-semibold text-slate-400 uppercase tracking-wide px-1 mt-4 mb-2">Contactados (${done.length})</div>
        ${done.map(r => _misRegistrosCard(r, false)).join('')}` : ''}
    </div>`;
};

function _misRegistrosCard(r, isPending) {
  return `<div onclick="openRecord(${r.id})" class="bg-white border ${isPending ? 'border-amber-200' : 'border-slate-200'} rounded-xl p-4 cursor-pointer hover:shadow-sm transition-shadow">
    <div class="flex items-start justify-between gap-3">
      <div class="flex-1 min-w-0">
        <div class="font-medium text-sm text-slate-800 truncate">${r.nombre_edl || 'Sin nombre'}</div>
        <div class="text-xs text-slate-400 mt-0.5">${r.codigo_edl || ''} · ${r.region || ''}, ${r.distrito || ''}</div>
        ${r.correo_contacto ? `<div class="text-xs text-slate-500 mt-0.5">📧 ${r.correo_contacto}</div>` : ''}
      </div>
      <div class="flex flex-col items-end gap-1.5">
        ${window.llamadaBadge(r.estado_llamada)}
        ${r.estado_envio_correo === 'Enviado' ? window.correoBadge(r.estado_respuesta_correo || 'Enviado') : ''}
      </div>
    </div>
    ${isPending ? `<div class="mt-3 flex gap-2">
      <button onclick="event.stopPropagation();openRecord(${r.id});switchPanelTab('llamada')"
        class="flex-1 text-xs bg-brand-600 hover:bg-brand-700 text-white py-1.5 rounded-lg font-medium transition-colors">
        Registrar llamada
      </button>
    </div>` : `<div class="mt-2 text-[10px] text-slate-400">Actualizado: ${window.formatDateTime(r.updated_at)}</div>`}
  </div>`;
}

window.changePage = function(dir) {
  window.currentPage += dir;
  window.renderTable();
};

// ── EXPORTAR CSV ─────────────────────────────────────────────
window.exportRecordsCSV = function() {
  const filtered = window.getFilteredRecords();
  const cols = ['numero','codigo_edl','nombre_edl','region','provincia','distrito','nombre_gestor','correo_contacto','encargado','estado_llamada','confirmo_dotacion','obs_dotacion','estado_envio_correo','fecha_envio_correo','estado_respuesta_correo','fecha_respuesta_correo','apto_dist'];
  const rows = filtered.map(r => Object.fromEntries(cols.map(c => [c, r[c] ?? ''])));
  window.exportCSV(`EDL_export_${new Date().toISOString().slice(0,10)}.csv`, rows);
};
