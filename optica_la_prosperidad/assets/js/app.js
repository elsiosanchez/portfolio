/* ============================================================
   Óptica la Prosperidad — SPA principal
   ============================================================ */

const NAV_BY_ROLE = {
  doctor: [
    { section: 'Atención clínica' },
    { id: 'dashboard',  label: 'Dashboard',           icon: 'fa-gauge-high' },
    { id: 'pacientes',  label: 'Pacientes',           icon: 'fa-users' },
    { id: 'consultas',  label: 'Historial / Consultas', icon: 'fa-notes-medical' },
    { section: 'Análisis' },
    { id: 'reportes',   label: 'Reportes',            icon: 'fa-chart-line' },
  ],
  admin: [
    { section: 'Operación' },
    { id: 'dashboard',  label: 'Dashboard',           icon: 'fa-gauge-high' },
    { id: 'facturas',   label: 'Facturación',         icon: 'fa-file-invoice-dollar' },
    { id: 'inventario', label: 'Inventario',          icon: 'fa-boxes-stacked' },
    { section: 'Análisis' },
    { id: 'reportes',   label: 'Reportes',            icon: 'fa-chart-line' },
  ],
  gerente: [
    { section: 'Supervisión' },
    { id: 'dashboard',  label: 'Dashboard',           icon: 'fa-gauge-high' },
    { id: 'usuarios',   label: 'Gestión de usuarios', icon: 'fa-user-gear' },
    { section: 'Análisis' },
    { id: 'reportes',   label: 'Reportes consolidados', icon: 'fa-chart-line' },
  ],
};

const PAGE_TITLES = {
  dashboard:  'Dashboard',
  pacientes:  'Pacientes',
  consultas:  'Historial Clínico',
  facturas:   'Facturación',
  inventario: 'Inventario',
  usuarios:   'Gestión de Usuarios',
  reportes:   'Reportes',
};

let currentUser = null;
let currentPage = 'dashboard';

/* ============================================================
   BOOT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  currentUser = Auth.require();
  if (!currentUser) return;

  document.getElementById('user-name').textContent = currentUser.nombre;
  document.getElementById('user-role').textContent = ROLE_LABEL[currentUser.rol] + ' · ' + currentUser.sucursal;
  document.getElementById('user-avatar').textContent = currentUser.nombre.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  document.getElementById('current-date').textContent = new Date().toLocaleDateString('es-HN', { weekday:'long', day:'numeric', month:'long', year:'numeric' });

  buildSidebar();
  initEvents();
  navigate('dashboard');
});

function buildSidebar() {
  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = NAV_BY_ROLE[currentUser.rol].map(item => {
    if (item.section) return `<p class="nav-section-title">${item.section}</p>`;
    return `
      <div class="nav-item" data-page="${item.id}">
        <i class="fa-solid ${item.icon}"></i> <span>${item.label}</span>
      </div>`;
  }).join('');

  nav.addEventListener('click', e => {
    const item = e.target.closest('.nav-item');
    if (!item) return;
    navigate(item.dataset.page);
    if (window.innerWidth < 1024) toggleSidebar(false);
  });
}

function navigate(page) {
  if (!ModuleRouter[page]) return;
  currentPage = page;
  document.getElementById('page-title').textContent = PAGE_TITLES[page] || page;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
  document.getElementById('page-content').innerHTML = '';
  ModuleRouter[page]();
}

function initEvents() {
  document.getElementById('logout-btn').addEventListener('click', () => Auth.logout());
  document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm('¿Restaurar todos los datos a la configuración inicial de demo?')) {
      DB.reset();
      toast('Datos restaurados.', 'success');
      navigate(currentPage);
    }
  });
  document.getElementById('hamburger').addEventListener('click', () => toggleSidebar(true));
  document.getElementById('backdrop').addEventListener('click', () => toggleSidebar(false));
}

function toggleSidebar(show) {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('backdrop');
  sb.classList.toggle('-translate-x-full', !show);
  bd.classList.toggle('hidden', !show);
}

/* ============================================================
   UI HELPERS — Modal + Toast
   ============================================================ */
function openModal({ title, body, footer, size = 'md' }) {
  const root = document.getElementById('modal-root');
  const sizes = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl' };
  root.innerHTML = `
    <div class="modal-overlay" id="m-overlay">
      <div class="modal ${sizes[size] || sizes.md}" onclick="event.stopPropagation()">
        <div class="modal-head">
          <h3>${escapeHtml(title)}</h3>
          <button onclick="closeModal()" class="text-slate-400 hover:text-slate-700 text-xl"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="modal-body">${body}</div>
        ${footer ? `<div class="modal-foot">${footer}</div>` : ''}
      </div>
    </div>`;
  document.getElementById('m-overlay').addEventListener('click', closeModal);
}
function closeModal() { document.getElementById('modal-root').innerHTML = ''; }

function toast(msg, type = 'info') {
  const root = document.getElementById('toast-root');
  const id = 't' + Date.now();
  const icons = { success: 'fa-circle-check text-emerald-600', error: 'fa-circle-xmark text-red-600', warn: 'fa-triangle-exclamation text-amber-600', info: 'fa-circle-info text-brand-600' };
  const el = document.createElement('div');
  el.className = `toast toast-${type === 'info' ? 'success' : type}`;
  el.id = id;
  el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i> <span>${escapeHtml(msg)}</span>`;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function confirmDelete(label, onYes) {
  openModal({
    title: 'Confirmar eliminación',
    size: 'sm',
    body: `<p class="text-sm text-slate-600">¿Seguro que deseas eliminar <strong>${escapeHtml(label)}</strong>? Esta acción no se puede deshacer.</p>`,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-danger" id="confirm-del-btn"><i class="fa-solid fa-trash"></i> Eliminar</button>`,
  });
  document.getElementById('confirm-del-btn').addEventListener('click', () => {
    onYes();
    closeModal();
  });
}

/* ============================================================
   ROUTER
   ============================================================ */
const ModuleRouter = {
  dashboard:  renderDashboard,
  pacientes:  renderPacientes,
  consultas:  renderConsultas,
  facturas:   renderFacturas,
  inventario: renderInventario,
  usuarios:   renderUsuarios,
  reportes:   renderReportes,
};

/* ============================================================
   DASHBOARD
   ============================================================ */
function renderDashboard() {
  const c = document.getElementById('page-content');
  const pacientes = DB.list('pacientes');
  const consultas = DB.list('consultas');
  const productos = DB.list('productos');
  const facturas  = DB.list('facturas');
  const ventasHoy = facturas.filter(f => f.fecha === todayISO()).reduce((s, f) => s + f.total, 0);
  const ventasMes = facturas.filter(f => f.fecha.startsWith(todayISO().slice(0,7))).reduce((s, f) => s + f.total, 0);
  const stockBajo = productos.filter(p => p.stock < 10).length;

  const greeting = currentUser.rol === 'doctor' ? '¡Buen día, Dr.!' :
                   currentUser.rol === 'admin'  ? '¡Hola!' : '¡Bienvenido, Gerente!';

  c.innerHTML = `
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-brand-900">${greeting} ${currentUser.nombre.split(' ')[1] || ''}</h2>
      <p class="text-slate-500">Aquí tienes un resumen de la operación.</p>
    </div>

    <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      ${statCard('Pacientes Registrados', pacientes.length, 'fa-users', 'bg-blue-100 text-blue-600')}
      ${statCard('Consultas Realizadas',  consultas.length, 'fa-notes-medical', 'bg-emerald-100 text-emerald-600')}
      ${statCard('Ventas del Mes',        fmtMoney(ventasMes), 'fa-sack-dollar', 'bg-amber-100 text-amber-600')}
      ${statCard('Productos en Stock',    productos.length, 'fa-boxes-stacked', 'bg-purple-100 text-purple-600')}
    </div>

    <div class="grid lg:grid-cols-3 gap-6 mb-6">
      <div class="panel lg:col-span-2">
        <div class="panel-head">
          <h3 class="font-semibold text-slate-700">Ventas — últimos 6 meses</h3>
          <span class="text-xs text-slate-500">Hoy: <strong>${fmtMoney(ventasHoy)}</strong></span>
        </div>
        <div class="panel-body">
          <canvas id="chart-ventas" height="120"></canvas>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><h3 class="font-semibold text-slate-700">Stock crítico</h3></div>
        <div class="panel-body">
          ${stockBajo > 0
            ? productos.filter(p => p.stock < 10).map(p => `
                <div class="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                  <div>
                    <p class="text-sm font-medium">${escapeHtml(p.nombre)}</p>
                    <p class="text-xs text-slate-500">${escapeHtml(p.categoria)}</p>
                  </div>
                  <span class="badge ${p.stock === 0 ? 'badge-red' : 'badge-amber'}">${p.stock} und.</span>
                </div>`).join('')
            : `<p class="text-sm text-slate-500 text-center py-6"><i class="fa-regular fa-circle-check text-emerald-500 text-xl mb-2 block"></i>Stock saludable</p>`
          }
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3 class="font-semibold text-slate-700">Actividad reciente</h3></div>
      <div class="panel-body">
        ${recentActivity()}
      </div>
    </div>
  `;

  drawChartVentas();
}

