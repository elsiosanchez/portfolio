/* ==========================================================
   Óptica la Prosperidad — Data layer (localStorage)
   ========================================================== */

const DB_KEY     = 'optica_db_v1';
const SESSION_KEY = 'optica_session_v1';

const ROLES = {
  DOCTOR:  'doctor',
  ADMIN:   'admin',
  GERENTE: 'gerente',
};

const ROLE_LABEL = {
  doctor:  'Doctor',
  admin:   'Personal Administrativo',
  gerente: 'Gerente de Sucursal',
};

const SUCURSALES = ['Sede Central', 'Sucursal Norte', 'Sucursal Sur'];

const CATEGORIAS_INVENTARIO = [
  'Lentes Oftálmicos',
  'Armazones',
  'Lentes de Sol',
  'Lentes de Contacto',
  'Líquidos y Soluciones',
  'Accesorios',
];

/* ---------- Seed ---------- */
const SEED_DATA = {
  usuarios: [
    { id: 'u1', usuario: 'doctor',  password: '123456', nombre: 'Dr. Carlos Mendoza',  rol: 'doctor',  sucursal: 'Sede Central',  activo: true, creado: '2025-01-12' },
    { id: 'u2', usuario: 'admin',   password: '123456', nombre: 'María Pérez',         rol: 'admin',   sucursal: 'Sede Central',  activo: true, creado: '2025-01-12' },
    { id: 'u3', usuario: 'gerente', password: '123456', nombre: 'Roberto Castillo',    rol: 'gerente', sucursal: 'Sede Central',  activo: true, creado: '2025-01-10' },
    { id: 'u4', usuario: 'lflores', password: '123456', nombre: 'Dra. Lucía Flores',   rol: 'doctor',  sucursal: 'Sucursal Norte', activo: true, creado: '2025-03-04' },
    { id: 'u5', usuario: 'jrios',   password: '123456', nombre: 'Jorge Ríos',          rol: 'admin',   sucursal: 'Sucursal Sur',  activo: false, creado: '2025-04-15' },
  ],

  pacientes: [
    { id: 'p1', nombre: 'Ana',     apellido: 'Gutiérrez',  dni: '0801-1990-12345', edad: 35, sexo: 'F', telefono: '9988-1122', email: 'ana@mail.com',     direccion: 'Col. Kennedy, Bloque 5',          creado: '2026-01-08' },
    { id: 'p2', nombre: 'Luis',    apellido: 'Martínez',   dni: '0801-1985-09876', edad: 40, sexo: 'M', telefono: '9966-3344', email: 'luis@mail.com',    direccion: 'Col. Lomas del Guijarro, casa 12',creado: '2026-02-14' },
    { id: 'p3', nombre: 'Carmen',  apellido: 'Rodríguez',  dni: '0801-1978-44321', edad: 47, sexo: 'F', telefono: '9911-5566', email: 'carmen@mail.com',  direccion: 'Col. Trapiche, Bloque B',         creado: '2026-03-01' },
    { id: 'p4', nombre: 'José',    apellido: 'Sánchez',    dni: '0501-2001-11223', edad: 24, sexo: 'M', telefono: '8877-2211', email: 'jose@mail.com',    direccion: 'Barrio Abajo, Comayagua',         creado: '2026-03-22' },
    { id: 'p5', nombre: 'Patricia',apellido: 'López',      dni: '0801-1995-55667', edad: 30, sexo: 'F', telefono: '9933-7788', email: 'patty@mail.com',   direccion: 'Res. Las Hadas',                  creado: '2026-04-03' },
  ],

  consultas: [
    { id: 'c1', pacienteId: 'p1', doctorId: 'u1', fecha: '2026-01-15', motivo: 'Examen visual rutinario', diagnostico: 'Miopía leve OD -1.25 / OI -1.00',                      prescripcion: 'Lentes monofocales Crizal',           observaciones: 'Control en 12 meses' },
    { id: 'c2', pacienteId: 'p2', doctorId: 'u1', fecha: '2026-02-20', motivo: 'Visión borrosa al leer',  diagnostico: 'Presbicia incipiente',                                  prescripcion: 'Lentes progresivos +1.50',            observaciones: 'Recomendar pausas visuales' },
    { id: 'c3', pacienteId: 'p3', doctorId: 'u4', fecha: '2026-03-05', motivo: 'Dolor de cabeza frecuente', diagnostico: 'Astigmatismo OD -0.75 x 90°',                          prescripcion: 'Lentes con filtro azul',              observaciones: 'Revisar en 6 meses' },
    { id: 'c4', pacienteId: 'p4', doctorId: 'u1', fecha: '2026-03-28', motivo: 'Adaptación lentes contacto', diagnostico: 'Miopía OD -2.00 / OI -2.25',                            prescripcion: 'Lentes contacto mensuales Acuvue',     observaciones: 'Curso de manipulación entregado' },
    { id: 'c5', pacienteId: 'p5', doctorId: 'u1', fecha: '2026-04-10', motivo: 'Control anual',           diagnostico: 'Visión 20/20',                                          prescripcion: 'Sin prescripción',                    observaciones: 'Próximo control 2027-04' },
  ],

  productos: [
    { id: 'pr1',  codigo: 'AR-001', nombre: 'Armazón Ray-Ban Wayfarer',     categoria: 'Armazones',            marca: 'Ray-Ban', precio: 2800.00, stock: 14, creado: '2025-12-01' },
    { id: 'pr2',  codigo: 'AR-002', nombre: 'Armazón Oakley Holbrook',      categoria: 'Armazones',            marca: 'Oakley',  precio: 3200.00, stock: 8,  creado: '2025-12-01' },
    { id: 'pr3',  codigo: 'LN-001', nombre: 'Lente CR-39 Antirreflejo',     categoria: 'Lentes Oftálmicos',    marca: 'Essilor', precio: 1200.00, stock: 30, creado: '2026-01-05' },
    { id: 'pr4',  codigo: 'LN-002', nombre: 'Lente Policarbonato Filtro Azul', categoria: 'Lentes Oftálmicos', marca: 'Zeiss',   precio: 2400.00, stock: 22, creado: '2026-01-05' },
    { id: 'pr5',  codigo: 'LS-001', nombre: 'Lentes de Sol Polarizados',    categoria: 'Lentes de Sol',        marca: 'Vogue',   precio: 1800.00, stock: 12, creado: '2026-02-10' },
    { id: 'pr6',  codigo: 'LC-001', nombre: 'Acuvue Oasys 6 unidades',      categoria: 'Lentes de Contacto',   marca: 'Acuvue',  precio: 950.00,  stock: 25, creado: '2026-02-15' },
    { id: 'pr7',  codigo: 'LQ-001', nombre: 'Solución Multipropósito 360ml',categoria: 'Líquidos y Soluciones',marca: 'Renu',    precio: 320.00,  stock: 40, creado: '2026-03-01' },
    { id: 'pr8',  codigo: 'AC-001', nombre: 'Estuche Rígido Premium',       categoria: 'Accesorios',           marca: 'Genérico',precio: 180.00,  stock: 50, creado: '2026-03-01' },
    { id: 'pr9',  codigo: 'AC-002', nombre: 'Paño de Microfibra',           categoria: 'Accesorios',           marca: 'Genérico',precio: 35.00,   stock: 120,creado: '2026-03-01' },
  ],

  facturas: [
    { id: 'f1', numero: 'FT-000001', tipo: 'consulta', cliente: 'Ana Gutiérrez',     pacienteId: 'p1', items: [{ desc: 'Consulta optométrica', cant: 1, precio: 600 }],                                       total: 600.00,  fecha: '2026-01-15', vendedorId: 'u2' },
    { id: 'f2', numero: 'FT-000002', tipo: 'venta',    cliente: 'Ana Gutiérrez',     pacienteId: 'p1', items: [{ desc: 'Armazón Ray-Ban Wayfarer', cant: 1, precio: 2800 }, { desc: 'Lente CR-39 Antirreflejo', cant: 2, precio: 1200 }], total: 5200.00, fecha: '2026-01-16', vendedorId: 'u2' },
    { id: 'f3', numero: 'FT-000003', tipo: 'consulta', cliente: 'Luis Martínez',     pacienteId: 'p2', items: [{ desc: 'Consulta optométrica', cant: 1, precio: 600 }],                                       total: 600.00,  fecha: '2026-02-20', vendedorId: 'u2' },
    { id: 'f4', numero: 'FT-000004', tipo: 'venta',    cliente: 'Carmen Rodríguez',  pacienteId: 'p3', items: [{ desc: 'Lente Policarbonato Filtro Azul', cant: 2, precio: 2400 }],                          total: 4800.00, fecha: '2026-03-05', vendedorId: 'u2' },
    { id: 'f5', numero: 'FT-000005', tipo: 'venta',    cliente: 'José Sánchez',      pacienteId: 'p4', items: [{ desc: 'Acuvue Oasys 6 unidades', cant: 2, precio: 950 }, { desc: 'Solución Multipropósito 360ml', cant: 1, precio: 320 }], total: 2220.00, fecha: '2026-03-28', vendedorId: 'u2' },
    { id: 'f6', numero: 'FT-000006', tipo: 'consulta', cliente: 'Patricia López',    pacienteId: 'p5', items: [{ desc: 'Consulta optométrica', cant: 1, precio: 600 }],                                       total: 600.00,  fecha: '2026-04-10', vendedorId: 'u2' },
  ],
};

