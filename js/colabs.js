// ============================================================
// colabs.js — Gestión de colaboradores y usuarios del sistema
// Deps: data.js, utils.js, audit.js
// ============================================================

// ── COLABORADORES ───────────────────────────────────────────
window.renderColaboradores = function() {
  const listEl  = document.getElementById('colab-list');
  const statsEl = document.getElementById('colab-stats');
  if (!listEl) return;

  listEl.innerHTML = window.colaboradores.map(c => {
    const cnt  = window.records.filter(r => r.encargado === c).length;
    const done = window.records.filter(r => r.encargado === c && r.estado_llamada && r.estado_llamada !== 'Pendiente').length;
    const pct  = cnt ? Math.round(done / cnt * 100) : 0;
    const uc   = window.avatarColor(c);
    return `<div class="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2.5 gap-3">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${uc}">${window.avatarInitials(c)}</div>
        <div class="min-w-0">
          <div class="text-sm font-medium text-slate-700 truncate">${c}</div>
          <div class="text-[10px] text-slate-400">${done}/${cnt} llamadas · ${pct}%</div>
        </div>
      </div>
      ${window.canDo('canManageUsers') ? `<button onclick="removeColaborador('${c}')" class="text-xs text-red-400 hover:text-red-600 flex-shrink-0">Eliminar</button>` : ''}
    </div>`;
  }).join('') || `<p class="text-xs text-slate-400 text-center py-4">Sin colaboradores registrados</p>`;

  if (!statsEl) return;
  statsEl.innerHTML = window.colaboradores.map(c => {
    const mine     = window.records.filter(r => r.encargado === c);
    const done     = mine.filter(r => r.estado_llamada && r.estado_llamada !== 'Pendiente').length;
    const conf     = mine.filter(r => r.confirmo_dotacion === 'Sí').length;
    const corrEnv  = mine.filter(r => r.estado_envio_correo === 'Enviado').length;
    const aptos    = mine.filter(r => r.apto_dist == '1').length;
    const pct      = mine.length ? Math.round(done / mine.length * 100) : 0;
    return `<tr class="border-b border-slate-100 last:border-0">
      <td class="py-2.5 text-sm font-medium text-slate-700">${c}</td>
      <td class="py-2.5 text-center text-sm text-slate-600">${mine.length}</td>
      <td class="py-2.5 text-center text-sm text-slate-600">${done}</td>
      <td class="py-2.5 text-center text-sm text-slate-600">${conf}</td>
      <td class="py-2.5 text-center text-sm text-slate-600">${corrEnv}</td>
      <td class="py-2.5 text-center text-sm text-slate-600">${aptos}</td>
      <td class="py-2.5 min-w-28">${window.progressBar(pct)}</td>
    </tr>`;
  }).join('');
};

window.addColaborador = function() {
  const inp = document.getElementById('new-colab-nombre');
  const nombre = inp?.value.trim();
  if (!nombre) return;
  if (!window.colaboradores.includes(nombre)) {
    window.colaboradores.push(nombre);
    window.saveToStorage();
    window.showToast(`Colaborador "${nombre}" agregado`);
  }
  if (inp) inp.value = '';
  window.renderColaboradores();
  window.populateFilters();
};

window.removeColaborador = function(nombre) {
  if (!confirm(`¿Eliminar a "${nombre}" del equipo? Los registros asignados a este colaborador quedarán sin asignar.`)) return;
  window.colaboradores = window.colaboradores.filter(c => c !== nombre);
  window.saveToStorage();
  window.renderColaboradores();
  window.populateFilters();
  window.showToast(`Colaborador "${nombre}" eliminado`, 'info');
};