function statCard(label, value, icon, classes) {
  return `
    <div class="stat-card">
      <div class="icon-bubble ${classes}"><i class="fa-solid ${icon}"></i></div>
      <p class="text-xs uppercase tracking-wider text-slate-500 font-semibold">${label}</p>
      <p class="text-2xl font-bold text-brand-900 mt-1">${value}</p>
    </div>`;
}

function recentActivity() {
  const facturas = DB.list('facturas').slice().sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 6);
  if (!facturas.length) return `<p class="empty-state"><i class="fa-regular fa-clock"></i><br>Sin actividad reciente</p>`;
  return `<div class="table-wrap"><table class="table">
    <thead><tr><th>Fecha</th><th>Tipo</th><th>Cliente</th><th class="text-right">Monto</th></tr></thead>
    <tbody>
      ${facturas.map(f => `
        <tr>
          <td>${fmtDate(f.fecha)}</td>
          <td><span class="badge ${f.tipo==='consulta'?'badge-blue':'badge-green'}">${f.tipo}</span></td>
          <td>${escapeHtml(f.cliente)}</td>
          <td class="text-right font-semibold">${fmtMoney(f.total)}</td>
        </tr>
      `).join('')}
    </tbody></table></div>`;
}

function drawChartVentas() {
  const ctx = document.getElementById('chart-ventas');
  if (!ctx) return;

  const months = [];
  const today = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    months.push({
      key: d.toISOString().slice(0, 7),
      label: d.toLocaleDateString('es-HN', { month: 'short', year: '2-digit' })
    });
  }

  const data = months.map(m =>
    DB.list('facturas').filter(f => f.fecha.startsWith(m.key)).reduce((s, f) => s + f.total, 0)
  );

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: months.map(m => m.label),
      datasets: [{
        label: 'Ventas (L)',
        data,
        borderColor: '#0284c7',
        backgroundColor: 'rgba(2, 132, 199, .1)',
        fill: true,
        tension: .35,
        pointBackgroundColor: '#0284c7',
        pointRadius: 4,
      }],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { callback: v => 'L ' + v } } },
    },
  });
}

/* ============================================================
   PACIENTES (Doctor)
   ============================================================ */
function renderPacientes() {
  if (currentUser.rol !== 'doctor') return renderForbidden();
  const c = document.getElementById('page-content');
  let q = '';

  function draw() {
    const list = DB.list('pacientes')
      .filter(p => !q || (p.nombre + ' ' + p.apellido + ' ' + p.dni).toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => b.creado.localeCompare(a.creado));

    c.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div class="flex items-center gap-3 flex-wrap">
            <h3 class="font-semibold text-slate-700">Pacientes registrados</h3>
            <span class="badge badge-blue">${list.length}</span>
          </div>
          <div class="flex gap-2 flex-wrap">
            <input id="q-pacientes" placeholder="Buscar por nombre o DNI..." class="input" value="${escapeHtml(q)}" />
            <button class="btn btn-primary" id="new-paciente"><i class="fa-solid fa-plus"></i> Nuevo paciente</button>
          </div>
        </div>
        <div class="panel-body">
          ${list.length ? `<div class="table-wrap"><table class="table">
            <thead><tr>
              <th>Paciente</th><th>DNI</th><th>Edad</th><th>Teléfono</th><th>Registrado</th><th class="text-right">Acciones</th>
            </tr></thead>
            <tbody>
              ${list.map(p => `
                <tr>
                  <td>
                    <p class="font-semibold text-slate-800">${escapeHtml(p.nombre)} ${escapeHtml(p.apellido)}</p>
                    <p class="text-xs text-slate-500">${escapeHtml(p.email || '—')}</p>
                  </td>
                  <td><code class="text-xs bg-slate-100 px-2 py-1 rounded">${escapeHtml(p.dni)}</code></td>
                  <td>${p.edad}</td>
                  <td>${escapeHtml(p.telefono || '—')}</td>
                  <td>${fmtDate(p.creado)}</td>
                  <td class="text-right">
                    <button class="btn btn-outline btn-sm" data-act="hist" data-id="${p.id}" title="Ver historial"><i class="fa-solid fa-clock-rotate-left"></i></button>
                    <button class="btn btn-ghost"   data-act="edit" data-id="${p.id}" title="Editar"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-danger"  data-act="del"  data-id="${p.id}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
                  </td>
                </tr>
              `).join('')}
            </tbody></table></div>`
          : `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><br>No hay pacientes que coincidan con la búsqueda.</div>`}
        </div>
      </div>`;

    document.getElementById('q-pacientes').addEventListener('input', e => { q = e.target.value; draw(); });
    document.getElementById('new-paciente').addEventListener('click', () => formPaciente());
    c.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id;
      const act = b.dataset.act;
      if (act === 'edit') formPaciente(id);
      if (act === 'del')  confirmDelete(`paciente ${DB.find('pacientes', id)?.nombre}`, () => { DB.remove('pacientes', id); toast('Paciente eliminado', 'success'); draw(); });
      if (act === 'hist') verHistorialPaciente(id);
    }));
  }
  draw();
}

function formPaciente(id) {
  const p = id ? DB.find('pacientes', id) : { nombre:'', apellido:'', dni:'', edad:'', sexo:'F', telefono:'', email:'', direccion:'' };
  openModal({
    title: id ? 'Editar paciente' : 'Nuevo paciente',
    body: `
      <form id="paciente-form" class="grid sm:grid-cols-2 gap-4">
        <div><label class="field">Nombre *</label><input class="input" name="nombre" value="${escapeHtml(p.nombre)}" required></div>
        <div><label class="field">Apellido *</label><input class="input" name="apellido" value="${escapeHtml(p.apellido)}" required></div>
        <div><label class="field">DNI / Identidad *</label><input class="input" name="dni" value="${escapeHtml(p.dni)}" required></div>
        <div><label class="field">Edad *</label><input class="input" type="number" min="0" name="edad" value="${p.edad ?? ''}" required></div>
        <div><label class="field">Sexo</label>
          <select class="select" name="sexo">
            <option value="F" ${p.sexo==='F'?'selected':''}>Femenino</option>
            <option value="M" ${p.sexo==='M'?'selected':''}>Masculino</option>
            <option value="O" ${p.sexo==='O'?'selected':''}>Otro</option>
          </select>
        </div>
        <div><label class="field">Teléfono</label><input class="input" name="telefono" value="${escapeHtml(p.telefono)}"></div>
        <div class="sm:col-span-2"><label class="field">Email</label><input class="input" type="email" name="email" value="${escapeHtml(p.email)}"></div>
        <div class="sm:col-span-2"><label class="field">Dirección</label><textarea class="textarea" name="direccion">${escapeHtml(p.direccion)}</textarea></div>
      </form>`,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" id="save-paciente"><i class="fa-solid fa-floppy-disk"></i> Guardar</button>`,
  });

  document.getElementById('save-paciente').addEventListener('click', () => {
    const form = document.getElementById('paciente-form');
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());
    data.edad = parseInt(data.edad, 10);
    if (id) {
      DB.update('pacientes', id, data);
      toast('Paciente actualizado', 'success');
    } else {
      data.id = uid('p');
      data.creado = todayISO();
      DB.add('pacientes', data);
      toast('Paciente registrado', 'success');
    }
    closeModal();
    renderPacientes();
  });
}