/* ---------- DB API ---------- */
const DB = {
  load() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    localStorage.setItem(DB_KEY, JSON.stringify(SEED_DATA));
    return JSON.parse(JSON.stringify(SEED_DATA));
  },
  save(data) { localStorage.setItem(DB_KEY, JSON.stringify(data)); },
  reset() {
    localStorage.removeItem(DB_KEY);
    return this.load();
  },

  /* generic CRUD on a collection */
  list(col)              { return this.load()[col] || []; },
  find(col, id)          { return this.list(col).find(x => x.id === id); },
  add(col, item) {
    const data = this.load();
    item.id = item.id || (col[0] + Date.now().toString(36));
    data[col].push(item);
    this.save(data);
    return item;
  },
  update(col, id, patch) {
    const data = this.load();
    const idx = data[col].findIndex(x => x.id === id);
    if (idx >= 0) {
      data[col][idx] = { ...data[col][idx], ...patch };
      this.save(data);
      return data[col][idx];
    }
    return null;
  },
  remove(col, id) {
    const data = this.load();
    data[col] = data[col].filter(x => x.id !== id);
    this.save(data);
  },
};

/* ---------- Auth ---------- */
const Auth = {
  login(usuario, password) {
    const user = DB.list('usuarios').find(
      u => u.usuario === usuario && u.password === password && u.activo
    );
    if (!user) return { ok: false, error: 'Credenciales inválidas o usuario inactivo.' };
    const session = { id: user.id, usuario: user.usuario, nombre: user.nombre, rol: user.rol, sucursal: user.sucursal };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true, user: session };
  },
  logout() {
    sessionStorage.removeItem(SESSION_KEY);
    location.href = 'index.html';
  },
  current() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  },
  require() {
    const u = this.current();
    if (!u) { location.href = 'index.html'; return null; }
    return u;
  },
};

/* ---------- Helpers ---------- */
function uid(prefix = 'x') {
  return prefix + '_' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
}

function fmtMoney(n) {
  return 'L ' + Number(n || 0).toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtDate(d) {
  if (!d) return '—';
  const date = new Date(d);
  if (isNaN(date)) return d;
  return date.toLocaleDateString('es-HN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function nextInvoiceNumber() {
  const fs = DB.list('facturas');
  const max = fs.reduce((m, f) => {
    const n = parseInt((f.numero || '').replace(/\D/g, ''), 10) || 0;
    return n > m ? n : m;
  }, 0);
  return 'FT-' + String(max + 1).padStart(6, '0');
}
