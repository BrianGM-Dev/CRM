// ============================================================
// data.js — Estado global, modelos, demo data, localStorage
// ============================================================

// ── ESTADO GLOBAL ──────────────────────────────────────────
window.records       = [];
window.users         = [];
window.auditLog      = [];
window.colaboradores = [];
window.currentUser   = null;

// ── USUARIOS POR DEFECTO ───────────────────────────────────
window.DEFAULT_USERS = [
  { id:1, username:'admin',      password:'admin123',  name:'Administrador',  role:'admin',      encargado:null,          activo:true },
  { id:2, username:'supervisor', password:'super123',  name:'Ruth Rosario',   role:'supervisor', encargado:'Ruth Rosario', activo:true },
  { id:3, username:'helen',      password:'helen123',  name:'Helen',          role:'operador',   encargado:'Helen',        activo:true },
  { id:4, username:'ruth',       password:'ruth123',   name:'Ruth',           role:'operador',   encargado:'Ruth Rosario', activo:true },
];

window.DEFAULT_COLABORADORES = ['Helen','Ruth Rosario'];

// ── ESQUEMA BASE DE REGISTRO ───────────────────────────────
window.emptyRecord = () => ({
  id: null,
  criterio: '', coleccion: '', numero: 0,
  region: '', provincia: '', distrito: '', centro_poblado: '',
  codigo_edl: '', nombre_edl: '',
  codigo_gestor: '', nombre_gestor: '', correo_contacto: '',
  unidad_medida: '', criterio_dist: '1. Entidad pública',
  encargado: '',
  // Llamada
  estado_llamada: 'Pendiente',
  confirmo_dotacion: '',
  obs_dotacion: '',
  req_formulario: 'No',
  motivo_actualizacion: [],
  // Correo
  estado_envio_correo: 'No enviado',
  fecha_envio_correo: '',
  estado_respuesta_correo: '',
  fecha_respuesta_correo: '',
  apto_dist: '0',
  // Actualizaciones
  act_general:false, fecha_act_general:'',
  act_edl:false,     fecha_act_edl:'',
  act_rep_legal:false, fecha_act_rep:'',
  act_responsable:false, fecha_act_resp:'',
  act_mediador:false,  fecha_act_med:'',
  // Meta
  created_at: '', updated_at: '',
});