function verHistorialPaciente(id) {
  const p = DB.find('pacientes', id);
  if (!p) return;
  const consultas = DB.list('consultas').filter(c => c.pacienteId === id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const facturas  = DB.list('facturas').filter(f => f.pacienteId === id);

  openModal({
    title: `Historial de ${p.nombre} ${p.apellido}`,
    size: 'lg',
    body: `
      <div class="grid sm:grid-cols-3 gap-3 mb-5 text-sm">
        <div class="bg-slate-50 p-3 rounded-lg"><p class="text-xs text-slate-500">DNI</p><p class="font-semibold">${escapeHtml(p.dni)}</p></div>
        <div class="bg-slate-50 p-3 rounded-lg"><p class="text-xs text-slate-500">Edad</p><p class="font-semibold">${p.edad} años</p></div>
        <div class="bg-slate-50 p-3 rounded-lg"><p class="text-xs text-slate-500">Teléfono</p><p class="font-semibold">${escapeHtml(p.telefono || '—')}</p></div>
      </div>

      <h4 class="font-semibold text-brand-900 mb-3"><i class="fa-solid fa-notes-medical"></i> Consultas (${consultas.length})</h4>
      ${consultas.length
        ? `<div class="space-y-3 mb-5">${consultas.map(c => `
            <div class="border border-slate-200 rounded-lg p-4">
              <div class="flex justify-between items-start mb-2">
                <p class="font-semibold">${fmtDate(c.fecha)}</p>
                <span class="badge badge-blue">${escapeHtml(c.motivo)}</span>
              </div>
              <p class="text-sm"><strong>Diagnóstico:</strong> ${escapeHtml(c.diagnostico || '—')}</p>
              <p class="text-sm"><strong>Prescripción:</strong> ${escapeHtml(c.prescripcion || '—')}</p>
              ${c.observaciones ? `<p class="text-sm text-slate-500 italic mt-1">${escapeHtml(c.observaciones)}</p>` : ''}
            </div>`).join('')}</div>`
        : `<p class="text-sm text-slate-500 mb-5">Sin consultas registradas.</p>`}

      <h4 class="font-semibold text-brand-900 mb-3"><i class="fa-solid fa-receipt"></i> Facturas (${facturas.length})</h4>
      ${facturas.length
        ? `<table class="table"><thead><tr><th>Nº</th><th>Fecha</th><th>Tipo</th><th class="text-right">Total</th></tr></thead>
            <tbody>${facturas.map(f => `<tr>
              <td><code>${escapeHtml(f.numero)}</code></td>
              <td>${fmtDate(f.fecha)}</td>
              <td><span class="badge ${f.tipo==='consulta'?'badge-blue':'badge-green'}">${f.tipo}</span></td>
              <td class="text-right font-semibold">${fmtMoney(f.total)}</td>
            </tr>`).join('')}</tbody></table>`
        : `<p class="text-sm text-slate-500">Sin facturas asociadas.</p>`}
    `,
  });
}

/* ============================================================
   CONSULTAS / HISTORIAL (Doctor)
   ============================================================ */
function renderConsultas() {
  if (currentUser.rol !== 'doctor') return renderForbidden();
  const c = document.getElementById('page-content');

  function draw() {
    const list = DB.list('consultas').slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
    const pacientesMap = Object.fromEntries(DB.list('pacientes').map(p => [p.id, p]));

    c.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3 class="font-semibold text-slate-700">Consultas registradas <span class="badge badge-blue ml-2">${list.length}</span></h3>
          <button class="btn btn-primary" id="new-consulta"><i class="fa-solid fa-plus"></i> Nueva consulta</button>
        </div>
        <div class="panel-body">
          ${list.length ? `<div class="table-wrap"><table class="table">
            <thead><tr><th>Fecha</th><th>Paciente</th><th>Motivo</th><th>Diagnóstico</th><th class="text-right">Acciones</th></tr></thead>
            <tbody>
              ${list.map(co => {
                const p = pacientesMap[co.pacienteId];
                return `<tr>
                  <td>${fmtDate(co.fecha)}</td>
                  <td>${p ? escapeHtml(p.nombre + ' ' + p.apellido) : '—'}</td>
                  <td>${escapeHtml(co.motivo)}</td>
                  <td class="text-sm text-slate-600">${escapeHtml((co.diagnostico||'').slice(0,60))}${co.diagnostico && co.diagnostico.length>60?'...':''}</td>
                  <td class="text-right">
                    <button class="btn btn-ghost"  data-act="edit" data-id="${co.id}"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-danger" data-act="del"  data-id="${co.id}"><i class="fa-solid fa-trash"></i></button>
                  </td>
                </tr>`;
              }).join('')}
            </tbody></table></div>`
          : `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><br>No hay consultas registradas.</div>`}
        </div>
      </div>`;

    document.getElementById('new-consulta').addEventListener('click', () => formConsulta());
    c.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id;
      if (b.dataset.act === 'edit') formConsulta(id);
      if (b.dataset.act === 'del')  confirmDelete('esta consulta', () => { DB.remove('consultas', id); toast('Consulta eliminada','success'); draw(); });
    }));
  }
  draw();
}

function formConsulta(id) {
  const co = id ? DB.find('consultas', id) : { pacienteId:'', fecha: todayISO(), motivo:'', diagnostico:'', prescripcion:'', observaciones:'' };
  const pacientes = DB.list('pacientes');

  openModal({
    title: id ? 'Editar consulta' : 'Nueva consulta',
    body: `
      <form id="consulta-form" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="field">Paciente *</label>
            <select class="select" name="pacienteId" required>
              <option value="">Seleccionar...</option>
              ${pacientes.map(p => `<option value="${p.id}" ${p.id===co.pacienteId?'selected':''}>${escapeHtml(p.nombre + ' ' + p.apellido)} — ${escapeHtml(p.dni)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field">Fecha *</label>
            <input class="input" type="date" name="fecha" value="${co.fecha}" required>
          </div>
        </div>
        <div>
          <label class="field">Motivo de consulta *</label>
          <input class="input" name="motivo" value="${escapeHtml(co.motivo)}" required>
        </div>
        <div>
          <label class="field">Diagnóstico</label>
          <textarea class="textarea" name="diagnostico">${escapeHtml(co.diagnostico)}</textarea>
        </div>
        <div>
          <label class="field">Prescripción</label>
          <textarea class="textarea" name="prescripcion">${escapeHtml(co.prescripcion)}</textarea>
        </div>
        <div>
          <label class="field">Observaciones</label>
          <textarea class="textarea" name="observaciones">${escapeHtml(co.observaciones)}</textarea>
        </div>
      </form>`,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" id="save-consulta"><i class="fa-solid fa-floppy-disk"></i> Guardar</button>`,
  });

  document.getElementById('save-consulta').addEventListener('click', () => {
    const f = document.getElementById('consulta-form');
    if (!f.reportValidity()) return;
    const data = Object.fromEntries(new FormData(f).entries());
    data.doctorId = currentUser.id;
    if (id) {
      DB.update('consultas', id, data);
      toast('Consulta actualizada', 'success');
    } else {
      data.id = uid('c');
      DB.add('consultas', data);
      toast('Consulta registrada', 'success');
    }
    closeModal();
    renderConsultas();
  });
}

/* ============================================================
   FACTURAS (Admin)
   ============================================================ */
function renderFacturas() {
  if (currentUser.rol !== 'admin') return renderForbidden();
  const c = document.getElementById('page-content');
  let filterTipo = 'all';

  function draw() {
    const list = DB.list('facturas').filter(f => filterTipo==='all'||f.tipo===filterTipo)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
    const total = list.reduce((s,f) => s + f.total, 0);

    c.innerHTML = `
      <div class="grid sm:grid-cols-3 gap-4 mb-6">
        ${statCard('Total Facturas', list.length, 'fa-file-invoice', 'bg-blue-100 text-blue-600')}
        ${statCard('Monto Acumulado', fmtMoney(total), 'fa-sack-dollar', 'bg-emerald-100 text-emerald-600')}
        ${statCard('Hoy', fmtMoney(list.filter(f=>f.fecha===todayISO()).reduce((s,f)=>s+f.total,0)), 'fa-calendar-day', 'bg-amber-100 text-amber-600')}
      </div>

      <div class="panel">
        <div class="panel-head">
          <div class="flex gap-2 flex-wrap">
            <button class="btn ${filterTipo==='all'?'btn-primary':'btn-outline'}" data-f="all">Todas</button>
            <button class="btn ${filterTipo==='consulta'?'btn-primary':'btn-outline'}" data-f="consulta">Consultas</button>
            <button class="btn ${filterTipo==='venta'?'btn-primary':'btn-outline'}" data-f="venta">Ventas</button>
          </div>
          <div class="flex gap-2">
            <button class="btn btn-success" id="new-factura-consulta"><i class="fa-solid fa-stethoscope"></i> Factura de consulta</button>
            <button class="btn btn-primary" id="new-factura-venta"><i class="fa-solid fa-cart-plus"></i> Factura de venta</button>
          </div>
        </div>
        <div class="panel-body">
          ${list.length ? `<div class="table-wrap"><table class="table">
            <thead><tr><th>Nº</th><th>Fecha</th><th>Tipo</th><th>Cliente</th><th>Items</th><th class="text-right">Total</th><th></th></tr></thead>
            <tbody>
              ${list.map(f => `
                <tr>
                  <td><code>${escapeHtml(f.numero)}</code></td>
                  <td>${fmtDate(f.fecha)}</td>
                  <td><span class="badge ${f.tipo==='consulta'?'badge-blue':'badge-green'}">${f.tipo}</span></td>
                  <td>${escapeHtml(f.cliente)}</td>
                  <td>${f.items.length}</td>
                  <td class="text-right font-semibold">${fmtMoney(f.total)}</td>
                  <td class="text-right">
                    <button class="btn btn-ghost"  data-act="view" data-id="${f.id}" title="Ver / Imprimir"><i class="fa-solid fa-eye"></i></button>
                    <button class="btn btn-danger" data-act="del"  data-id="${f.id}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
                  </td>
                </tr>`).join('')}
            </tbody></table></div>`
          : `<div class="empty-state"><i class="fa-regular fa-file"></i><br>No hay facturas para mostrar.</div>`}
        </div>
      </div>`;

    c.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { filterTipo = b.dataset.f; draw(); }));
    document.getElementById('new-factura-consulta').addEventListener('click', () => formFactura('consulta'));
    document.getElementById('new-factura-venta').addEventListener('click', () => formFactura('venta'));

    c.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id;
      if (b.dataset.act === 'view') verFactura(id);
      if (b.dataset.act === 'del')  confirmDelete(`la factura`, () => { DB.remove('facturas', id); toast('Factura eliminada','success'); draw(); });
    }));
  }
  draw();
}

