// ============================================================
// panel.js — Panel lateral deslizante (detalle/edición)
// Deps: data.js, utils.js, audit.js, records.js
// ============================================================

window.currentRecordId = null;

// ── ABRIR / CERRAR ───────────────────────────────────────────
window.openPanel = function() {
  document.getElementById('panel-overlay').classList.remove('hidden');
  document.getElementById('detail-panel').classList.add('open');
};
window.closePanel = function() {
  document.getElementById('panel-overlay').classList.add('hidden');
  document.getElementById('detail-panel').classList.remove('open');
};

// ── TABS ─────────────────────────────────────────────────────
window.switchPanelTab = function(tab) {
  const tabs = ['info','llamada','correo','actualizacion','historial'];
  tabs.forEach(t => {
    document.getElementById('panel-tab-' + t)?.classList.toggle('hidden', t !== tab);
    const btn = document.getElementById('ptab-' + t);
    if (btn) btn.classList.toggle('active', t === tab);
  });
};

// ── NUEVO REGISTRO ───────────────────────────────────────────
window.openNewRecord = function() {
  if (!window.canDo('canCreateRecord')) { window.showToast('Sin permiso para crear registros', 'error'); return; }
  window.currentRecordId = null;
  document.getElementById('panel-title').textContent    = 'Nuevo Espacio de Lectura';
  document.getElementById('panel-subtitle').textContent = 'Completa la información del nuevo registro';
  document.getElementById('btn-delete-record').classList.add('hidden');
  _clearPanelForm();
  window.initUbigeoCascade();
  _applyRoleRestrictions();
  window.populateFilters();
  window.switchPanelTab('info');
  window.openPanel();
};

// ── ABRIR REGISTRO ───────────────────────────────────────────
window.openRecord = function(id) {
  const r = window.records.find(x => x.id === id);
  if (!r) return;
  window.currentRecordId = id;
  document.getElementById('panel-title').textContent    = r.nombre_edl || 'Espacio de Lectura';
  document.getElementById('panel-subtitle').textContent = `${r.codigo_edl || ''} · ${r.region || ''}, ${r.distrito || ''}`;
  document.getElementById('btn-delete-record').classList.toggle('hidden', !window.canDo('canDeleteRecord'));
  window.populateFilters();
  _fillPanelForm(r);
  _applyRoleRestrictions();
  // Renderizar historial
  document.getElementById('panel-tab-historial').innerHTML = window.renderHistorialHTML(id);
  window.switchPanelTab('llamada'); // por defecto abrir en llamada
  window.openPanel();
};

// ── APLICAR RESTRICCIONES DE ROL ────────────────────────────
function _applyRoleRestrictions() {
  // Info: deshabilitar si operador
  const infoFields = document.querySelectorAll('#panel-tab-info input, #panel-tab-info select, #panel-tab-info textarea');
  const canInfo = window.canDo('canEditInfo');
  infoFields.forEach(el => { el.disabled = !canInfo; });

  // Encargado: solo quien puede reasignar
  const encEl = document.getElementById('f-encargado');
  if (encEl) encEl.disabled = !window.canDo('canReassign');

  // Actualizacion: ocultar si operador
  const actTab = document.getElementById('ptab-actualizacion');
  if (actTab) actTab.classList.toggle('hidden', !window.canDo('canEditActualizacion'));
}

// ── LIMPIAR FORMULARIO ───────────────────────────────────────
function _clearPanelForm() {
  const ids = ['f-criterio','f-coleccion','f-codigo-edl','f-nombre-edl','f-codigo-gestor',
    'f-nombre-gestor','f-correo-contacto','f-region','f-provincia','f-distrito',
    'f-centro-poblado','f-unidad-medida','f-obs-dotacion',
    'f-fecha-envio-correo','f-fecha-respuesta-correo',
    'f-fecha-act-general','f-fecha-act-edl','f-fecha-act-rep','f-fecha-act-resp','f-fecha-act-med'];
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  document.getElementById('f-criterio-dist').value  = '1. Entidad pública';
  document.getElementById('f-encargado').value      = '';
  _setRadio('estado-llamada', 'Pendiente');
  _setRadio('confirmo-dotacion', '');
  _setRadio('req-formulario', 'No');
  _setRadio('apto-dist', '0');
  document.getElementById('f-estado-envio').value    = 'No enviado';
  document.getElementById('f-estado-respuesta').value = '';
  ['motivo-edl','motivo-eg','motivo-resp','motivo-med',
   'act-general','act-edl','act-rep-legal','act-responsable','act-mediador'].forEach(id => {
    const el = document.getElementById(id); if (el) el.checked = false;
  });
}

