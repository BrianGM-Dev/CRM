// ============================================================
// audit.js — Trazabilidad: log de cambios, historial
// Deps: data.js, utils.js
// ============================================================

window.FIELD_LABELS = {
  // Info
  nombre_edl:        'Nombre del Espacio',
  codigo_edl:        'Código EDL',
  coleccion:         'Colección',
  criterio:          'Criterio',
  region:            'Región',
  provincia:         'Provincia',
  distrito:          'Distrito',
  centro_poblado:    'Centro Poblado',
  codigo_gestor:     'Código Gestor',
  nombre_gestor:     'Nombre del Gestor',
  correo_contacto:   'Correo de Contacto',
  unidad_medida:     'Unidad de Medida',
  criterio_dist:     'Criterio de Distribución',
  encargado:         'Encargado',
  // Llamada
  estado_llamada:        'Estado de Llamada',
  confirmo_dotacion:     'Confirmó Dotación',
  obs_dotacion:          'Observación Dotación',
  req_formulario:        'Requiere Formulario',
  motivo_actualizacion:  'Motivo de Actualización',
  // Correo
  estado_envio_correo:    'Estado Envío Correo',
  fecha_envio_correo:     'Fecha Envío Correo',
  estado_respuesta_correo:'Estado Respuesta Correo',
  fecha_respuesta_correo: 'Fecha Respuesta Correo',
  apto_dist:              'Apto para Distribución',
  // Actualizaciones
  act_general:    'Act. General',
  act_edl:        'Act. EDL',
  act_rep_legal:  'Act. Rep. Legal',
  act_responsable:'Act. Responsable',
  act_mediador:   'Act. Mediador',
  fecha_act_general: 'Fecha Act. General',
  fecha_act_edl:     'Fecha Act. EDL',
  fecha_act_rep:     'Fecha Act. Rep. Legal',
  fecha_act_resp:    'Fecha Act. Responsable',
  fecha_act_med:     'Fecha Act. Mediador',
};

// Campos que NO se incluyen en el diff
const SKIP_FIELDS = new Set(['id','numero','created_at','updated_at']);

// ── DIFF ────────────────────────────────────────────────────
window.diffRecords = function(oldRec, newRec) {
  const changes = [];
  const allKeys = new Set([...Object.keys(oldRec||{}), ...Object.keys(newRec||{})]);
  allKeys.forEach(field => {
    if (SKIP_FIELDS.has(field)) return;
    if (!window.FIELD_LABELS[field]) return;
    const oldVal = window.valDisplay(oldRec?.[field]);
    const newVal = window.valDisplay(newRec?.[field]);
    if (oldVal !== newVal) {
      changes.push({
        field,
        label: window.FIELD_LABELS[field],
        oldVal,
        newVal,
      });
    }
  });
  return changes;
};

// ── REGISTRAR CAMBIO ─────────────────────────────────────────
window.logChange = function(recordId, recordName, changes) {
  if (!changes.length) return;
  const u = window.currentUser;
  window.auditLog.unshift({
    id:        window.genId(),
    ts:        new Date().toISOString(),
    userId:    u?.id,
    userName:  u?.name || 'Sistema',
    userRole:  u?.role || '',
    recordId,
    recordName,
    changes,
  });
  // Guardar solo los últimos 500 registros
  if (window.auditLog.length > 500) window.auditLog = window.auditLog.slice(0, 500);
  window.saveToStorage();
};

// ── HISTORIAL DE UN REGISTRO ─────────────────────────────────
window.getRecordHistory = function(recordId) {
  return window.auditLog.filter(e => e.recordId === recordId);
};

// ── RENDERIZAR HISTORIAL (panel tab) ─────────────────────────
window.renderHistorialHTML = function(recordId) {
  const entries = window.getRecordHistory(recordId);
  if (!entries.length) {
    return `<div class="flex flex-col items-center justify-center py-12 text-slate-400">
      <svg class="w-10 h-10 mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      <p class="text-sm">Sin historial de cambios aún</p>
    </div>`;
  }
  return `<div class="space-y-0">
    ${entries.map(e => {
      const uc = window.avatarColor(e.userName);
      return `<div class="tl-item">
        <div class="flex items-start gap-2 mb-1.5">
          <div class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${uc}">
            ${window.avatarInitials(e.userName)}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-xs font-semibold text-slate-700">${e.userName}</span>
              ${window.roleBadge(e.userRole)}
              <span class="text-[10px] text-slate-400 ml-auto">${window.formatDateTime(e.ts)}</span>
            </div>
            <div class="mt-1.5 space-y-1">
              ${e.changes.map(c => `
                <div class="text-xs bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5">
                  <span class="font-semibold text-slate-600">${c.label}:</span>
                  <span class="text-slate-500 line-through mx-1">${c.oldVal}</span>
                  <svg class="w-3 h-3 inline text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                  <span class="text-slate-800 font-medium ml-1">${c.newVal}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>`;
    }).join('')}
  </div>`;
};

// ── RENDERIZAR LOG COMPLETO (reportes) ───────────────────────
window.renderAuditTable = function(filters = {}) {
  let entries = [...window.auditLog];

  if (filters.user)     entries = entries.filter(e => e.userId == filters.user);
  if (filters.recordId) entries = entries.filter(e => e.recordId == filters.recordId);
  if (filters.from)     entries = entries.filter(e => e.ts >= filters.from);
  if (filters.to)       entries = entries.filter(e => e.ts <= filters.to + 'T23:59:59');

  if (!entries.length) {
    return `<div class="text-center py-10 text-sm text-slate-400">No hay registros de actividad con los filtros seleccionados</div>`;
  }

  return `<table class="w-full text-sm">
    <thead><tr class="border-b border-slate-200 bg-slate-50">
      <th class="text-left text-xs font-semibold text-slate-500 px-4 py-2.5">Fecha y Hora</th>
      <th class="text-left text-xs font-semibold text-slate-500 px-3 py-2.5">Usuario</th>
      <th class="text-left text-xs font-semibold text-slate-500 px-3 py-2.5">Espacio de Lectura</th>
      <th class="text-left text-xs font-semibold text-slate-500 px-3 py-2.5">Cambios</th>
    </tr></thead>
    <tbody class="divide-y divide-slate-100">
      ${entries.map(e => `
        <tr class="hover:bg-slate-50">
          <td class="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">${window.formatDateTime(e.ts)}</td>
          <td class="px-3 py-3">
            <div class="flex items-center gap-1.5">
              <div class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${window.avatarColor(e.userName)}">${window.avatarInitials(e.userName)}</div>
              <span class="text-xs font-medium text-slate-700">${e.userName}</span>
            </div>
          </td>
          <td class="px-3 py-3 text-xs text-slate-700 font-medium">${e.recordName||'—'}</td>
          <td class="px-3 py-3">
            <div class="space-y-0.5">
              ${e.changes.map(c => `
                <div class="text-[10px] text-slate-600">
                  <span class="font-semibold">${c.label}:</span>
                  <span class="text-slate-400 line-through mx-1">${c.oldVal}</span>→
                  <span class="font-medium ml-1 text-slate-800">${c.newVal}</span>
                </div>
              `).join('')}
            </div>
          </td>
        </tr>
      `).join('')}
    </tbody>
  </table>`;
};