function formFactura(tipo) {
  const pacientes = DB.list('pacientes');
  const productos = DB.list('productos');
  const items = [];

  function renderItems() {
    const tot = items.reduce((s, it) => s + (it.cant * it.precio), 0);
    return `
      <div class="border border-slate-200 rounded-lg overflow-hidden">
        <table class="table">
          <thead><tr><th>Descripción</th><th class="w-20">Cant</th><th class="w-28 text-right">Precio</th><th class="w-28 text-right">Subtotal</th><th class="w-12"></th></tr></thead>
          <tbody>
            ${items.length ? items.map((it, i) => `
              <tr>
                <td><input class="input it-desc" data-i="${i}" value="${escapeHtml(it.desc)}" placeholder="Descripción"></td>
                <td><input class="input it-cant" data-i="${i}" type="number" min="1" value="${it.cant}"></td>
                <td><input class="input it-prec" data-i="${i}" type="number" min="0" step="0.01" value="${it.precio}"></td>
                <td class="text-right font-semibold">${fmtMoney(it.cant * it.precio)}</td>
                <td><button class="btn btn-danger it-del" data-i="${i}"><i class="fa-solid fa-xmark"></i></button></td>
              </tr>`).join('') : `<tr><td colspan="5" class="text-center text-sm text-slate-500 py-4">Agrega al menos un item.</td></tr>`}
          </tbody>
          <tfoot><tr><td colspan="3" class="text-right font-semibold py-3 px-4 border-t">TOTAL</td>
            <td class="text-right font-bold text-brand-900 text-lg py-3 px-4 border-t">${fmtMoney(tot)}</td><td class="border-t"></td></tr></tfoot>
        </table>
      </div>`;
  }

  function refresh() {
    document.getElementById('items-area').innerHTML = renderItems();
    bindItemEvents();
  }

  function bindItemEvents() {
    document.querySelectorAll('.it-desc, .it-cant, .it-prec').forEach(inp => {
      inp.addEventListener('input', () => {
        const i = +inp.dataset.i;
        if (inp.classList.contains('it-desc')) items[i].desc = inp.value;
        if (inp.classList.contains('it-cant')) items[i].cant = Math.max(1, parseInt(inp.value || 1));
        if (inp.classList.contains('it-prec')) items[i].precio = parseFloat(inp.value || 0);
        if (!inp.classList.contains('it-desc')) refresh();
      });
    });
    document.querySelectorAll('.it-del').forEach(b => b.addEventListener('click', () => {
      items.splice(+b.dataset.i, 1); refresh();
    }));
  }

  openModal({
    title: tipo === 'consulta' ? 'Nueva factura de consulta' : 'Nueva factura de venta',
    size: 'lg',
    body: `
      <form id="factura-form" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="field">Cliente / Paciente *</label>
            <select class="select" name="pacienteId" required>
              <option value="">Seleccionar...</option>
              ${pacientes.map(p => `<option value="${p.id}">${escapeHtml(p.nombre + ' ' + p.apellido)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="field">Fecha *</label>
            <input class="input" type="date" name="fecha" value="${todayISO()}" required>
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="field !mb-0">Productos / Servicios *</label>
            <div class="flex gap-2">
              ${tipo === 'venta'
                ? `<select id="producto-quick" class="select" style="max-width: 250px">
                    <option value="">+ Agregar producto del inventario</option>
                    ${productos.map(p => `<option value="${p.id}">${escapeHtml(p.nombre)} (${fmtMoney(p.precio)})</option>`).join('')}
                  </select>`
                : ''}
              <button type="button" class="btn btn-outline" id="add-empty-item"><i class="fa-solid fa-plus"></i> Item libre</button>
            </div>
          </div>
          <div id="items-area">${renderItems()}</div>
        </div>
      </form>`,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-success" id="save-factura"><i class="fa-solid fa-floppy-disk"></i> Generar factura</button>`,
  });

  // Default item for consulta
  if (tipo === 'consulta') {
    items.push({ desc: 'Consulta optométrica', cant: 1, precio: 600 });
    refresh();
  } else {
    bindItemEvents();
  }

  document.getElementById('add-empty-item').addEventListener('click', () => {
    items.push({ desc: '', cant: 1, precio: 0 });
    refresh();
  });

  if (tipo === 'venta') {
    document.getElementById('producto-quick').addEventListener('change', e => {
      const p = DB.find('productos', e.target.value);
      if (!p) return;
      items.push({ desc: p.nombre, cant: 1, precio: p.precio, productoId: p.id });
      e.target.value = '';
      refresh();
    });
  }

  document.getElementById('save-factura').addEventListener('click', () => {
    const f = document.getElementById('factura-form');
    if (!f.reportValidity()) return;
    if (!items.length) return toast('Agrega al menos un item', 'warn');
    const fd = Object.fromEntries(new FormData(f).entries());
    const paciente = DB.find('pacientes', fd.pacienteId);

    // Decrease stock for sale items
    if (tipo === 'venta') {
      items.forEach(it => {
        if (it.productoId) {
          const prod = DB.find('productos', it.productoId);
          if (prod) DB.update('productos', prod.id, { stock: Math.max(0, prod.stock - it.cant) });
        }
      });
    }

    DB.add('facturas', {
      id: uid('f'),
      numero: nextInvoiceNumber(),
      tipo,
      cliente: paciente.nombre + ' ' + paciente.apellido,
      pacienteId: paciente.id,
      items,
      total: items.reduce((s, it) => s + (it.cant * it.precio), 0),
      fecha: fd.fecha,
      vendedorId: currentUser.id,
    });

    toast('Factura generada exitosamente', 'success');
    closeModal();
    renderFacturas();
  });
}

function verFactura(id) {
  const f = DB.find('facturas', id);
  const seller = DB.find('usuarios', f.vendedorId);
  const total = f.items.reduce((s, it) => s + it.cant * it.precio, 0);

  openModal({
    title: 'Vista previa de factura',
    size: 'md',
    body: `
      <div id="print-area" class="text-sm">
        <div class="text-center mb-6">
          <h2 class="text-xl font-bold text-brand-900">ÓPTICA LA PROSPERIDAD</h2>
          <p class="text-xs text-slate-500">Bo. Centro · Tegucigalpa, Honduras · Tel. +504 2222-1234</p>
        </div>
        <div class="border-t border-b border-dashed py-3 mb-4 grid grid-cols-2 gap-2">
          <p><strong>Factura Nº:</strong> ${escapeHtml(f.numero)}</p>
          <p class="text-right"><strong>Fecha:</strong> ${fmtDate(f.fecha)}</p>
          <p><strong>Cliente:</strong> ${escapeHtml(f.cliente)}</p>
          <p class="text-right"><strong>Tipo:</strong> ${f.tipo.toUpperCase()}</p>
        </div>
        <table class="w-full text-sm mb-4">
          <thead><tr class="border-b"><th class="text-left py-2">Descripción</th><th class="text-center w-16">Cant</th><th class="text-right w-24">Precio</th><th class="text-right w-24">Subtotal</th></tr></thead>
          <tbody>
            ${f.items.map(it => `<tr class="border-b border-dashed">
              <td class="py-2">${escapeHtml(it.desc)}</td>
              <td class="text-center">${it.cant}</td>
              <td class="text-right">${fmtMoney(it.precio)}</td>
              <td class="text-right">${fmtMoney(it.cant * it.precio)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
        <div class="text-right text-lg font-bold text-brand-900 border-t-2 pt-3">TOTAL: ${fmtMoney(total)}</div>
        <p class="text-xs text-slate-500 mt-6 text-center">Atendido por: ${escapeHtml(seller?.nombre || '—')}<br>Gracias por su preferencia</p>
      </div>`,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">Cerrar</button>
      <button class="btn btn-primary" onclick="window.print()"><i class="fa-solid fa-print"></i> Imprimir</button>`,
  });
}

/* ============================================================
   INVENTARIO (Admin)
   ============================================================ */
function renderInventario() {
  if (currentUser.rol !== 'admin') return renderForbidden();
  const c = document.getElementById('page-content');
  let filterCat = 'all';
  let q = '';

  function draw() {
    const list = DB.list('productos')
      .filter(p => filterCat === 'all' || p.categoria === filterCat)
      .filter(p => !q || (p.nombre + p.codigo + p.marca).toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));

    const allCats = ['all', ...CATEGORIAS_INVENTARIO];

    c.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div class="flex items-center gap-3 flex-wrap">
            <h3 class="font-semibold text-slate-700">Inventario</h3>
            <span class="badge badge-blue">${list.length} productos</span>
          </div>
          <div class="flex gap-2 flex-wrap">
            <input id="q-prod" class="input" placeholder="Buscar..." value="${escapeHtml(q)}">
            <button class="btn btn-primary" id="new-prod"><i class="fa-solid fa-plus"></i> Nuevo producto</button>
          </div>
        </div>
        <div class="px-6 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-2">
          ${allCats.map(cat => `
            <button class="btn ${filterCat===cat?'btn-primary':'btn-outline'}" data-cat="${cat}">
              ${cat === 'all' ? 'Todas' : escapeHtml(cat)}
            </button>`).join('')}
        </div>
        <div class="panel-body">
          ${list.length ? `<div class="table-wrap"><table class="table">
            <thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Marca</th><th class="text-right">Precio</th><th class="text-center">Stock</th><th></th></tr></thead>
            <tbody>
              ${list.map(p => `<tr>
                <td><code class="text-xs bg-slate-100 px-2 py-1 rounded">${escapeHtml(p.codigo)}</code></td>
                <td class="font-medium">${escapeHtml(p.nombre)}</td>
                <td><span class="badge badge-purple">${escapeHtml(p.categoria)}</span></td>
                <td>${escapeHtml(p.marca)}</td>
                <td class="text-right font-semibold">${fmtMoney(p.precio)}</td>
                <td class="text-center">
                  <span class="badge ${p.stock===0?'badge-red':p.stock<10?'badge-amber':'badge-green'}">${p.stock} und.</span>
                </td>
                <td class="text-right">
                  <button class="btn btn-ghost"  data-act="edit" data-id="${p.id}"><i class="fa-solid fa-pen"></i></button>
                  <button class="btn btn-danger" data-act="del"  data-id="${p.id}"><i class="fa-solid fa-trash"></i></button>
                </td>
              </tr>`).join('')}
            </tbody></table></div>`
          : `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><br>No se encontraron productos.</div>`}
        </div>
      </div>`;

    document.getElementById('q-prod').addEventListener('input', e => { q = e.target.value; draw(); });
    document.getElementById('new-prod').addEventListener('click', () => formProducto());
    c.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { filterCat = b.dataset.cat; draw(); }));
    c.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id;
      if (b.dataset.act === 'edit') formProducto(id);
      if (b.dataset.act === 'del')  confirmDelete(DB.find('productos', id)?.nombre, () => { DB.remove('productos', id); toast('Producto eliminado','success'); draw(); });
    }));
  }
  draw();
}

function formProducto(id) {
  const p = id ? DB.find('productos', id) : { codigo:'', nombre:'', categoria: CATEGORIAS_INVENTARIO[0], marca:'', precio: 0, stock: 0 };
  openModal({
    title: id ? 'Editar producto' : 'Nuevo producto',
    body: `
      <form id="producto-form" class="grid sm:grid-cols-2 gap-4">
        <div><label class="field">Código *</label><input class="input" name="codigo" value="${escapeHtml(p.codigo)}" required></div>
        <div><label class="field">Marca *</label><input class="input" name="marca" value="${escapeHtml(p.marca)}" required></div>
        <div class="sm:col-span-2"><label class="field">Nombre *</label><input class="input" name="nombre" value="${escapeHtml(p.nombre)}" required></div>
        <div>
          <label class="field">Categoría *</label>
          <select class="select" name="categoria" required>
            ${CATEGORIAS_INVENTARIO.map(c => `<option ${c===p.categoria?'selected':''}>${c}</option>`).join('')}
          </select>
        </div>
        <div><label class="field">Precio (L) *</label><input class="input" type="number" min="0" step="0.01" name="precio" value="${p.precio}" required></div>
        <div><label class="field">Stock *</label><input class="input" type="number" min="0" name="stock" value="${p.stock}" required></div>
      </form>`,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" id="save-prod"><i class="fa-solid fa-floppy-disk"></i> Guardar</button>`,
  });

  document.getElementById('save-prod').addEventListener('click', () => {
    const f = document.getElementById('producto-form');
    if (!f.reportValidity()) return;
    const data = Object.fromEntries(new FormData(f).entries());
    data.precio = parseFloat(data.precio);
    data.stock  = parseInt(data.stock, 10);
    if (id) { DB.update('productos', id, data); toast('Producto actualizado','success'); }
    else    { data.id = uid('pr'); data.creado = todayISO(); DB.add('productos', data); toast('Producto agregado','success'); }
    closeModal();
    renderInventario();
  });
}

