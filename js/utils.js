// ============================================================
// utils.js — Helpers puros sin dependencias externas
// ============================================================

// ── FECHAS ─────────────────────────────────────────────────
window.formatDate = function(str) {
  if (!str) return '—';
  const d = new Date(str.includes('T') ? str : str + 'T00:00:00');
  if (isNaN(d)) return str;
  return d.toLocaleDateString('es-PE', { day:'2-digit', month:'short', year:'numeric' });
};

window.formatDateTime = function(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  if (isNaN(d)) return ts;
  return d.toLocaleDateString('es-PE', { day:'2-digit', month:'short', year:'numeric' }) +
    ' ' + d.toLocaleTimeString('es-PE', { hour:'2-digit', minute:'2-digit' });
};

// 'DD/MM/YYYY' o 'YYYY-MM-DD' → 'YYYY-MM-DD' (para inputs date)
window.toInputDate = function(str) {
  if (!str) return '';
  const m = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return str.slice(0, 10);
};

// ── IDS ────────────────────────────────────────────────────
window.genId = function() {
  return Date.now() + '_' + Math.random().toString(36).slice(2, 7);
};

// ── BADGES ─────────────────────────────────────────────────
window.llamadaBadge = function(estado) {
  const map = {
    'Contestó':    'bg-green-100 text-green-800',
    'No contestó': 'bg-blue-100 text-blue-800',
    'No existe':   'bg-red-100 text-red-800',
    'Pendiente':   'bg-amber-100 text-amber-800',
  };
  const cls = map[estado] || map['Pendiente'];
  return `<span class="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full ${cls}">${estado || 'Pendiente'}</span>`;
};

window.correoBadge = function(estado) {
  if (!estado || estado === 'No enviado') return `<span class="text-[10px] text-slate-400">No enviado</span>`;
  const map = {
    'Enviado':               'bg-violet-100 text-violet-800',
    'Pendiente de respuesta':'bg-amber-100 text-amber-800',
    'Respondió':             'bg-green-100 text-green-800',
    'No respondió':          'bg-red-100 text-red-800',
  };
  const cls = map[estado] || 'bg-slate-100 text-slate-600';
  return `<span class="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full ${cls}">${estado}</span>`;
};

window.roleBadge = function(role) {
  const map = {
    admin:      'bg-red-100 text-red-700',
    supervisor: 'bg-brand-100 text-brand-700',
    operador:   'bg-slate-100 text-slate-700',
  };
  const labels = { admin:'Administrador', supervisor:'Supervisora', operador:'Operador' };
  return `<span class="inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full ${map[role]||'bg-slate-100 text-slate-600'}">${labels[role]||role}</span>`;
};

// ── AVATAR INICIAL ──────────────────────────────────────────
window.avatarInitials = function(name) {
  if (!name) return '?';
  return name.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase();
};

window.avatarColor = function(name) {
  const colors = [
    'bg-brand-100 text-brand-700',
    'bg-violet-100 text-violet-700',
    'bg-green-100 text-green-700',
    'bg-amber-100 text-amber-700',
    'bg-rose-100 text-rose-700',
  ];
  let hash = 0;
  for (let i = 0; i < (name||'').length; i++) hash += name.charCodeAt(i);
  return colors[hash % colors.length];
};

// ── TOAST ──────────────────────────────────────────────────
window.showToast = function(msg, type = 'success') {
  const t = document.getElementById('toast');
  const ico = document.getElementById('toast-icon');
  const txt = document.getElementById('toast-msg');
  txt.textContent = msg;
  const icons = {
    success: '<svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>',
    error:   '<svg class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>',
    info:    '<svg class="w-4 h-4 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>',
  };
  ico.innerHTML = icons[type] || icons.info;
  t.classList.remove('hidden', 'opacity-0');
  t.classList.add('opacity-100');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    t.classList.add('opacity-0');
    setTimeout(() => t.classList.add('hidden'), 300);
  }, 2800);
};

// ── PROGRESS BAR HTML ───────────────────────────────────────
window.progressBar = function(pct, color = 'bg-brand-500') {
  return `<div class="flex items-center gap-2">
    <div class="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
      <div class="${color} h-full rounded-full transition-all duration-500" style="width:${pct}%"></div>
    </div>
    <span class="text-[10px] font-mono text-slate-400 w-7 text-right">${pct}%</span>
  </div>`;
};

// ── DIFF SIMPLE ─────────────────────────────────────────────
window.valDisplay = function(v) {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'boolean') return v ? 'Sí' : 'No';
  if (Array.isArray(v)) return v.join(', ') || '—';
  return String(v);
};

// ── EXPORT CSV ──────────────────────────────────────────────
window.exportCSV = function(filename, rows) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const header = cols.join(',');
  const body = rows.map(r => cols.map(c => `"${(r[c]||'').toString().replace(/"/g,'""')}"`).join(','));
  const csv = [header, ...body].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