// ── LLENAR FORMULARIO CON DATOS ──────────────────────────────
function _fillPanelForm(r) {
  _setVal('f-criterio',       r.criterio);
  _setVal('f-coleccion',      r.coleccion);
  _setVal('f-codigo-edl',     r.codigo_edl);
  _setVal('f-nombre-edl',     r.nombre_edl);
  _setVal('f-codigo-gestor',  r.codigo_gestor);
  _setVal('f-nombre-gestor',  r.nombre_gestor);
  _setVal('f-correo-contacto',r.correo_contacto);
  window.initUbigeoCascade();
  window.ubigeoSetValues(r.region, r.provincia, r.distrito);
  _setVal('f-centro-poblado', r.centro_poblado);
  _setVal('f-unidad-medida',  r.unidad_medida);
  _setVal('f-criterio-dist',  r.criterio_dist);
  _setVal('f-encargado',      r.encargado);
  // Llamada
  _setRadio('estado-llamada',    r.estado_llamada || 'Pendiente');
  _setRadio('confirmo-dotacion', r.confirmo_dotacion || '');
  _setVal('f-obs-dotacion',      r.obs_dotacion);
  _setRadio('req-formulario',    r.req_formulario || 'No');
  ['edl','eg','resp','med'].forEach(k => {
    const el = document.getElementById('motivo-' + k);
    if (el) el.checked = (r.motivo_actualizacion || []).includes(k);
  });
  // Correo
  _setVal('f-estado-envio',         r.estado_envio_correo || 'No enviado');
  _setVal('f-fecha-envio-correo',   window.toInputDate(r.fecha_envio_correo));
  _setVal('f-estado-respuesta',     r.estado_respuesta_correo || '');
  _setVal('f-fecha-respuesta-correo', window.toInputDate(r.fecha_respuesta_correo));
  _setRadio('apto-dist',            String(r.apto_dist || '0'));
  _toggleCorreoFields(r.estado_envio_correo);
  // Actualizaciones
  ['general','edl','rep-legal','responsable','mediador'].forEach(k => {
    const field = k === 'rep-legal' ? 'rep_legal' : k === 'responsable' ? 'responsable' : k === 'mediador' ? 'mediador' : k;
    const cbId  = 'act-' + k;
    const recKey = 'act_' + field.replace('-','_');
    const dateKey = k === 'rep-legal' ? 'fecha_act_rep' : k === 'responsable' ? 'fecha_act_resp' : k === 'mediador' ? 'fecha_act_med' : 'fecha_act_' + k;
    const dateId  = k === 'rep-legal' ? 'f-fecha-act-rep' : k === 'responsable' ? 'f-fecha-act-resp' : k === 'mediador' ? 'f-fecha-act-med' : 'f-fecha-act-' + k;
    const cb = document.getElementById(cbId);
    if (cb) cb.checked = !!r[recKey];
    const di = document.getElementById(dateId);
    if (di) di.value = window.toInputDate(r[dateKey]);
  });
}

function _setVal(id, v) { const el = document.getElementById(id); if (el) el.value = v || ''; }
function _setRadio(name, val) {
  document.querySelectorAll(`input[name="${name}"]`).forEach(el => { el.checked = el.value === val; });
}

// ── TOGGLE CAMPOS CORREO ────────────────────────────────────
window._toggleCorreoFields = function(estado) {
  const showEnvio    = estado === 'Enviado';
  const showRespFecha = document.getElementById('f-estado-respuesta')?.value && showEnvio;
  document.getElementById('correo-enviado-fields')?.classList.toggle('hidden', !showEnvio);
  document.getElementById('correo-respuesta-fecha')?.classList.toggle('hidden', !showRespFecha);
};