/* ============================================================
   USUARIOS (Gerente)
   ============================================================ */
function renderUsuarios() {
  if (currentUser.rol !== 'gerente') return renderForbidden();
  const c = document.getElementById('page-content');

  function draw() {
    const list = DB.list('usuarios').slice().sort((a, b) => a.nombre.localeCompare(b.nombre));

    c.innerHTML = `
      <div class="grid sm:grid-cols-3 gap-4 mb-6">
        ${statCard('Total Usuarios', list.length, 'fa-users-gear', 'bg-blue-100 text-blue-600')}
        ${statCard('Activos', list.filter(u=>u.activo).length, 'fa-user-check', 'bg-emerald-100 text-emerald-600')}
        ${statCard('Inactivos', list.filter(u=>!u.activo).length, 'fa-user-slash', 'bg-red-100 text-red-600')}
      </div>

      <div class="panel">
        <div class="panel-head">
          <h3 class="font-semibold text-slate-700">Usuarios del sistema</h3>
          <button class="btn btn-primary" id="new-user"><i class="fa-solid fa-plus"></i> Nuevo usuario</button>
        </div>
        <div class="panel-body">
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Sucursal</th><th>Estado</th><th class="text-right">Acciones</th></tr></thead>
            <tbody>
              ${list.map(u => `<tr>
                <td><code class="text-xs bg-slate-100 px-2 py-1 rounded">${escapeHtml(u.usuario)}</code></td>
                <td class="font-medium">${escapeHtml(u.nombre)}</td>
                <td><span class="badge ${u.rol==='doctor'?'badge-blue':u.rol==='admin'?'badge-green':'badge-amber'}">${ROLE_LABEL[u.rol]}</span></td>
                <td>${escapeHtml(u.sucursal)}</td>
                <td>${u.activo ? '<span class="badge badge-green">Activo</span>' : '<span class="badge badge-red">Inactivo</span>'}</td>
                <td class="text-right">
                  <button class="btn btn-ghost"  data-act="toggle" data-id="${u.id}" title="${u.activo?'Desactivar':'Activar'}">
                    <i class="fa-solid ${u.activo?'fa-user-slash':'fa-user-check'}"></i>
                  </button>
                  <button class="btn btn-ghost"  data-act="edit" data-id="${u.id}"><i class="fa-solid fa-pen"></i></button>
                  ${u.id !== currentUser.id ? `<button class="btn btn-danger" data-act="del" data-id="${u.id}"><i class="fa-solid fa-trash"></i></button>` : ''}
                </td>
              </tr>`).join('')}
            </tbody></table></div>
        </div>
      </div>`;

    document.getElementById('new-user').addEventListener('click', () => formUsuario());
    c.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.id, u = DB.find('usuarios', id);
      if (b.dataset.act === 'toggle') { DB.update('usuarios', id, { activo: !u.activo }); toast('Estado actualizado','success'); draw(); }
      if (b.dataset.act === 'edit')   formUsuario(id);
      if (b.dataset.act === 'del')    confirmDelete(u.nombre, () => { DB.remove('usuarios', id); toast('Usuario eliminado','success'); draw(); });
    }));
  }
  draw();
}