// ── USUARIOS DEL SISTEMA ────────────────────────────────────
window.renderUsers = function() {
  const tbody = document.getElementById('users-tbody');
  if (!tbody) return;
  tbody.innerHTML = window.users.map(u => {
    const uc = window.avatarColor(u.name);
    return `<tr class="border-b border-slate-100 last:border-0 hover:bg-slate-50">
      <td class="px-4 py-3">
        <div class="flex items-center gap-2.5">
          <div class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${uc}">${window.avatarInitials(u.name)}</div>
          <div>
            <div class="text-sm font-medium text-slate-700">${u.name}</div>
            <div class="text-[10px] text-slate-400 font-mono">${u.username}</div>
          </div>
        </div>
      </td>
      <td class="px-3 py-3">${window.roleBadge(u.role)}</td>
      <td class="px-3 py-3 text-xs text-slate-600">${u.encargado || '—'}</td>
      <td class="px-3 py-3">
        <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full ${u.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
          ${u.activo ? 'Activo' : 'Inactivo'}
        </span>
      </td>
      <td class="px-3 py-3 text-right">
        <button onclick="toggleUserActive(${u.id})" class="text-xs text-slate-500 hover:text-slate-700 px-2 py-1 rounded hover:bg-slate-100">
          ${u.activo ? 'Desactivar' : 'Activar'}
        </button>
        <button onclick="openEditUser(${u.id})" class="text-xs text-brand-600 hover:text-brand-700 px-2 py-1 rounded hover:bg-brand-50 ml-1">
          Editar
        </button>
      </td>
    </tr>`;
  }).join('');
};

window.toggleUserActive = function(id) {
  const u = window.users.find(x => x.id === id);
  if (!u) return;
  if (u.id === window.currentUser?.id) { window.showToast('No puedes desactivar tu propia cuenta', 'error'); return; }
  u.activo = !u.activo;
  window.saveToStorage();
  window.renderUsers();
  window.showToast(`Usuario ${u.activo ? 'activado' : 'desactivado'}`);
};

window.openEditUser = function(id) {
  const u = id ? window.users.find(x => x.id === id) : null;
  document.getElementById('uf-id').value       = u?.id || '';
  document.getElementById('uf-name').value     = u?.name || '';
  document.getElementById('uf-username').value = u?.username || '';
  document.getElementById('uf-password').value = '';
  document.getElementById('uf-role').value     = u?.role || 'operador';
  document.getElementById('uf-encargado').value= u?.encargado || '';
  document.getElementById('user-form-title').textContent = u ? 'Editar Usuario' : 'Nuevo Usuario';
  document.getElementById('user-modal').classList.remove('hidden');
};

window.closeUserModal = function() {
  document.getElementById('user-modal').classList.add('hidden');
};

window.saveUser = function() {
  const id    = parseInt(document.getElementById('uf-id').value) || null;
  const name  = document.getElementById('uf-name').value.trim();
  const uname = document.getElementById('uf-username').value.trim();
  const pass  = document.getElementById('uf-password').value;
  const role  = document.getElementById('uf-role').value;
  const enc   = document.getElementById('uf-encargado').value.trim() || null;

  if (!name || !uname) { window.showToast('Nombre y usuario son requeridos', 'error'); return; }

  if (id) {
    const u = window.users.find(x => x.id === id);
    if (!u) return;
    u.name = name; u.username = uname; u.role = role; u.encargado = enc;
    if (pass) u.password = pass;
    window.showToast('Usuario actualizado');
  } else {
    if (window.users.find(x => x.username === uname)) { window.showToast('Ese nombre de usuario ya existe', 'error'); return; }
    const newId = Math.max(0, ...window.users.map(x => x.id)) + 1;
    window.users.push({ id: newId, username: uname, password: pass || 'cambiar123', name, role, encargado: enc, activo: true });
    // Agregar como colaborador si es operador
    if (role === 'operador' && name && !window.colaboradores.includes(name)) {
      window.colaboradores.push(name);
    }
    window.showToast('Usuario creado');
  }
  window.saveToStorage();
  window.closeUserModal();
  window.renderUsers();
  window.populateFilters();
};