// ── LEER FORMULARIO ─────────────────────────────────────────
function _readPanelForm() {
  const motivos = ['edl','eg','resp','med'].filter(k => document.getElementById('motivo-'+k)?.checked);
  return {
    criterio:         document.getElementById('f-criterio')?.value || '',
    coleccion:        document.getElementById('f-coleccion')?.value || '',
    codigo_edl:       document.getElementById('f-codigo-edl')?.value || '',
    nombre_edl:       document.getElementById('f-nombre-edl')?.value || '',
    codigo_gestor:    document.getElementById('f-codigo-gestor')?.value || '',
    nombre_gestor:    document.getElementById('f-nombre-gestor')?.value || '',
    correo_contacto:  document.getElementById('f-correo-contacto')?.value || '',
    region:           document.getElementById('f-region')?.value || '',
    provincia:        _getSelectText('f-provincia'),
    distrito:         _getSelectText('f-distrito'),
    centro_poblado:   document.getElementById('f-centro-poblado')?.value || '',
    unidad_medida:    document.getElementById('f-unidad-medida')?.value || '',
    criterio_dist:    document.getElementById('f-criterio-dist')?.value || '',
    encargado:        document.getElementById('f-encargado')?.value || '',
    // Llamada
    estado_llamada:       _getRadio('estado-llamada')    || 'Pendiente',
    confirmo_dotacion:    _getRadio('confirmo-dotacion') || '',
    obs_dotacion:         document.getElementById('f-obs-dotacion')?.value || '',
    req_formulario:       _getRadio('req-formulario')    || 'No',
    motivo_actualizacion: motivos,
    // Correo
    estado_envio_correo:    document.getElementById('f-estado-envio')?.value || 'No enviado',
    fecha_envio_correo:     document.getElementById('f-fecha-envio-correo')?.value || '',
    estado_respuesta_correo:document.getElementById('f-estado-respuesta')?.value || '',
    fecha_respuesta_correo: document.getElementById('f-fecha-respuesta-correo')?.value || '',
    apto_dist:              _getRadio('apto-dist') || '0',
    // Actualizaciones
    act_general:    document.getElementById('act-general')?.checked || false,
    fecha_act_general: document.getElementById('f-fecha-act-general')?.value || '',
    act_edl:        document.getElementById('act-edl')?.checked || false,
    fecha_act_edl:  document.getElementById('f-fecha-act-edl')?.value || '',
    act_rep_legal:  document.getElementById('act-rep-legal')?.checked || false,
    fecha_act_rep:  document.getElementById('f-fecha-act-rep')?.value || '',
    act_responsable:document.getElementById('act-responsable')?.checked || false,
    fecha_act_resp: document.getElementById('f-fecha-act-resp')?.value || '',
    act_mediador:   document.getElementById('act-mediador')?.checked || false,
    fecha_act_med:  document.getElementById('f-fecha-act-med')?.value || '',
  };
}

function _getRadio(name) {
  return document.querySelector(`input[name="${name}"]:checked`)?.value || '';
}

function _getSelectText(id) {
  const el = document.getElementById(id);
  if (!el || !el.value) return '';
  return el.selectedOptions[0]?.text || '';
}

// ── GUARDAR REGISTRO ─────────────────────────────────────────
window.saveRecord = function() {
  const data = _readPanelForm();
  const now  = new Date().toISOString();

  if (window.currentRecordId) {
    const idx = window.records.findIndex(r => r.id === window.currentRecordId);
    if (idx < 0) return;
    const oldRec = { ...window.records[idx] };
    const changes = window.diffRecords(oldRec, data);
    window.records[idx] = { ...window.records[idx], ...data, updated_at: now };
    window.logChange(window.currentRecordId, data.nombre_edl || oldRec.nombre_edl, changes);
  } else {
    const maxId  = window.records.length ? Math.max(...window.records.map(r => r.id))  : 0;
    const maxNum = window.records.length ? Math.max(...window.records.map(r => r.numero || 0)) : 0;
    const newRec = { ...window.emptyRecord(), ...data, id: maxId + 1, numero: maxNum + 1, created_at: now, updated_at: now };
    window.records.push(newRec);
    window.logChange(newRec.id, data.nombre_edl, [{ field:'_create', label:'Registro creado', oldVal:'—', newVal: data.nombre_edl || 'Nuevo registro' }]);
  }

  window.saveToStorage();
  window.closePanel();
  window.renderTable();
  if (window.currentUser?.role === 'operador') window.renderMisRegistros();
  window.showToast('Registro guardado correctamente');
};

// ── ELIMINAR REGISTRO ────────────────────────────────────────
window.deleteCurrentRecord = function() {
  if (!window.currentRecordId) return;
  if (!confirm('¿Eliminar este registro permanentemente? Esta acción no se puede deshacer.')) return;
  const r = window.records.find(x => x.id === window.currentRecordId);
  window.records = window.records.filter(x => x.id !== window.currentRecordId);
  window.logChange(window.currentRecordId, r?.nombre_edl || 'Registro', [{ field:'_delete', label:'Registro eliminado', oldVal: r?.nombre_edl || '—', newVal:'ELIMINADO' }]);
  window.saveToStorage();
  window.closePanel();
  window.renderTable();
  window.showToast('Registro eliminado', 'info');
};