function formUsuario(id) {
  const u = id ? DB.find('usuarios', id) : { usuario:'', nombre:'', rol:'doctor', sucursal: SUCURSALES[0], activo: true, password:'' };
  openModal({
    title: id ? 'Editar usuario' : 'Nuevo usuario',
    body: `
      <form id="usuario-form" class="grid sm:grid-cols-2 gap-4">
        <div><label class="field">Usuario *</label><input class="input" name="usuario" value="${escapeHtml(u.usuario)}" required></div>
        <div><label class="field">Contraseña ${id ? '(dejar vacío para no cambiar)' : '*'}</label><input class="input" type="text" name="password" ${id?'':'required'}></div>
        <div class="sm:col-span-2"><label class="field">Nombre completo *</label><input class="input" name="nombre" value="${escapeHtml(u.nombre)}" required></div>
        <div>
          <label class="field">Rol *</label>
          <select class="select" name="rol">
            <option value="doctor"  ${u.rol==='doctor'?'selected':''}>Doctor</option>
            <option value="admin"   ${u.rol==='admin'?'selected':''}>Personal Administrativo</option>
            <option value="gerente" ${u.rol==='gerente'?'selected':''}>Gerente de Sucursal</option>
          </select>
        </div>
        <div>
          <label class="field">Sucursal *</label>
          <select class="select" name="sucursal">
            ${SUCURSALES.map(s => `<option ${s===u.sucursal?'selected':''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="sm:col-span-2 flex items-center gap-2">
          <input type="checkbox" id="activo" name="activo" ${u.activo?'checked':''}>
          <label for="activo" class="text-sm">Usuario activo</label>
        </div>
      </form>`,
    footer: `
      <button class="btn btn-ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" id="save-user"><i class="fa-solid fa-floppy-disk"></i> Guardar</button>`,
  });

  document.getElementById('save-user').addEventListener('click', () => {
    const f = document.getElementById('usuario-form');
    if (!f.reportValidity()) return;
    const data = Object.fromEntries(new FormData(f).entries());
    data.activo = !!data.activo;
    if (!data.password && id) delete data.password;
    if (id) { DB.update('usuarios', id, data); toast('Usuario actualizado','success'); }
    else    { data.id = uid('u'); data.creado = todayISO(); DB.add('usuarios', data); toast('Usuario creado','success'); }
    closeModal();
    renderUsuarios();
  });
}

/* ============================================================
   REPORTES — diferente por rol
   ============================================================ */
function renderReportes() {
  const c = document.getElementById('page-content');

  const reportsByRole = {
    doctor: [
      { id: 'rpt-pacientes',  label: 'Pacientes registrados por fecha',  icon: 'fa-users' },
      { id: 'rpt-consultas',  label: 'Consultas realizadas por fecha',   icon: 'fa-notes-medical' },
      { id: 'rpt-historial',  label: 'Historial consolidado de paciente', icon: 'fa-clock-rotate-left' },
    ],
    admin: [
      { id: 'rpt-facturas',   label: 'Facturas por fecha',               icon: 'fa-file-invoice-dollar' },
      { id: 'rpt-inventario', label: 'Inventario por categoría',          icon: 'fa-boxes-stacked' },
      { id: 'rpt-cliente',    label: 'Historial de facturas de un cliente', icon: 'fa-user-tag' },
    ],
    gerente: [
      { id: 'rpt-ventas',     label: 'Ventas por fecha',                 icon: 'fa-chart-line' },
      { id: 'rpt-consultas',  label: 'Consultas por fecha',              icon: 'fa-notes-medical' },
      { id: 'rpt-inventario', label: 'Inventario consolidado',           icon: 'fa-boxes-stacked' },
    ],
  };

  const reports = reportsByRole[currentUser.rol] || [];
  let active = reports[0]?.id;

  function draw() {
    c.innerHTML = `
      <div class="grid lg:grid-cols-4 gap-6">
        <div class="lg:col-span-1">
          <div class="panel">
            <div class="panel-head"><h3 class="font-semibold text-slate-700">Reportes disponibles</h3></div>
            <div class="p-2">
              ${reports.map(r => `
                <button data-r="${r.id}" class="w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2 mb-1 transition ${active===r.id?'bg-brand-700 text-white':'hover:bg-slate-100 text-slate-700'}">
                  <i class="fa-solid ${r.icon}"></i> <span class="text-sm">${r.label}</span>
                </button>`).join('')}
            </div>
          </div>
        </div>
        <div class="lg:col-span-3">
          <div id="report-content"></div>
        </div>
      </div>`;
    c.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => { active = b.dataset.r; draw(); }));
    drawReport(active);
  }
  draw();
}

function drawReport(id) {
  const c = document.getElementById('report-content');
  if (!c) return;
  switch (id) {
    case 'rpt-pacientes':  return reportPacientes(c);
    case 'rpt-consultas':  return reportConsultas(c);
    case 'rpt-historial':  return reportHistorial(c);
    case 'rpt-facturas':   return reportFacturas(c);
    case 'rpt-inventario': return reportInventario(c);
    case 'rpt-cliente':    return reportCliente(c);
    case 'rpt-ventas':     return reportVentas(c);
  }
}

/* ---------- helpers para reportes ---------- */
function dateRangeForm(initFrom = '', initTo = todayISO()) {
  return `
    <div class="flex flex-wrap items-end gap-3 mb-5">
      <div><label class="field">Desde</label><input class="input" type="date" id="r-from" value="${initFrom}"></div>
      <div><label class="field">Hasta</label><input class="input" type="date" id="r-to" value="${initTo}"></div>
      <button id="r-filter" class="btn btn-primary"><i class="fa-solid fa-filter"></i> Filtrar</button>
      <button id="r-print" class="btn btn-outline"><i class="fa-solid fa-print"></i> Imprimir</button>
    </div>`;
}

function inRange(d, from, to) {
  if (from && d < from) return false;
  if (to   && d > to)   return false;
  return true;
}

function reportPacientes(c) {
  const draw = () => {
    const from = document.getElementById('r-from')?.value;
    const to   = document.getElementById('r-to')?.value;
    const list = DB.list('pacientes').filter(p => inRange(p.creado, from, to));

    c.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 class="font-semibold text-slate-700">Pacientes registrados (${list.length})</h3></div>
        <div class="panel-body">
          ${dateRangeForm(from, to)}
          <div id="print-area" class="table-wrap">
            <h4 class="text-center font-bold mb-2">Reporte de Pacientes${from?` desde ${fmtDate(from)}`:''}${to?` hasta ${fmtDate(to)}`:''}</h4>
            <table class="table">
              <thead><tr><th>Nombre</th><th>DNI</th><th>Edad</th><th>Sexo</th><th>Teléfono</th><th>Registrado</th></tr></thead>
              <tbody>${list.map(p => `<tr>
                <td>${escapeHtml(p.nombre+' '+p.apellido)}</td>
                <td>${escapeHtml(p.dni)}</td>
                <td>${p.edad}</td>
                <td>${p.sexo}</td>
                <td>${escapeHtml(p.telefono||'—')}</td>
                <td>${fmtDate(p.creado)}</td>
              </tr>`).join('') || `<tr><td colspan="6" class="text-center text-slate-500">Sin resultados</td></tr>`}</tbody>
            </table>
          </div>
        </div>
      </div>`;
    document.getElementById('r-filter').addEventListener('click', draw);
    document.getElementById('r-print').addEventListener('click', () => window.print());
  };
  draw();
}

function reportConsultas(c) {
  const draw = () => {
    const from = document.getElementById('r-from')?.value;
    const to   = document.getElementById('r-to')?.value;
    const list = DB.list('consultas').filter(co => inRange(co.fecha, from, to)).sort((a,b)=>b.fecha.localeCompare(a.fecha));
    const pmap = Object.fromEntries(DB.list('pacientes').map(p => [p.id, p]));

    c.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 class="font-semibold text-slate-700">Consultas realizadas (${list.length})</h3></div>
        <div class="panel-body">
          ${dateRangeForm(from, to)}
          <div id="print-area" class="table-wrap">
            <h4 class="text-center font-bold mb-2">Reporte de Consultas${from?` desde ${fmtDate(from)}`:''}${to?` hasta ${fmtDate(to)}`:''}</h4>
            <table class="table">
              <thead><tr><th>Fecha</th><th>Paciente</th><th>Motivo</th><th>Diagnóstico</th></tr></thead>
              <tbody>${list.map(co => `<tr>
                <td>${fmtDate(co.fecha)}</td>
                <td>${pmap[co.pacienteId] ? escapeHtml(pmap[co.pacienteId].nombre+' '+pmap[co.pacienteId].apellido) : '—'}</td>
                <td>${escapeHtml(co.motivo)}</td>
                <td>${escapeHtml(co.diagnostico||'—')}</td>
              </tr>`).join('') || `<tr><td colspan="4" class="text-center text-slate-500">Sin resultados</td></tr>`}</tbody>
            </table>
          </div>
        </div>
      </div>`;
    document.getElementById('r-filter').addEventListener('click', draw);
    document.getElementById('r-print').addEventListener('click', () => window.print());
  };
  draw();
}

function reportHistorial(c) {
  const pacientes = DB.list('pacientes');
  let pid = pacientes[0]?.id;
  const draw = () => {
    const p = DB.find('pacientes', pid);
    const consultas = DB.list('consultas').filter(co => co.pacienteId === pid).sort((a,b)=>b.fecha.localeCompare(a.fecha));
    c.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 class="font-semibold text-slate-700">Historial consolidado por paciente</h3></div>
        <div class="panel-body">
          <div class="flex flex-wrap items-end gap-3 mb-5">
            <div class="flex-1 min-w-[200px]">
              <label class="field">Paciente</label>
              <select class="select" id="pid-sel">
                ${pacientes.map(pa => `<option value="${pa.id}" ${pa.id===pid?'selected':''}>${escapeHtml(pa.nombre+' '+pa.apellido)}</option>`).join('')}
              </select>
            </div>
            <button id="r-print" class="btn btn-outline"><i class="fa-solid fa-print"></i> Imprimir</button>
          </div>
          <div id="print-area">
            ${p ? `
              <h4 class="text-center font-bold mb-2">Historial Clínico — ${escapeHtml(p.nombre+' '+p.apellido)}</h4>
              <p class="text-sm text-center text-slate-500 mb-4">DNI: ${escapeHtml(p.dni)} · Edad: ${p.edad} años · Tel: ${escapeHtml(p.telefono||'—')}</p>
              ${consultas.length ? `<table class="table">
                <thead><tr><th>Fecha</th><th>Motivo</th><th>Diagnóstico</th><th>Prescripción</th></tr></thead>
                <tbody>${consultas.map(co => `<tr>
                  <td>${fmtDate(co.fecha)}</td>
                  <td>${escapeHtml(co.motivo)}</td>
                  <td>${escapeHtml(co.diagnostico||'—')}</td>
                  <td>${escapeHtml(co.prescripcion||'—')}</td>
                </tr>`).join('')}</tbody>
              </table>` : '<p class="text-center text-slate-500">Sin consultas registradas.</p>'}
            ` : ''}
          </div>
        </div>
      </div>`;
    document.getElementById('pid-sel').addEventListener('change', e => { pid = e.target.value; draw(); });
    document.getElementById('r-print').addEventListener('click', () => window.print());
  };
  draw();
}

function reportFacturas(c) {
  const draw = () => {
    const from = document.getElementById('r-from')?.value;
    const to   = document.getElementById('r-to')?.value;
    const list = DB.list('facturas').filter(f => inRange(f.fecha, from, to)).sort((a,b)=>b.fecha.localeCompare(a.fecha));
    const total = list.reduce((s,f)=>s+f.total,0);

    c.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 class="font-semibold text-slate-700">Facturas por fecha (${list.length}) — Total: <span class="text-brand-700">${fmtMoney(total)}</span></h3></div>
        <div class="panel-body">
          ${dateRangeForm(from, to)}
          <div id="print-area" class="table-wrap">
            <h4 class="text-center font-bold mb-2">Reporte de Facturas${from?` desde ${fmtDate(from)}`:''}${to?` hasta ${fmtDate(to)}`:''}</h4>
            <table class="table">
              <thead><tr><th>Nº</th><th>Fecha</th><th>Tipo</th><th>Cliente</th><th class="text-right">Total</th></tr></thead>
              <tbody>${list.map(f => `<tr>
                <td><code>${escapeHtml(f.numero)}</code></td>
                <td>${fmtDate(f.fecha)}</td>
                <td>${f.tipo}</td>
                <td>${escapeHtml(f.cliente)}</td>
                <td class="text-right">${fmtMoney(f.total)}</td>
              </tr>`).join('') || `<tr><td colspan="5" class="text-center text-slate-500">Sin resultados</td></tr>`}</tbody>
              <tfoot><tr><td colspan="4" class="text-right font-bold">TOTAL</td><td class="text-right font-bold text-brand-700">${fmtMoney(total)}</td></tr></tfoot>
            </table>
          </div>
        </div>
      </div>`;
    document.getElementById('r-filter').addEventListener('click', draw);
    document.getElementById('r-print').addEventListener('click', () => window.print());
  };
  draw();
}

function reportInventario(c) {
  let from = '', to = todayISO(), cat = 'all';
  const draw = () => {
    const list = DB.list('productos')
      .filter(p => cat === 'all' || p.categoria === cat)
      .filter(p => !p.creado || inRange(p.creado, from, to));
    const total = list.reduce((s,p)=>s + p.stock * p.precio, 0);
    c.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 class="font-semibold text-slate-700">Inventario (${list.length}) — Valor total: <span class="text-brand-700">${fmtMoney(total)}</span></h3></div>
        <div class="panel-body">
          <div class="flex flex-wrap items-end gap-3 mb-5">
            <div><label class="field">Desde</label><input class="input" type="date" id="r-from" value="${from}"></div>
            <div><label class="field">Hasta</label><input class="input" type="date" id="r-to" value="${to}"></div>
            <div><label class="field">Categoría</label>
              <select class="select" id="r-cat">
                <option value="all">Todas</option>
                ${CATEGORIAS_INVENTARIO.map(c => `<option ${c===cat?'selected':''}>${c}</option>`).join('')}
              </select>
            </div>
            <button id="r-filter" class="btn btn-primary"><i class="fa-solid fa-filter"></i> Filtrar</button>
            <button id="r-print" class="btn btn-outline"><i class="fa-solid fa-print"></i> Imprimir</button>
          </div>
          <div id="print-area" class="table-wrap">
            <h4 class="text-center font-bold mb-2">Reporte de Inventario · ${cat==='all'?'Todas las categorías':cat}</h4>
            <table class="table">
              <thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Marca</th><th class="text-right">Precio</th><th class="text-center">Stock</th><th class="text-right">Valor</th></tr></thead>
              <tbody>${list.map(p => `<tr>
                <td><code>${escapeHtml(p.codigo)}</code></td>
                <td>${escapeHtml(p.nombre)}</td>
                <td>${escapeHtml(p.categoria)}</td>
                <td>${escapeHtml(p.marca)}</td>
                <td class="text-right">${fmtMoney(p.precio)}</td>
                <td class="text-center">${p.stock}</td>
                <td class="text-right">${fmtMoney(p.stock * p.precio)}</td>
              </tr>`).join('') || `<tr><td colspan="7" class="text-center text-slate-500">Sin resultados</td></tr>`}</tbody>
              <tfoot><tr><td colspan="6" class="text-right font-bold">TOTAL</td><td class="text-right font-bold text-brand-700">${fmtMoney(total)}</td></tr></tfoot>
            </table>
          </div>
        </div>
      </div>`;
    document.getElementById('r-filter').addEventListener('click', () => {
      from = document.getElementById('r-from').value;
      to   = document.getElementById('r-to').value;
      cat  = document.getElementById('r-cat').value;
      draw();
    });
    document.getElementById('r-print').addEventListener('click', () => window.print());
  };
  draw();
}

function reportCliente(c) {
  const pacientes = DB.list('pacientes');
  let pid = pacientes[0]?.id;
  const draw = () => {
    const p = DB.find('pacientes', pid);
    const facturas = DB.list('facturas').filter(f => f.pacienteId === pid).sort((a,b)=>b.fecha.localeCompare(a.fecha));
    const total = facturas.reduce((s,f)=>s+f.total,0);
    c.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 class="font-semibold text-slate-700">Historial de facturas por cliente</h3></div>
        <div class="panel-body">
          <div class="flex flex-wrap items-end gap-3 mb-5">
            <div class="flex-1 min-w-[200px]">
              <label class="field">Cliente</label>
              <select class="select" id="cli-sel">
                ${pacientes.map(pa => `<option value="${pa.id}" ${pa.id===pid?'selected':''}>${escapeHtml(pa.nombre+' '+pa.apellido)}</option>`).join('')}
              </select>
            </div>
            <button id="r-print" class="btn btn-outline"><i class="fa-solid fa-print"></i> Imprimir</button>
          </div>
          <div id="print-area">
            ${p ? `
              <h4 class="text-center font-bold mb-1">Historial de Facturas</h4>
              <p class="text-sm text-center text-slate-500 mb-4">${escapeHtml(p.nombre+' '+p.apellido)} · ${escapeHtml(p.dni)}</p>
              ${facturas.length ? `<table class="table">
                <thead><tr><th>Nº</th><th>Fecha</th><th>Tipo</th><th>Items</th><th class="text-right">Total</th></tr></thead>
                <tbody>${facturas.map(f => `<tr>
                  <td><code>${escapeHtml(f.numero)}</code></td>
                  <td>${fmtDate(f.fecha)}</td>
                  <td>${f.tipo}</td>
                  <td>${f.items.length}</td>
                  <td class="text-right font-semibold">${fmtMoney(f.total)}</td>
                </tr>`).join('')}</tbody>
                <tfoot><tr><td colspan="4" class="text-right font-bold">TOTAL</td><td class="text-right font-bold text-brand-700">${fmtMoney(total)}</td></tr></tfoot>
              </table>` : '<p class="text-center text-slate-500">Sin facturas para este cliente.</p>'}
            `: ''}
          </div>
        </div>
      </div>`;
    document.getElementById('cli-sel').addEventListener('change', e => { pid = e.target.value; draw(); });
    document.getElementById('r-print').addEventListener('click', () => window.print());
  };
  draw();
}

function reportVentas(c) {
  let from = '', to = todayISO();
  const draw = () => {
    const list = DB.list('facturas').filter(f => inRange(f.fecha, from, to));
    const ventas = list.filter(f => f.tipo === 'venta');
    const consultas = list.filter(f => f.tipo === 'consulta');
    const totVentas    = ventas.reduce((s,f)=>s+f.total,0);
    const totConsultas = consultas.reduce((s,f)=>s+f.total,0);
    const totGeneral   = totVentas + totConsultas;

    c.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 class="font-semibold text-slate-700">Ventas consolidadas</h3></div>
        <div class="panel-body">
          ${dateRangeForm(from, to)}

          <div id="print-area">
            <h4 class="text-center font-bold mb-4">Reporte de Ventas${from?` desde ${fmtDate(from)}`:''}${to?` hasta ${fmtDate(to)}`:''}</h4>
            <div class="grid sm:grid-cols-3 gap-4 mb-5">
              ${statCard('Ventas de productos', fmtMoney(totVentas), 'fa-cart-shopping', 'bg-green-100 text-green-600')}
              ${statCard('Ingresos consultas',  fmtMoney(totConsultas), 'fa-stethoscope', 'bg-blue-100 text-blue-600')}
              ${statCard('Total general',       fmtMoney(totGeneral), 'fa-sack-dollar', 'bg-amber-100 text-amber-600')}
            </div>
            <div class="table-wrap"><table class="table">
              <thead><tr><th>Nº</th><th>Fecha</th><th>Tipo</th><th>Cliente</th><th class="text-right">Total</th></tr></thead>
              <tbody>${list.sort((a,b)=>b.fecha.localeCompare(a.fecha)).map(f => `<tr>
                <td><code>${escapeHtml(f.numero)}</code></td>
                <td>${fmtDate(f.fecha)}</td>
                <td>${f.tipo}</td>
                <td>${escapeHtml(f.cliente)}</td>
                <td class="text-right">${fmtMoney(f.total)}</td>
              </tr>`).join('') || `<tr><td colspan="5" class="text-center text-slate-500">Sin resultados</td></tr>`}</tbody>
            </table></div>
          </div>
        </div>
      </div>`;
    document.getElementById('r-filter').addEventListener('click', () => {
      from = document.getElementById('r-from').value;
      to   = document.getElementById('r-to').value;
      draw();
    });
    document.getElementById('r-print').addEventListener('click', () => window.print());
  };
  draw();
}

/* ============================================================
   FALLBACK
   ============================================================ */
function renderForbidden() {
  document.getElementById('page-content').innerHTML = `
    <div class="panel">
      <div class="empty-state">
        <i class="fa-solid fa-ban text-red-400"></i>
        <p class="text-lg font-semibold text-slate-700 mt-2">Acceso restringido</p>
        <p class="text-sm">Tu rol (<strong>${ROLE_LABEL[currentUser.rol]}</strong>) no tiene permiso para acceder a este módulo.</p>
      </div>
    </div>`;
}