// ── DEMO DATA ──────────────────────────────────────────────
window.DEMO_RECORDS = [
  { id:1, criterio:'Criterio 3', coleccion:'Colección B', numero:1, region:'Lima', provincia:'Cañete', distrito:'Chilca', centro_poblado:'Chilca', codigo_edl:'0006-2016-EDL', nombre_edl:'I.E.I. San José', codigo_gestor:'EG-029', nombre_gestor:'Empresa Termochilca', correo_contacto:'contacto@termochilca.pe', unidad_medida:'', criterio_dist:'2. Organización', encargado:'Helen', estado_llamada:'Contestó', confirmo_dotacion:'Sí', obs_dotacion:'Desea dotación previa renovación del convenio', req_formulario:'No', motivo_actualizacion:[], estado_envio_correo:'Enviado', fecha_envio_correo:'2026-03-05', estado_respuesta_correo:'Pendiente de respuesta', fecha_respuesta_correo:'', apto_dist:'0', act_general:true, fecha_act_general:'2026-03-05', act_edl:false, fecha_act_edl:'', act_rep_legal:false, fecha_act_rep:'', act_responsable:false, fecha_act_resp:'', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-05T10:30:00.000Z' },
  { id:2, criterio:'Criterio 3', coleccion:'Colección B', numero:2, region:'Lima', provincia:'Cañete', distrito:'Chilca', centro_poblado:'15 de Enero', codigo_edl:'0007-2016-EDL', nombre_edl:'I.E.I. N° 482', codigo_gestor:'EG-029', nombre_gestor:'Empresa Termochilca', correo_contacto:'termochilca@gestion.pe', unidad_medida:'', criterio_dist:'2. Organización', encargado:'Helen', estado_llamada:'Contestó', confirmo_dotacion:'Sí', obs_dotacion:'Desea dotación previa renovación del convenio', req_formulario:'No', motivo_actualizacion:[], estado_envio_correo:'Enviado', fecha_envio_correo:'2026-03-05', estado_respuesta_correo:'Pendiente de respuesta', fecha_respuesta_correo:'', apto_dist:'0', act_general:true, fecha_act_general:'2026-03-05', act_edl:false, fecha_act_edl:'', act_rep_legal:false, fecha_act_rep:'', act_responsable:false, fecha_act_resp:'', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-05T11:00:00.000Z' },
  { id:3, criterio:'Criterio 3', coleccion:'Colección B', numero:3, region:'Lima', provincia:'Cañete', distrito:'Chilca', centro_poblado:'Chilca', codigo_edl:'0008-2016-EDL', nombre_edl:'I.E. N° 20135', codigo_gestor:'EG-029', nombre_gestor:'Empresa Termochilca', correo_contacto:'', unidad_medida:'', criterio_dist:'2. Organización', encargado:'Helen', estado_llamada:'Pendiente', confirmo_dotacion:'', obs_dotacion:'', req_formulario:'No', motivo_actualizacion:[], estado_envio_correo:'No enviado', fecha_envio_correo:'', estado_respuesta_correo:'', fecha_respuesta_correo:'', apto_dist:'0', act_general:false, fecha_act_general:'', act_edl:false, fecha_act_edl:'', act_rep_legal:false, fecha_act_rep:'', act_responsable:false, fecha_act_resp:'', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-01T08:00:00.000Z' },
  { id:4, criterio:'Criterio 3', coleccion:'Colección B', numero:4, region:'Lima', provincia:'Cañete', distrito:'Chilca', centro_poblado:'Papa León XIII', codigo_edl:'0009-2016-EDL', nombre_edl:'I.E. N° 6021 Papa León XIII', codigo_gestor:'EG-029', nombre_gestor:'Empresa Termochilca', correo_contacto:'', unidad_medida:'', criterio_dist:'2. Organización', encargado:'Helen', estado_llamada:'No contestó', confirmo_dotacion:'', obs_dotacion:'', req_formulario:'No', motivo_actualizacion:[], estado_envio_correo:'No enviado', fecha_envio_correo:'', estado_respuesta_correo:'', fecha_respuesta_correo:'', apto_dist:'0', act_general:false, fecha_act_general:'', act_edl:false, fecha_act_edl:'', act_rep_legal:false, fecha_act_rep:'', act_responsable:false, fecha_act_resp:'', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-09T09:00:00.000Z' },
  { id:5, criterio:'Criterio 3', coleccion:'Colección B', numero:5, region:'Lima', provincia:'Cañete', distrito:'Chilca', centro_poblado:'15 de Enero', codigo_edl:'0010-2016-EDL', nombre_edl:'I.E. N° 20925', codigo_gestor:'EG-029', nombre_gestor:'Empresa Termochilca', correo_contacto:'', unidad_medida:'', criterio_dist:'2. Organización', encargado:'Helen', estado_llamada:'No contestó', confirmo_dotacion:'', obs_dotacion:'', req_formulario:'No', motivo_actualizacion:[], estado_envio_correo:'No enviado', fecha_envio_correo:'', estado_respuesta_correo:'', fecha_respuesta_correo:'', apto_dist:'0', act_general:false, fecha_act_general:'', act_edl:false, fecha_act_edl:'', act_rep_legal:false, fecha_act_rep:'', act_responsable:false, fecha_act_resp:'', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-09T09:15:00.000Z' },
  { id:6, criterio:'Criterio 3', coleccion:'Colección B', numero:6, region:'Lima', provincia:'Lima', distrito:'Carabayllo', centro_poblado:'Carabayllo', codigo_edl:'0045-2016-EDL', nombre_edl:'I.E.I. N° 384 Los Amiguitos', codigo_gestor:'EG-128', nombre_gestor:'UGEL 04', correo_contacto:'ugel04@minedu.gob.pe', unidad_medida:'', criterio_dist:'1. Entidad pública', encargado:'Helen', estado_llamada:'Contestó', confirmo_dotacion:'Sí', obs_dotacion:'', req_formulario:'No', motivo_actualizacion:['edl'], estado_envio_correo:'Enviado', fecha_envio_correo:'2026-03-06', estado_respuesta_correo:'Pendiente de respuesta', fecha_respuesta_correo:'', apto_dist:'0', act_general:true, fecha_act_general:'2026-03-05', act_edl:true, fecha_act_edl:'2026-03-05', act_rep_legal:false, fecha_act_rep:'', act_responsable:false, fecha_act_resp:'', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-06T14:00:00.000Z' },
  { id:7, criterio:'Criterio 3', coleccion:'Colección B', numero:7, region:'Lima', provincia:'Lima', distrito:'Comas', centro_poblado:'Comas', codigo_edl:'0048-2016-EDL', nombre_edl:'I.E. José Martí', codigo_gestor:'EG-128', nombre_gestor:'UGEL 04', correo_contacto:'iemartiugel04@gmail.com', unidad_medida:'', criterio_dist:'1. Entidad pública', encargado:'Ruth Rosario', estado_llamada:'Contestó', confirmo_dotacion:'Sí', obs_dotacion:'', req_formulario:'No', motivo_actualizacion:[], estado_envio_correo:'Enviado', fecha_envio_correo:'2026-03-06', estado_respuesta_correo:'Respondió', fecha_respuesta_correo:'2026-03-10', apto_dist:'1', act_general:true, fecha_act_general:'2026-03-09', act_edl:false, fecha_act_edl:'', act_rep_legal:true, fecha_act_rep:'2026-03-09', act_responsable:false, fecha_act_resp:'', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-10T16:00:00.000Z' },
  { id:8, criterio:'Criterio 3', coleccion:'Colección B', numero:8, region:'Lima', provincia:'Lima', distrito:'Puente Piedra', centro_poblado:'Puente Piedra', codigo_edl:'0050-2016-EDL', nombre_edl:'I.E. N° 5184 César Vallejo', codigo_gestor:'EG-128', nombre_gestor:'UGEL 04', correo_contacto:'', unidad_medida:'', criterio_dist:'1. Entidad pública', encargado:'Ruth Rosario', estado_llamada:'Pendiente', confirmo_dotacion:'', obs_dotacion:'', req_formulario:'No', motivo_actualizacion:[], estado_envio_correo:'No enviado', fecha_envio_correo:'', estado_respuesta_correo:'', fecha_respuesta_correo:'', apto_dist:'0', act_general:false, fecha_act_general:'', act_edl:false, fecha_act_edl:'', act_rep_legal:false, fecha_act_rep:'', act_responsable:false, fecha_act_resp:'', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-01T08:00:00.000Z' },
  { id:9, criterio:'Criterio 3', coleccion:'Colección B', numero:9, region:'Lima', provincia:'Lima', distrito:'Comas', centro_poblado:'Comas', codigo_edl:'0051-2016-EDL', nombre_edl:'I.E. N° 3061 Jorge Chávez Dartnell', codigo_gestor:'EG-128', nombre_gestor:'UGEL 04', correo_contacto:'iejchavez@ugel04.pe', unidad_medida:'', criterio_dist:'1. Entidad pública', encargado:'Ruth Rosario', estado_llamada:'No existe', confirmo_dotacion:'', obs_dotacion:'Número desactualizado, conseguir nuevo contacto', req_formulario:'Sí', motivo_actualizacion:['resp'], estado_envio_correo:'No enviado', fecha_envio_correo:'', estado_respuesta_correo:'', fecha_respuesta_correo:'', apto_dist:'0', act_general:false, fecha_act_general:'', act_edl:false, fecha_act_edl:'', act_rep_legal:false, fecha_act_rep:'', act_responsable:true, fecha_act_resp:'2026-03-09', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-09T10:30:00.000Z' },
  { id:10, criterio:'Criterio 3', coleccion:'Colección B', numero:10, region:'Lima', provincia:'Lima', distrito:'Carabayllo', centro_poblado:'Carabayllo', codigo_edl:'0053-2016-EDL', nombre_edl:'I.E. Santa Isabel', codigo_gestor:'EG-128', nombre_gestor:'UGEL 04', correo_contacto:'', unidad_medida:'', criterio_dist:'1. Entidad pública', encargado:'', estado_llamada:'Pendiente', confirmo_dotacion:'', obs_dotacion:'', req_formulario:'No', motivo_actualizacion:[], estado_envio_correo:'No enviado', fecha_envio_correo:'', estado_respuesta_correo:'', fecha_respuesta_correo:'', apto_dist:'0', act_general:false, fecha_act_general:'', act_edl:false, fecha_act_edl:'', act_rep_legal:false, fecha_act_rep:'', act_responsable:false, fecha_act_resp:'', act_mediador:false, fecha_act_med:'', created_at:'2026-03-01T08:00:00.000Z', updated_at:'2026-03-01T08:00:00.000Z' },
];

// ── LOCALSTORAGE ───────────────────────────────────────────
window.loadFromStorage = function() {
  const r = localStorage.getItem('edl_records');
  const u = localStorage.getItem('edl_users');
  const a = localStorage.getItem('edl_audit');
  const c = localStorage.getItem('edl_colaboradores');
  window.records       = r ? JSON.parse(r) : JSON.parse(JSON.stringify(window.DEMO_RECORDS));
  window.users         = u ? JSON.parse(u) : JSON.parse(JSON.stringify(window.DEFAULT_USERS));
  window.auditLog      = a ? JSON.parse(a) : [];
  window.colaboradores = c ? JSON.parse(c) : [...window.DEFAULT_COLABORADORES];
};

window.saveToStorage = function() {
  localStorage.setItem('edl_records',       JSON.stringify(window.records));
  localStorage.setItem('edl_users',         JSON.stringify(window.users));
  localStorage.setItem('edl_audit',         JSON.stringify(window.auditLog));
  localStorage.setItem('edl_colaboradores', JSON.stringify(window.colaboradores));
};
