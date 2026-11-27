/* ==========================================================
 *  GESTIÓN DEL VENDEDOR · capa común (navegación, ingreso, Cartera, Mano a Mano, Oficina, Maestros)
 *  Ampliación de pago usa el código de su demo v2 sin cambios de lógica.
 * ========================================================== */

/* ---------- Datos DEMO compartidos ---------- */
const CARTERA_DEMO = [
  ['1018582','CARMEN ROSA QUISPE HUAMAN','41258963','AV UNIVERSITARIA 4520 LOS OLIVOS','987111222',-11.9782,-77.0705,'215'],
  ['1018601','BODEGA EL SOL DE ORO EIRL','20601234567','JR LAS PERLAS 120 SMP','',-11.9915,-77.0841,'215'],
  ['1018633','JUAN CARLOS MENDOZA RIVAS','10456789123','MZ B LT 7 PRO','951222333',-11.9450,-77.0760,'215'],
  ['1018650','MINIMARKET LUCERITO SAC','20612345678','AV NARANJAL 980 LOS OLIVOS','',-11.9720,-77.0620,'215'],
  ['1018702','ROSA ELVIRA TORRES CANO','09876543','CALLE LOS PINOS 45 COMAS','945666777',-11.9380,-77.0510,'215'],
  ['1018720','PEDRO LUIS VILCA ROMERO','10089433968','MZ M LT 13 SECTOR 1 GRUPO 23','',-11.9600,-77.0480,'215'],
  ['1018755','PANADERIA SAN MARTIN','20598765432','AV TUPAC AMARU 3300 COMAS','',-11.9300,-77.0550,'215'],
  ['1018790','LUZ MARINA CHAVEZ PAREDES','44556677','JR AMAZONAS 210 INDEPENDENCIA','',-11.9930,-77.0560,'215'],
  ['1018811','GLADYS ASCAYA RAMOS','07160768','SACSAYHUAMAN 398 INDEPENDENCIA','',-11.9782,-77.0470,'215'],
  ['1018840','INVERSIONES DON PEPE EIRL','20605551112','AV IZAGUIRRE 1500 LOS OLIVOS','',-11.9890,-77.0750,'215'],
  ['1018899','ABARROTES LA ECONOMICA','10411223344','MCDO UNICACHI PTO 45','',-11.9500,-77.0700,'215'],
  ['2020101','KAREN MARITE HUAYTA MELGAR','75613028','URB LOS CHASQUIS ET 2 MZ J LT 20','',-11.9910,-77.0966,'2595'],
  ['2020140','CARLOS CERECEDA LOPEZ','10412568406','MERCADO CHASKI INT 58','',-11.9910,-77.0967,'2595'],
  ['2020203','TEODORO ALEJANDRO DE LA CRUZ COSAR','40798143','MERCADO GLADYS CARRILLO PT19','',-11.9711,-77.0704,'2595'],
  ['2020250','MERY ELENA AQUINO VALLEJO','46670011','MZ U LT 3 VALLE DE SHARON','',-12.1714,-76.9675,'2595'],
  ['2020288','EMILIA SALAZAR SALINAS','43219876','JR HUANUCO 455 CERCADO','',-12.0351,-77.0430,'2595'],
  ['2020301','DISTRIBUIDORA LUTHI SAC','20614060094','MCDO VALLE CHILLON PTO 128','',-11.8871,-77.0314,'2595'],
  ['2020333','CRISTIAN TOLENTINO LEON','75521748','AV ANTISUYO 654','925553002',-11.9773,-77.0473,'2595'],
  ['2020399','SONIA LUCY MAYLLE CONDORI','45678912','CALLE LAS ALMENDRAS 4100','',-11.9450,-77.0600,'2595'],
  ['2020415','MERCADOS TRADICIONALES SAC','20615147479','MCDO CENTRAL PTO 12','',-12.0560,-77.0310,'2595'],
  ['3030001','JORGE VICTOR VILCAS QUISPE','25632137','MCDO DULANTO PTO 29 CALLAO','',-12.0500,-77.1200,'10270'],
  ['3030002','RONALD GABRIEL AYALA PUMA','70112233','AV PERU 2300 SMP','',-12.0250,-77.0800,'']
].map(a => ({ cod: a[0], nombre: a[1], doc: a[2], dir: a[3], tel: a[4], lat: a[5], lon: a[6], vend: a[7], sede: 'NORTE' }));

const PRODUCTOS = [ // Lista oficial PRODUCTOS_MANO_A_MANO.xlsx (KARDEX · producto · unidades por presentación)
  { cod: 'SDVEN-00001', nom: 'HUEVO DE CODORNIZ CALERA PX18', und: 18 },
  { cod: 'PRTER-00222', nom: 'HUEVO DE CORRAL GALLINAS LIBRES PX12', und: 12 },
  { cod: 'PRTER-00040', nom: 'HUEVO PARDO DOÑA JACINTA PX12', und: 12 },
  { cod: 'PRTER-00072', nom: 'HUEVO PARDO SUPER JUMBO CALERA PX10', und: 10 },
  { cod: 'PRTER-00393', nom: 'HUEVO JUMBO CALERA CX180', und: 180 },
  { cod: 'PRTER-00030', nom: 'HUEVO PARDO CALERA PX8', und: 8 },
  { cod: 'PRTER-00048', nom: 'HUEVO PARDO PET CALERA PX30', und: 30 },
  { cod: 'PRTER-00035', nom: 'HUEVO BLANCO CALERA PX15', und: 15 },
  { cod: 'PRTER-00566', nom: 'HUEVO ROJO PET CALERA X15', und: 15 },
  { cod: 'PRTER-00043', nom: 'HUEVO BLANCO SELLADO (KG)', und: 180 },
  { cod: 'PRTER-00570', nom: 'HUEVO ROJO MEDIANO CALERA CX180', und: 180 },
  { cod: 'PRTER-00227', nom: 'HUEVO PAQUETE X180 (11.8 KG)', und: 180 },
  { cod: 'PRTER-00034', nom: 'HUEVO CAJA X180 (11.8 KG)', und: 180 }
];
const GRUPO_CAR = 'tu grupo de CARTERA (ej. CARTERA MERCADOS / CARTERA AREQUIPA)';
const GRUPO_BAJA = 'el grupo BAJAS DE CLIENTES - LA CALERA';
const GRUPO_MAM = 'el grupo CAMBIO MANO A MANO - LA CALERA. Luego envía las fotos en el mismo grupo';

// Vendedores DEMO con código SAP; cualquier DNI de 8 dígitos con clave 1234 entra como el de Horizontal.
DEMO_DB.vendedores['11111111'].sap = '215';
DEMO_DB.vendedores['22222222'].sap = '2595';
DEMO_DB.vendedores['33333333'].sap = '3301';
DEMO_DB.vendedores['44444444'].sap = '4402';
CARTERA_DEMO.forEach(c => { if (!DEMO_DB.clientes[c.doc]) DEMO_DB.clientes[c.doc] = c.nombre; });
DEMO_DB.vendedores['11111111'].oficina = 'OFICINA LIMA'; DEMO_DB.vendedores['22222222'].oficina = 'OFICINA LIMA';
DEMO_DB.vendedores['33333333'].oficina = 'OFICINA NORTE'; DEMO_DB.vendedores['44444444'].oficina = 'OFICINA NORTE';
// Destinatarios por canal y oficina (en producción van en la hoja CANALES del servicio, nunca en esta página pública)
DEMO_DB.destinos = {
  'Horizontal|OFICINA LIMA': { para: ['jefe.ventas@ejemplo.com', 'asistencia@ejemplo.com', 'credito.horizontal@ejemplo.com', 'liquidacion.lima@ejemplo.com', 'liquidador.transporte@ejemplo.com'], cc: [] },
  'Horizontal|OFICINA NORTE': { para: ['jefe.ventas@ejemplo.com', 'asistencia@ejemplo.com', 'credito.horizontal@ejemplo.com', 'despacho.norte@ejemplo.com', 'liquidacion.norte@ejemplo.com', 'liquidador.transporte@ejemplo.com'], cc: [] },
  'Mercados|OFICINA LIMA': { para: ['jefe.ventas@ejemplo.com', 'asistencia@ejemplo.com', 'credito.mercados@ejemplo.com', 'liquidacion.lima@ejemplo.com', 'liquidador.transporte@ejemplo.com'], cc: [] },
  'Mercados|OFICINA NORTE': { para: ['jefe.ventas@ejemplo.com', 'asistencia@ejemplo.com', 'credito.mercados@ejemplo.com', 'despacho.norte@ejemplo.com', 'liquidacion.norte@ejemplo.com', 'liquidador.transporte@ejemplo.com'], cc: [] }
};

/* ---------- Tema ---------- */
function temaActual() { const t = document.documentElement.dataset.theme; return t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
function pintarTema() { $('btnTema').textContent = temaActual() === 'dark' ? '☀ CLARO' : '☾ OSCURO'; }
function cambiarTema() { const n = temaActual() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('gv-tema', n); } catch (e) {} pintarTema(); }
try { const t = localStorage.getItem('gv-tema'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}

/* ---------- Navegación ---------- */
const VISTAS_VEND = ['vmenu','cartera','mam','wmsg','menu','cliente','camion','monto','confirmar','ok','hist','voucher'];
const VISTAS_ANCHAS = ['ofichat','adm','sup','maestros'];
function show(view) {
  S.view = view;
  document.querySelectorAll('.view[data-view]').forEach(s => s.hidden = s.dataset.view !== view);
  const w = WIZARD[view];
  $('progressWrap').hidden = !w;
  if (w) {
    $('stepLabel').textContent = `Paso ${w[0]} de 4`; $('stepName').textContent = w[1];
    $('bar').style.width = ((w[0] - 1) / 4 * 100) + '%';
  }
  $('main').classList.toggle('ancho', VISTAS_ANCHAS.includes(view)); $('barra').classList.toggle('ancho', VISTAS_ANCHAS.includes(view));
  // Barra superior según quién está dentro
  let txt = '';
  if (S.vendedor && VISTAS_VEND.includes(view)) txt = `Vendedor <b>${esc(S.vendedor.nombre)}</b> · SAP ${esc(S.vendedor.sap || '')}`;
  else if (S.sup && view === 'sup') txt = `Supervisor <b>${esc(S.sup.nombre)}</b>`;
  else if (S.adm && ['ofi','ofichat','adm','maestros'].includes(view)) txt = `Oficina <b>${esc(S.adm.nombre || S.adm.usuario)}</b>`;
  $('barra').classList.toggle('hidden', !txt);
  $('barraTxt').innerHTML = txt;
  pintarAtajos(view);
  clearErrors();
  if (view === 'cartera') setTimeout(iniciarMapa, 30);
  window.scrollTo({ top: 0 });
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Atajos de la barra: los módulos que maneja cada perfil, marcando el actual
const PAGOS_VEND = ['menu','cliente','camion','monto','confirmar','ok','hist','voucher'];
function pintarAtajos(view) {
  const cont = $('atajos'); cont.textContent = '';
  let items = [];
  if (S.vendedor && VISTAS_VEND.includes(view)) items = [
    ['📍 Cartera', abrirCartera, view === 'cartera' || (view === 'wmsg' && S.wDe === 'car')],
    ['💳 Pagos', abrirPagos, PAGOS_VEND.includes(view)],
    ['🥚 Mano a Mano', abrirMam, view === 'mam' || (view === 'wmsg' && S.wDe === 'mam')]];
  else if (S.adm && ['ofi','ofichat','adm','maestros'].includes(view)) {
    items = [['📍 Cartera', () => abrirOfi('car'), view === 'ofichat' && OC.modo === 'car'],
      ['💳 Pagos', () => { show('adm'); loadAdm(); }, view === 'adm'],
      ['🥚 Mano a Mano', () => abrirOfi('mam'), view === 'ofichat' && OC.modo === 'mam']];
    if (S.adm.rol === 'APROBACION') items.push(['🗂️ Maestros', abrirMaestros, view === 'maestros']);
  }
  items.forEach(([t, fn, on]) => { const b = btn(t, on ? 'on' : '', fn); cont.append(b); });
}
$('barraSalir').addEventListener('click', salirTodo);
function salirTodo() {
  Object.assign(S, { dni: '', clave: '', vendedor: null, conductores: [], hist: [], cartera: [], sup: null, supList: [], adm: null, admList: [], deepId: '' });
  ['dni','clave','supCorreo','supClave','admUsuario','admClave'].forEach(i => { if ($(i)) $(i).value = ''; });
  show('home');
}

/* ---------- Ingreso del vendedor (uno solo para los tres procesos) ---------- */
function demoVend(d) { $('dni').value = d; $('clave').value = '1234'; $('btnLogin').click(); }
$('dni').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, ''); });
$('btnLogin').addEventListener('click', async () => {
  clearErrors();
  const dni = $('dni').value.trim(), clave = $('clave').value.trim();
  if (!/^\d{8}$/.test(dni)) return fail('errLogin', 'Tu DNI tiene 8 números. Revisa que esté completo.');
  const b = $('btnLogin'); busy(b, true, 'Verificando…');
  try {
    const datos = await PZ.vendedor(dni);
    S.pagosOk = false; S.hist = [];
    if (datos) {
      // Vendedor real: su cartera sale del padrón cifrado (el mismo de Mano a Mano)
      S.real = true;
      S.vendedor = { dni, sap: String(datos.sap), nombre: 'SAP ' + datos.sap, supervisor: '', canal: '' };
      S.cartera = datos.cl.map(c => ({ cod: String(c[0]), nombre: c[1], dir: '', lat: null, lon: null }));
      if (clave) { try { const r = await api('ingresar', { dni, clave }); pagosListos(dni, clave, r); } catch (e) {} }
    } else {
      if (PZ.st.P && !['11111111', '22222222', '33333333', '44444444'].includes(dni)) throw new Error('Tu DNI no está en el padrón. Avisa a tu supervisor.');
      if (!clave) throw new Error('Escribe tu clave.');
      const r = await api('ingresar', { dni, clave });
      S.real = false; S.vendedor = r.vendedor; S.cartera = r.cartera || [];
      pagosListos(dni, clave, r);
    }
    $('mName').textContent = S.vendedor.nombre; $('mSap').textContent = S.vendedor.sap || '';
    $('mInfo').textContent = (S.vendedor.supervisor ? `Supervisor: ${S.vendedor.supervisor} · Canal: ${S.vendedor.canal} · ` : '') + `${S.cartera.length} clientes en tu cartera` + (S.real ? ' · padrón en línea' : ' · DEMO');
    $('mAviso').textContent = '';
    $('clave').value = '';
    show('vmenu');
  } catch (e) { fail('errLogin', e.message); }
  finally { busy(b, false); }
});
function pagosListos(dni, clave, r) {
  S.pagosOk = true; S.dni = dni; S.clave = clave; S.conductores = r.conductores || [];
  S.vendedor = Object.assign({}, S.vendedor, r.vendedor, { sap: S.vendedor && S.vendedor.sap || r.vendedor.sap });
  $('vName').textContent = r.vendedor.nombre;
  $('vInfo').textContent = `Supervisor: ${r.vendedor.supervisor} · Canal: ${r.vendedor.canal}` + (r.vendedor.oficina ? ' · ' + r.vendedor.oficina : '');
  fillDrivers();
}
function abrirPagos() {
  if (!S.pagosOk) { if (S.view !== 'vmenu') show('vmenu'); $('mAviso').textContent = 'Para Gestión de Pagos sal e ingresa también tu clave. Si no la tienes, pídesela a tu supervisor.'; return; }
  show('menu');
}

/* ---------- Buscador de clientes (Cartera y Mano a Mano) ---------- */
const mascara = n => String(n).split(' ').filter(Boolean).slice(0, 2).map(w => w.slice(0, 3) + '***').join(' ');
function buscador(pref, onPick) {
  const inp = $(pref + 'Busca'), box = $(pref + 'Sug');
  inp.addEventListener('input', () => {
    const q = CORE.norm(inp.value);
    if (q.length < 2) { box.classList.add('hidden'); return; }
    const hits = S.cartera.filter(c => c.cod.includes(q) || CORE.norm(c.nombre).includes(q)).slice(0, 8);
    box.textContent = '';
    if (!hits.length) box.append(el('div', 'hint', 'Sin coincidencias en tu cartera'));
    hits.forEach(c => {
      const d = el('div'); d.innerHTML = `<b>${esc(c.cod)}</b> · ${esc(mascara(c.nombre))}<br><small class="hint">${esc(c.dir)}</small>`;
      d.addEventListener('click', () => { box.classList.add('hidden'); inp.value = ''; onPick(c); pintarSel(pref, c, () => onPick(null)); });
      box.append(d);
    });
    box.classList.remove('hidden');
  });
}
function pintarSel(pref, c, quitar) {
  const s = $(pref + 'Sel'), inp = $(pref + 'Busca');
  s.textContent = '';
  if (!c) { inp.hidden = false; return; }
  inp.hidden = true; inp.classList.remove('bad');
  const d = el('div', 'sel'); d.innerHTML = `<span><b>${esc(c.cod)}</b> · ${esc(mascara(c.nombre))}<br><small class="hint">${esc(c.dir)}</small></span>`;
  d.append(btn('Cambiar', 'gris', () => { quitar(); s.textContent = ''; inp.hidden = false; inp.focus(); }));
  s.append(d);
}
function marcar(id, malo) { $(id).classList.toggle('bad', !!malo); return !malo; }
function mostrarMensaje(txt, grupo, otra) {
  $('wTxt').textContent = txt; $('wGrupo').textContent = 'Envíalo a ' + grupo + '.';
  $('wLink').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
  $('wOk').textContent = ''; S.wOtra = otra; show('wmsg');
}
$('wCopiar').addEventListener('click', () => navigator.clipboard.writeText($('wTxt').textContent).then(() => okMsg('wOk', 'Copiado. Pégalo en el grupo.')).catch(() => {}));
$('wOtra').addEventListener('click', () => S.wOtra && S.wOtra());

/* ==========================================================
 *  GESTIÓN DE CARTERA
 * ========================================================== */
let carTipo = 'ACTUALIZACIÓN DE COORDENADAS', selC = null, nuevo = null, mapa = null, mkAct = null, mkNew = null;
const AYUDA = {
  'ACTUALIZACIÓN DE COORDENADAS': 'El cliente ya es tuyo, pero su punto en el mapa está mal. Párate en la puerta del cliente.',
  'ASIGNACIÓN A MI CARTERA': 'El cliente existe pero no está en tu cartera. Escribe su código, DNI o RUC y marca dónde está.',
  'BAJA': 'El cliente deja de comprar o está duplicado. Se envía a otro grupo.'
};
function abrirCartera() { limpiarCartera(); tipoCartera('ACTUALIZACIÓN DE COORDENADAS'); show('cartera'); }
document.querySelectorAll('#carTabs button').forEach(b => b.addEventListener('click', () => tipoCartera(b.dataset.t)));
function tipoCartera(t) {
  carTipo = t;
  document.querySelectorAll('#carTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  const asig = t === 'ASIGNACIÓN A MI CARTERA', baja = t === 'BAJA';
  $('cAyuda').textContent = AYUDA[t];
  $('cClienteMio').classList.toggle('hidden', asig);
  $('cClienteOtro').classList.toggle('hidden', !asig);
  $('cBloqueUbic').classList.toggle('hidden', baja);
  $('cBloqueDatos').classList.toggle('hidden', t !== 'ACTUALIZACIÓN DE COORDENADAS');
  $('cBloqueBaja').classList.toggle('hidden', !baja);
  document.querySelector('[data-view=cartera] .card').classList.toggle('modo-baja', baja);
  if (asig) { selC = null; pintarSel('c', null); dibujarActual(); }
  clearErrors(); document.querySelectorAll('#vista-cartera .bad, [data-view=cartera] .bad').forEach(x => x.classList.remove('bad'));
  if (!baja) setTimeout(() => { iniciarMapa(); if (mapa) mapa.invalidateSize(); }, 30);
}
buscador('c', c => { selC = c; dibujarActual(); leerUbic(); });
$('bMot').addEventListener('change', e => { $('bDobleWrap').classList.toggle('hidden', e.target.value !== 'DOBLE CÓDIGO'); $('cObsReq').classList.toggle('hidden', e.target.value !== 'OTRO'); });
$('cUbic').addEventListener('input', () => leerUbic());
function limpiarCartera() {
  ['cIdOtro','cNomOtro','cUbic','cDir','cRef','cTel','cObs','bMot','bDoble'].forEach(i => { $(i).value = ''; $(i).classList.remove('bad'); });
  selC = null; nuevo = null; pintarSel('c', null); $('cUbInfo').textContent = ''; $('cUbInfo').className = 'hint';
  $('bDobleWrap').classList.add('hidden'); $('cObsReq').classList.add('hidden'); dibujarActual();
}
function iniciarMapa() {
  if (typeof L === 'undefined') return;
  if (mapa) { mapa.invalidateSize(); return; }
  mapa = L.map('map').setView([-11.98, -77.06], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(mapa);
  mapa.on('click', e => { $('cUbic').value = e.latlng.lat.toFixed(6) + ', ' + e.latlng.lng.toFixed(6); leerUbic('MAPA'); });
  dibujarActual();
}
function dibujarActual() {
  if (!mapa) return;
  if (mkAct) { mapa.removeLayer(mkAct); mkAct = null; }
  if (selC && selC.lat != null) {
    mkAct = L.circleMarker([selC.lat, selC.lon], { radius: 9, color: '#0f6b3f', fillColor: '#fff', fillOpacity: 1, weight: 3 }).addTo(mapa).bindTooltip('Punto actual');
    mapa.setView([selC.lat, selC.lon], 16);
  }
  pintarNuevo();
}
function pintarNuevo() {
  if (!mapa) return;
  if (mkNew) { mapa.removeLayer(mkNew); mkNew = null; }
  if (nuevo) {
    mkNew = L.circleMarker([nuevo.lat, nuevo.lon], { radius: 9, color: '#2463c9', fillColor: '#2463c9', fillOpacity: .9 }).addTo(mapa).bindTooltip('Punto nuevo');
    if (mkAct) mapa.fitBounds(L.latLngBounds([mkAct.getLatLng(), mkNew.getLatLng()]).pad(0.4), { maxZoom: 17 });
    else mapa.setView([nuevo.lat, nuevo.lon], 17);
  }
}
function leerUbic(origen) {
  const v = $('cUbic').value.trim(), c = CORE.leerCoords(v), info = $('cUbInfo');
  const prec = nuevo && nuevo.precision;
  nuevo = null;
  if (!v) { info.textContent = ''; info.className = 'hint'; pintarNuevo(); return; }
  if (c.lat != null) {
    nuevo = { lat: c.lat, lon: c.lon, origen: origen || (c.link ? 'ENLACE' : 'COORDENADAS'), precision: origen === 'GPS' ? prec : null };
    let t = `✔ ${c.lat}, ${c.lon}`;
    if (selC) { const d = CORE.distM(selC.lat, selC.lon, c.lat, c.lon); if (d != null) t += ` · a ${d >= 1000 ? (d / 1000).toFixed(1) + ' km' : d + ' m'} del punto actual`; }
    info.textContent = t; info.className = 'pill pok';
  } else if (c.corto) {
    info.textContent = '⚠ Ese enlace corto no muestra la coordenada. Ábrelo en Google Maps, mantén presionado el punto y copia los números, o usa “Usar mi ubicación actual”.';
    info.className = 'pill pwarn';
  } else { info.textContent = '✖ No se reconoce una coordenada de Perú.'; info.className = 'pill perr'; }
  pintarNuevo();
}
function usarGPS() {
  const info = $('cUbInfo');
  if (!navigator.geolocation) { info.textContent = 'Este navegador no da ubicación.'; return; }
  info.textContent = 'Buscando señal GPS…'; info.className = 'hint';
  navigator.geolocation.getCurrentPosition(p => {
    $('cUbic').value = p.coords.latitude.toFixed(6) + ', ' + p.coords.longitude.toFixed(6);
    leerUbic('GPS'); nuevo.precision = Math.round(p.coords.accuracy);
    info.textContent += ` · precisión ${nuevo.precision} m` + (nuevo.precision > 50 ? ' (baja: espera unos segundos y vuelve a intentar)' : '');
  }, e => { info.textContent = 'No se pudo obtener la ubicación: ' + e.message; info.className = 'pill perr'; }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
}
$('btnCar').addEventListener('click', () => {
  clearErrors();
  const t = carTipo, v = S.vendedor; let ok = true; const L2 = [];
  if (t === 'BAJA') {
    const mot = $('bMot').value;
    ok &= marcar('cBusca', !selC); ok &= marcar('bMot', !mot);
    if (mot === 'DOBLE CÓDIGO') ok &= marcar('bDoble', !/^\d{5,8}$/.test($('bDoble').value.trim()) || (selC && $('bDoble').value.trim() === selC.cod));
    ok &= marcar('cObs', mot === 'OTRO' && $('cObs').value.trim().length < 5);
    if (!ok) return fail('errCar', 'Completa los campos marcados en rojo.');
    L2.push('*BAJA DE CLIENTE*', 'COD CLIENTE: ' + selC.cod, 'VENDEDOR (SAP): ' + v.sap, 'MOTIVO: ' + mot);
    if (mot === 'DOBLE CÓDIGO') L2.push('COD QUE SE QUEDA: ' + $('bDoble').value.trim());
    if ($('cObs').value.trim()) L2.push('OBS: ' + $('cObs').value.trim());
    S.wDe = 'car';
    return mostrarMensaje(L2.join('\n'), GRUPO_BAJA, () => { abrirCartera(); tipoCartera('BAJA'); });
  }
  const asig = t === 'ASIGNACIÓN A MI CARTERA', tel = $('cTel').value.replace(/\D/g, '');
  if (asig) {
    ok &= marcar('cIdOtro', ![7, 8, 11].includes($('cIdOtro').value.replace(/\D/g, '').length));
    ok &= marcar('cNomOtro', $('cNomOtro').value.trim().length < 3);
  } else ok &= marcar('cBusca', !selC);
  const conDatos = t === 'ACTUALIZACIÓN DE COORDENADAS';
  ok &= marcar('cUbic', !nuevo);
  ok &= marcar('cTel', conDatos && tel && !/^9\d{8}$/.test(tel));
  if (!ok) return fail('errCar', 'Completa los campos marcados en rojo.');
  L2.push('*CORRECCIÓN DE CLIENTE*', 'SOLICITUD: ' + t);
  if (asig) { const id = $('cIdOtro').value.replace(/\D/g, ''); L2.push((id.length === 7 ? 'COD CLIENTE: ' : 'DOC CLIENTE: ') + id, 'NOMBRE CLIENTE: ' + $('cNomOtro').value.trim().toUpperCase()); }
  else L2.push('COD CLIENTE: ' + selC.cod);
  L2.push('VENDEDOR (SAP): ' + v.sap);
  if (nuevo) {
    L2.push('COORDENADAS: ' + nuevo.lat + ', ' + nuevo.lon, 'UBICACIÓN: https://maps.google.com/?q=' + nuevo.lat + ',' + nuevo.lon, 'ORIGEN: ' + nuevo.origen);
    if (nuevo.precision) L2.push('PRECISIÓN GPS: ' + nuevo.precision + ' m');
  }
  if (conDatos) {
    if ($('cDir').value.trim()) L2.push('DIRECCIÓN NUEVA: ' + $('cDir').value.trim().toUpperCase());
    if ($('cRef').value.trim()) L2.push('REFERENCIA: ' + $('cRef').value.trim().toUpperCase());
    if (tel) L2.push('TELÉFONO NUEVO: ' + tel);
  }
  const tipo = t;
  S.wDe = 'car';
  mostrarMensaje(L2.join('\n'), GRUPO_CAR, () => { abrirCartera(); tipoCartera(tipo); });
});

/* ==========================================================
 *  MANO A MANO
 * ========================================================== */
let selM = null;
function opcionesProducto(sel, vacio) {
  sel.textContent = ''; sel.add(new Option(vacio, ''));
  PRODUCTOS.forEach(p => sel.add(new Option(p.cod + ' · ' + p.nom, p.cod)));
}
function opcionesUnidad(sel, cod) {
  const p = PRODUCTOS.find(x => x.cod === cod), prev = sel.value; sel.textContent = '';
  const ops = !p ? [['UNIDADES', 1]] : p.und === 180 ? [['JABAS X180', 180], ['MEDIA JABA X90', 90], ['UNIDADES', 1]] : [['PAQUETES X' + p.und, p.und], ['UNIDADES', 1]];
  ops.forEach(([t, f]) => { const o = new Option(t, t); o.dataset.f = f; sel.add(o); });
  if ([...sel.options].some(o => o.value === prev)) sel.value = prev;
}
function totalHuevos(n) {
  const q = parseInt($('mQ' + n).value, 10) || 0, o = $('mU' + n).selectedOptions[0];
  const t = q * (o ? +o.dataset.f : 1);
  $('mT' + n).textContent = q && $('mP' + n).value ? `= ${t.toLocaleString('es-PE')} huevos` : '';
  return t;
}
[1, 2].forEach(n => {
  opcionesProducto($('mP' + n), n === 1 ? '— Elegir —' : '— Ninguno —'); opcionesUnidad($('mU' + n), '');
  $('mP' + n).addEventListener('change', () => { opcionesUnidad($('mU' + n), $('mP' + n).value); totalHuevos(n); });
  ['mQ' + n, 'mU' + n].forEach(i => $(i).addEventListener('input', () => totalHuevos(n)));
});
$('mOtro').addEventListener('change', e => $('mBloque2').classList.toggle('hidden', !e.target.checked));
$('mMot').addEventListener('change', e => $('mMotOtroWrap').classList.toggle('hidden', e.target.value !== 'OTRO'));
buscador('m', c => { selM = c; });
function abrirMam() {
  ['mP1','mQ1','mP2','mQ2','mMot','mMotOtro','mTel','mDir','mVol','mObs'].forEach(i => { $(i).value = ''; $(i).classList.remove('bad'); });
  $('mFec').value = hoyISO(); $('mFec').max = hoyISO(); $('mOtro').checked = false; $('mBloque2').classList.add('hidden');
  $('mMotOtroWrap').classList.add('hidden'); selM = null; pintarSel('m', null); [1, 2].forEach(n => { opcionesUnidad($('mU' + n), ''); totalHuevos(n); });
  show('mam');
}
$('btnMam').addEventListener('click', () => {
  clearErrors(); let ok = true;
  const q1 = parseInt($('mQ1').value, 10) || 0, t1 = totalHuevos(1), dos = $('mOtro').checked && $('mP2').value, t2 = dos ? totalHuevos(2) : 0;
  const tel = $('mTel').value.replace(/\D/g, '');
  ok &= marcar('mBusca', !selM); ok &= marcar('mP1', !$('mP1').value); ok &= marcar('mQ1', !(q1 > 0));
  if (dos) ok &= marcar('mQ2', !((parseInt($('mQ2').value, 10) || 0) > 0));
  ok &= marcar('mMot', !$('mMot').value); ok &= marcar('mMotOtro', $('mMot').value === 'OTRO' && $('mMotOtro').value.trim().length < 3);
  ok &= marcar('mFec', !$('mFec').value); ok &= marcar('mVol', !$('mVol').value.trim());
  ok &= marcar('mTel', tel && !/^9\d{8}$/.test(tel));
  if (!ok) return fail('errMam', 'Completa los campos marcados en rojo.');
  const p1 = PRODUCTOS.find(p => p.cod === $('mP1').value), p2 = dos ? PRODUCTOS.find(p => p.cod === $('mP2').value) : null;
  const [y, m, d] = $('mFec').value.split('-');
  const L2 = ['*CAMBIO MANO A MANO*', 'COD CLIENTE: ' + selM.cod, 'PRODUCTO 1: ' + p1.cod + ' ' + p1.nom, 'CANTIDAD 1: ' + t1 + ' UNIDADES'];
  if (p2) L2.push('PRODUCTO 2: ' + p2.cod + ' ' + p2.nom, 'CANTIDAD 2: ' + t2 + ' UNIDADES');
  L2.push('MOTIVO: ' + ($('mMot').value === 'OTRO' ? $('mMotOtro').value.trim().toUpperCase() : $('mMot').value),
    'FECHA QUE LLEGÓ: ' + `${d}/${m}/${y}`, 'VOLUMEN DE COMPRA: ' + $('mVol').value.trim().toUpperCase(), 'VENDEDOR (SAP): ' + S.vendedor.sap);
  if (tel) L2.push('TELEFONO 2: ' + tel);
  if ($('mDir').value.trim()) L2.push('DIRECCION 2: ' + $('mDir').value.trim().toUpperCase());
  if ($('mObs').value.trim()) L2.push('OBS: ' + $('mObs').value.trim());
  S.wDe = 'mam';
  mostrarMensaje(L2.join('\n'), GRUPO_MAM, abrirMam);
});

/* ==========================================================
 *  OFICINA: chat de WhatsApp → Excel (Cartera y Mano a Mano)
 * ========================================================== */
let OC = { modo: 'car', chats: [], R: null, tab: '' };
function abrirOfi(modo) {
  OC = { modo, chats: [], R: null, tab: '' };
  $('ocTit').textContent = modo === 'car' ? 'Cartera · correcciones y bajas' : 'Mano a Mano · Excel consolidado';
  $('ocChat').value = ''; $('ocProc').disabled = true; $('ocRes').classList.add('hidden');
  $('ocInfo').innerHTML = 'Sin archivos. <a href="#" onclick="ejemploChat();return false">Usar chat de ejemplo</a>';
  $('ocAviso').textContent = ''; $('ocNota').textContent = '';
  pintarHist(); pintarPadronOfi();
  show('ofichat');
}
$('ocChat').addEventListener('change', async e => {
  OC.chats = [];
  for (const f of e.target.files) {
    if (/\.zip$/i.test(f.name)) { const z = await JSZip.loadAsync(f); for (const n of Object.keys(z.files)) if (/\.txt$/i.test(n)) OC.chats.push({ nombre: f.name, texto: await z.files[n].async('string') }); }
    else OC.chats.push({ nombre: f.name, texto: await f.text() });
  }
  $('ocInfo').textContent = OC.chats.length ? OC.chats.map(c => c.nombre).join(', ') : 'No se encontró ningún .txt dentro.';
  $('ocProc').disabled = !OC.chats.length;
});
$('ocProc').addEventListener('click', procesarChat);
function pintarPadronOfi() {
  const P = PZ.st.P, A = PZ.st.admin;
  $('ocPad').textContent = A ? `Padrón abierto: ${A.cl.length.toLocaleString('es-PE')} clientes · ${A.ven.length} vendedores (actualizado ${P ? P.gen : ''}). Los Excel se cruzan con datos reales.`
    : P ? `Padrón en línea disponible (${(P.ncl || 0).toLocaleString('es-PE')} clientes, actualizado ${P.gen}). Ábrelo con la contraseña maestra para cruzar con datos reales; si no, se usa el padrón DEMO.`
    : 'Sin conexión con el padrón en línea: se usa el padrón DEMO.';
  $('ocPwWrap').hidden = !!A || !P;
}
$('ocUnlock').addEventListener('click', async () => {
  const b = $('ocUnlock'); busy(b, true, 'Abriendo…');
  const A = await PZ.abrirAdmin($('ocPw').value);
  busy(b, false); $('ocPw').value = '';
  if (!A) { $('ocAviso').textContent = 'Contraseña maestra incorrecta.'; return; }
  $('ocAviso').textContent = ''; pintarPadronOfi();
});
function mensajesChat() {
  let msgs = [];
  const vacios = [];
  for (const c of OC.chats) {
    const m = CORE.parseChat(c.texto, c.nombre).filter(x => x.autor);
    if (!m.length) vacios.push(nombreCartera(c.nombre));
    m.forEach(x => x.cartera = nombreCartera(c.nombre));
    msgs = msgs.concat(m);
  }
  $('ocAviso').textContent = vacios.length ? 'Llegó vacío (sin mensajes): ' + vacios.join(', ') + '. No se generaron filas de ese chat.' : '';
  msgs.sort((a, b) => a.fecha - b.fecha);
  const k = new Set(); msgs = msgs.filter(m => { const x = +m.fecha + '|' + m.autor + '|' + m.texto.slice(0, 80); if (k.has(x)) return false; k.add(x); return true; });
  const d = $('ocDesde').value ? new Date($('ocDesde').value + 'T00:00') : null, h = $('ocHasta').value ? new Date($('ocHasta').value + 'T23:59:59') : null;
  msgs = msgs.filter(m => (!d || m.fecha >= d) && (!h || m.fecha <= h));
  OC.claves = msgs.map(claveMsg);
  if ($('ocSoloNuevos').checked) {
    const H = leerHist(), antes = msgs.length;
    msgs = msgs.filter(m => !H.msgs[claveMsg(m)]);
    OC.omitidos = antes - msgs.length;
  } else OC.omitidos = 0;
  return msgs;
}
/* ---------- Historial entre días (en este equipo) ---------- */
const HKEY = () => 'gv-hist-' + OC.modo;
const claveMsg = m => +m.fecha + '|' + m.autor + '|' + String(m.texto).slice(0, 60);
function leerHist() { try { return JSON.parse(localStorage.getItem(HKEY())) || { msgs: {}, cli: {} }; } catch (e) { return { msgs: {}, cli: {} }; } }
function guardarHist(H) { try { localStorage.setItem(HKEY(), JSON.stringify(H)); } catch (e) {} pintarHist(); }
function pintarHist() {
  const H = leerHist(), n = Object.keys(H.msgs).length;
  $('ocHist').innerHTML = n ? `Este equipo ya procesó ${n.toLocaleString('es-PE')} mensajes de ${OC.modo === 'car' ? 'Cartera' : 'Mano a Mano'}. <a href="#" onclick="olvidarHist();return false">Olvidar historial</a>` : 'Todavía no hay historial en este equipo: se procesará todo el chat.';
}
function olvidarHist() { try { localStorage.removeItem(HKEY()); } catch (e) {} pintarHist(); }
function marcarProcesado(sol) {
  const H = leerHist();
  (OC.claves || []).forEach(k => H.msgs[k] = 1);
  (sol || []).forEach(r => { const id = idCliente(r); if (id) (H.cli[id] = H.cli[id] || []).push({ f: fF(r.fecha), lat: r.lat, lon: r.lon }); });
  guardarHist(H);
}
function nombreCartera(archivo) {
  let n = String(archivo || '').replace(/\.(zip|txt)$/i, '').replace(/^(chat de whatsapp con|whatsapp chat - |whatsapp chat with)\s*/i, '').replace(/^cartera[_\s-]*/i, '').replace(/[_-]+/g, ' ').trim();
  n = n.toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase());
  const h = new Date();
  return (n || 'Cartera') + ` (${String(h.getDate()).padStart(2, '0')}/${String(h.getMonth() + 1).padStart(2, '0')})`;
}
const fF = d => d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const fH = d => d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
const VEND_SAP = () => Object.values(DEMO_DB.vendedores).map(v => v.sap).concat(['10270']);
function procesarChat() {
  const msgs = mensajesChat();
  if (OC.modo === 'car') {
    const { sol, noLeidos } = CORE.solicitudes(msgs);
    const real = !!PZ.st.admin;
    CORE.validar(sol, real ? PZ.clientesCartera() : CARTERA_DEMO, real ? PZ.vendedoresPadron().map(v => v.sap) : VEND_SAP());
    const H = leerHist();
    sol.forEach(r => { r.cartera = (msgs.find(m => +m.fecha === +r.fecha && m.autor === r.autor) || {}).cartera || nombreCartera(r.archivo); r.previo = (H.cli[idCliente(r)] || []).slice(-1)[0] || null; });
    const piloto = sol.filter(s => !['BAJA','ALTA'].includes(s.tipo)), altas = sol.filter(s => s.tipo === 'ALTA'), baja = sol.filter(s => s.tipo === 'BAJA');
    const fp = filasPiloto(piloto), fa = filasPiloto(altas);
    const cortos = sol.filter(s => s.corto).length, porConf = piloto.filter(s => s.tipo === 'POR CONFIRMAR').length;
    OC.R = {
      sol,
      tabs: [['sol', 'Solicitudes', fp], ['alt', 'Altas (no pegar)', fa], ['baja', 'Bajas', filasBaja(baja)], ['no', 'No leídos', noLeidos.map((r, i) => ({ '#': i + 1, FECHA: fF(r.fecha), HORA: fH(r.fecha), 'ENVIADO POR': r.autor, MOTIVO: r.motivo, TEXTO: r.texto }))]],
      kpis: [['Solicitudes', piloto.length, 'g'], ['Altas', altas.length, ''], ['Bajas', baja.length, ''], ['Por confirmar', porConf, 'w'], ['Enlaces cortos', cortos, 'w'], ['Rechazadas', sol.filter(s => s.rechazada).length, 'c'], ['No leídos', noLeidos.length, 'c']],
      ver: { sol: COLS_PILOTO.map(c => c.h).filter(h => h !== 'URL_Maps'), alt: ['Cartera','Identificador','Vendedor','NombreCliente','Latitud','Longitud','Observacion','FechaSolicitud'], baja: ['#','FECHA','ENVIADO POR','COD CLIENTE','CLIENTE','VENDEDOR SAP','MOTIVO','ATENDIDO (CHAT)','ALERTAS'], no: ['#','FECHA','ENVIADO POR','MOTIVO','TEXTO'] },
      excel: [['piloto', 'Descargar Carteras_consolidado', '', '', [fp, fa]], ['baja', 'Descargar Excel BAJAS', 'BAJAS_CLIENTES_', 'BAJAS', baja]]
    };
    $('ocNota').textContent = (OC.omitidos ? `${OC.omitidos.toLocaleString('es-PE')} mensajes ya procesados antes se omitieron. ` : '') + 'Al descargar el consolidado, estos mensajes quedan marcados como procesados en este equipo.';
  } else {
    const SR = procesarMamOriginal();
    const U = SR.rows.filter(r => !r.dup);
    const fila = r => ({ '#': r.n, FECHA: r.fecha instanceof Date ? fF(r.fecha) + ' ' + fH(r.fecha) : r.fecha, 'Código cliente': r.cod ?? '', Cliente: r.cliente || r.cliente_chat, Vendedor: r.vendedor || r.vend_chat,
      'numero de huevos rotos': r.unidades ?? r.cant_chat, KARDEX: r.kardex, Producto: r.producto, SEDE: r.sede ?? '', 'TELEFONO 2': r.tel2 ?? '', 'DIRECCION 2': r.dir2 ?? '', 'ENVIADO POR': r.sup, MÉTODO: r.metodo, REENVÍO: r.dup ? 'SÍ' : '', ALERTAS: [...r.errores, ...r.alertas].join(' · ') });
    OC.R = {
      sol: [],
      tabs: [['mam', 'Cambio mano a mano', U.map(fila)], ['det', 'Detalle (con reenvíos)', SR.rows.map(fila)]],
      kpis: [['Solicitudes', SR.nReqs, 'g'], ['Filas', U.length, ''], ['Huevos', U.reduce((s, r) => s + (r.unidades || 0), 0).toLocaleString('es-PE'), ''], ['Con errores', U.filter(r => r.errores.length).length, 'c'], ['Con alertas', U.filter(r => r.alertas.length).length, 'w'], ['Reenvíos omitidos', SR.rows.length - U.length, '']],
      ver: { mam: ['FECHA','Código cliente','Cliente','Vendedor','numero de huevos rotos','KARDEX','Producto','SEDE','TELEFONO 2','DIRECCION 2','ALERTAS'], det: ['#','FECHA','ENVIADO POR','Código cliente','KARDEX','numero de huevos rotos','MÉTODO','REENVÍO','ALERTAS'] },
      excel: [['mamOrig', 'Descargar Excel MANO A MANO', '', '', SR]]
    };
    $('ocNota').textContent = (OC.omitidos ? `${OC.omitidos.toLocaleString('es-PE')} mensajes ya procesados antes se omitieron. ` : '') + (PZ.st.admin ? 'Cruce con el padrón real.' : 'Cruce con el padrón DEMO.');
  }
  $('ocKpis').innerHTML = OC.R.kpis.map(([a, b, c]) => `<div class="kpi ${c}"><b>${esc(b)}</b><span>${esc(a)}</span></div>`).join('');
  const bt = $('ocBtns'); bt.textContent = '';
  OC.R.excel.forEach(e => bt.append(btn(e[1], '', () => excelOficina(e))));
  $('ocRes').classList.remove('hidden');
  tabOficina(OC.R.tabs[0][0]);
}
function tabOficina(k) {
  OC.tab = k;
  const cont = $('ocTabs'); cont.textContent = '';
  OC.R.tabs.forEach(([key, nom, filas]) => { const b = el('button', null, `${nom} (${filas.length})`); b.type = 'button'; b.setAttribute('aria-pressed', String(key === k)); b.addEventListener('click', () => tabOficina(key)); cont.append(b); });
  const [, , filas] = OC.R.tabs.find(t => t[0] === k), ver = OC.R.ver[k];
  $('ocTbl').innerHTML = '<tr>' + ver.map(c => `<th>${esc(c)}</th>`).join('') + '</tr>' + (filas.length ? filas.map(f => '<tr>' + ver.map(c => `<td class="${c === 'ALERTAS' ? 'al' : /COD|LAT|LONG|DIST|FECHA|SAP|#|numero|Código|Identificador|Latitud|Longitud|CodVendedor/.test(c) ? 'num' : c === 'Observacion' ? 'obs' : ''}">${c === 'TEXTO' ? '<small>' + esc(f[c]).slice(0, 220) + '</small>' : esc(f[c])}</td>`).join('') + '</tr>').join('') : `<tr><td colspan="${ver.length}" class="empty">Sin registros</td></tr>`);
}
function filasCor(L) {
  return L.map((r, i) => ({ '#': i + 1, FECHA: fF(r.fecha), HORA: fH(r.fecha), 'ENVIADO POR': r.autor, TIPO: r.tipo, 'COD CLIENTE': r.m ? r.m.cod : r.codCli, 'DOC CLIENTE': r.m ? r.m.doc : r.doc,
    CLIENTE: r.m ? r.m.nombre : r.nombreChat, 'CLIENTE (CHAT)': r.nombreChat, 'MÉTODO DE CRUCE': r.cruce, 'VENDEDOR SAP': r.vend, 'VENDEDOR ACTUAL (MAESTRO)': r.m ? r.m.vend : '',
    'LAT ACTUAL': r.m ? r.m.lat : '', 'LONG ACTUAL': r.m ? r.m.lon : '', 'LAT NUEVA': r.lat ?? '', 'LONG NUEVA': r.lon ?? '', 'DISTANCIA (m)': r.dist ?? '', 'PRECISIÓN GPS': r.precision, ENLACE: r.link,
    'DIRECCIÓN ACTUAL': r.m ? r.m.dir : '', 'DIRECCIÓN NUEVA': r.dir, REFERENCIA: r.ref, 'TELÉFONO ACTUAL': r.m ? r.m.tel : '', 'TELÉFONO NUEVO': r.tel, OBS: r.obs, FORMATO: r.formato,
    'ATENDIDO (CHAT)': r.atendido, 'ATENDIDO POR': r.atendidoPor, REENVÍO: r.reenvio || '', ALERTAS: r.alertas.join(' · '), 'TEXTO ORIGINAL': r.texto, ARCHIVO: r.archivo }));
}
/* ---------- Formato del piloto (Carteras_consolidado) ---------- */
const COLS_PILOTO = [
  { h: 'Cartera', w: 18 }, { h: 'Identificador', w: 14, txt: true }, { h: 'TipoIdentificador', w: 14 }, { h: 'URL_Maps', w: 40 },
  { h: 'Latitud', w: 13, num: '0.0000000' }, { h: 'Longitud', w: 13, num: '0.0000000' }, { h: 'Vendedor', w: 26 }, { h: 'NombreCliente', w: 30 },
  { h: 'Observacion', w: 74, wrap: true }, { h: 'FechaSolicitud', w: 20 }, { h: 'TipoSolicitud', w: 14 }, { h: 'CodVendedor', w: 12, num: '0' }
];
const TIPO_PILOTO = { 'ACTUALIZACIÓN DE COORDENADAS': 'Coordenadas', 'ASIGNACIÓN A MI CARTERA': 'Asignación', 'ALTA': 'Alta', 'OTRO': 'Otro', 'CORRECCIÓN DE DATOS': 'Otro', 'POR CONFIRMAR': 'Por confirmar' };
const TXT_TIPO = { Coordenadas: 'Actualización de coordenadas', 'Asignación': 'Asignación', Alta: 'Alta nueva', Otro: 'Otra gestión', 'Por confirmar': 'Por confirmar: el mensaje no dice qué se pide' };
const idCliente = r => String((r.m && r.m.doc) || r.doc || r.codCli || '').trim();
const titulo = t => String(t || '').toLowerCase().replace(/(^|[\s.'-])\S/g, x => x.toUpperCase());
function filasPiloto(L) {
  return L.sort((a, b) => (a.cartera || '').localeCompare(b.cartera || '') || a.fecha - b.fecha).map(r => {
    const tipo = TIPO_PILOTO[r.tipo] || 'Otro', id = idCliente(r);
    const vend = PZ.st.admin ? PZ.vendedoresPadron().find(v => v.sap === String(+r.vend)) : Object.values(DEMO_DB.vendedores).find(v => v.sap === String(+r.vend));
    const ob = [TXT_TIPO[tipo]];
    if (r.dir) ob.push((r.cambioDir ? 'CAMBIO DE DIRECCIÓN: ' : 'Dirección: ') + r.dir.toUpperCase());
    if (r.ref) ob.push('Referencia: ' + r.ref);
    if (r.tel) ob.push('Teléfono nuevo: ' + r.tel);
    if (r.obs) ob.push(r.obs);
    if (r.lat == null) ob.push(r.corto ? 'NO RESUELTO: enlace corto, abrir en Google Maps y copiar la coordenada' : (tipo === 'Alta' ? 'INCOMPLETA: Validar alta, sin coordenadas' : tipo === 'Otro' ? '' : 'INCOMPLETA: sin coordenadas'));
    else if (r.corto) ob.push('Se usó la coordenada escrita; enlace adicional sin resolver por separado');
    if (!id) ob.push('INCOMPLETA: sin documento');
    else if (!/^\d{8}$|^\d{11}$/.test(id) && !(r.m && r.m.doc)) ob.push('Documento con formato irregular, verificar');
    if (r.reenviado) ob.push('Mensaje reenviado');
    (r.notas || []).forEach(n => ob.push(n));
    if (r.reenvio) ob.push('DUPLICADO en este chat: se repite más adelante (' + r.reenvio.replace('REEMPLAZADO POR', 'ver') + ')');
    (r.alertas || []).filter(x => /REENVÍO/.test(x)).forEach(x => ob.push('DUPLICADO: ' + x.replace('REENVÍO de', 'repite la solicitud')));
    if (r.previo) {
      const d = CORE.distM(r.previo.lat, r.previo.lon, r.lat, r.lon);
      ob.push(`DUPLICADO: mismo cliente pedido el ${r.previo.f}` + (d != null ? ` (a ${d} m de esa coordenada)` : ''));
    }
    (r.alertas || []).filter(x => /OTRO VENDEDOR|YA ES DE SU CARTERA|5 KM|NO ENCONTRADO|NOMBRE: VALIDAR|NO ESTÁ EN PADRÓN/.test(x)).forEach(x => ob.push(x.charAt(0) + x.slice(1).toLowerCase()));
    if (r.atendido && !r.rechazada) ob.push('Atendida según chat' + (r.atendidoPor ? ' por ' + r.atendidoPor : ''));
    return {
      Cartera: r.cartera, Identificador: id, TipoIdentificador: 'Documento', URL_Maps: r.link || '',
      Latitud: r.lat ?? '', Longitud: r.lon ?? '', Vendedor: [r.vend ? String(+r.vend) : '', vend ? titulo(vend.nombre) : ''].filter(Boolean).join(' '),
      NombreCliente: titulo(r.m ? r.m.nombre : r.nombreChat), Observacion: ob.filter(Boolean).join(' · '),
      FechaSolicitud: r.sello || (fF(r.fecha) + ' ' + fH(r.fecha)), TipoSolicitud: tipo, CodVendedor: r.vend ? +r.vend : ''
    };
  });
}
/* ---------- Excel con formato (ExcelJS; si no carga, SheetJS sin estilos) ---------- */
async function excelEstilado(archivo, hojas) {
  if (typeof ExcelJS === 'undefined') {
    const wb = XLSX.utils.book_new();
    hojas.forEach(h => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(h.filas.length ? h.filas : [{ AVISO: 'Sin registros' }], { header: h.cols.map(c => c.h) }), h.nombre));
    XLSX.writeFile(wb, archivo); return;
  }
  const wb = new ExcelJS.Workbook(); wb.creator = 'Gestión de Ventas · La Calera';
  hojas.forEach(h => {
    const ws = wb.addWorksheet(h.nombre, { views: [{ state: 'frozen', ySplit: 1 }] });
    ws.columns = h.cols.map(c => ({ header: c.h, key: c.h, width: c.w || 14 }));
    h.filas.forEach(f => ws.addRow(h.cols.map(c => { const v = f[c.h]; return c.txt ? (v == null ? '' : String(v)) : (v === '' ? null : v); })));
    const hr = ws.getRow(1); hr.height = 20;
    hr.eachCell(cell => { cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }; cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } }; cell.alignment = { vertical: 'middle' }; });
    ws.eachRow((row, n) => { if (n === 1) return; row.eachCell({ includeEmpty: true }, (cell, k) => { const c = h.cols[k - 1]; cell.font = { name: 'Arial', size: 10 }; if (c && c.num) cell.numFmt = c.num; if (c && c.txt) cell.numFmt = '@'; if (c && c.wrap) cell.alignment = { wrapText: true, vertical: 'top' }; }); });
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: h.cols.length } };
  });
  const buf = await wb.xlsx.writeBuffer();
  const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const a = document.createElement('a'); a.href = url; a.download = archivo; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const hoyArchivo = () => { const h = new Date(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; };
function filasBaja(L) {
  return L.map((r, i) => ({ '#': i + 1, FECHA: fF(r.fecha), HORA: fH(r.fecha), 'ENVIADO POR': r.autor, 'COD CLIENTE': r.m ? r.m.cod : r.codCli, CLIENTE: r.m ? r.m.nombre : r.nombreChat,
    DOCUMENTO: r.m ? r.m.doc : r.doc, DIRECCIÓN: r.m ? r.m.dir : '', 'VENDEDOR SAP': r.vend, MOTIVO: r.motivo, 'COD QUE SE QUEDA': r.codQueda, OBS: r.obs, FORMATO: r.formato,
    'ATENDIDO (CHAT)': r.atendido, REENVÍO: r.reenvio || '', ALERTAS: r.alertas.join(' · '), 'TEXTO ORIGINAL': r.texto, ARCHIVO: r.archivo }));
}
// Mano a Mano: lector de la página original (mismas reglas, alertas y Excel)
function procesarMamOriginal() {
  let msgs = [];
  OC.chats.forEach(c => msgs.push(...MAM.parseChat(c.texto, c.nombre)));
  const vacios = OC.chats.filter(c => !msgs.some(m => m.file === c.nombre)).map(c => c.nombre);
  $('ocAviso').textContent = vacios.length ? 'Llegó vacío (sin mensajes): ' + vacios.join(', ') + '.' : '';
  const clave = m => +m.ts + '|' + m.who + '|' + String(m.body).slice(0, 60);
  OC.claves = msgs.map(clave);
  if ($('ocSoloNuevos').checked) { const H = leerHist(), antes = msgs.length; msgs = msgs.filter(m => !H.msgs[clave(m)]); OC.omitidos = antes - msgs.length; } else OC.omitidos = 0;
  const desde = $('ocDesde').value ? new Date($('ocDesde').value + 'T00:00') : null, hasta = $('ocHasta').value ? new Date($('ocHasta').value + 'T23:59:59') : null;
  const M = PZ.st.admin ? PZ.MP() : MAM.buildMaestro([['COD_DESTINATARIO','NOMBRE','NUM. DOCUMENTO','X','Y','OFICINA','ZONA','RUTA','ESTADO','COD.VENDEDOR','DIRECCION','TELEFONO'], ...CARTERA_DEMO.map(c => [c.cod, c.nombre, c.doc, c.lon, c.lat, 'OFICINA LIMA NORTE', '', '', 'ACTIVO', c.vend, c.dir, c.tel])]);
  const D = PZ.st.admin ? PZ.DP() : MAM.buildDiario([['SAP','NOMBRES COMPLETOS','JEFE INMEDIATO','ZONA','RUTA','PUESTO'], ...Object.values(DEMO_DB.vendedores).map(v => [v.sap, v.nombre, v.supervisor, '', '', ''])]);
  const SR = MAM.procesar(msgs, M, D, { aprobadores: ['Ivan Bermejo', 'Mayorista Zoe', 'Allysson Risco'], desde, hasta, minimo: 50, horas: 24 });
  SR.rows.forEach(r => r.alertas = r.alertas.filter(a => a !== 'APROBACIÓN AMBIGUA'));
  return SR;
}
// (anterior) Mano a Mano: lee el formato del formulario
function kvMam(t) { const o = {}; t.split('\n').forEach(L => { const m = L.match(/^\s*\*?([A-ZÁÉÍÓÚÑ0-9 ()\/.]+?)\*?\s*:\s*(.*)$/i); if (m) o[CORE.norm(m[1])] = m[2].trim(); }); return o; }
function procesarMam(msgs) {
  const idx = new Map(CARTERA_DEMO.map(c => [c.cod, c])), visto = new Map(), out = [];
  let n = 0;
  msgs.filter(m => /^\*?CAMBIO MANO A MANO\*?/i.test((m.texto || '').trim())).forEach(m => {
    n++;
    const o = kvMam(m.texto), cod = (o['COD CLIENTE'] || '').replace(/\D/g, ''), c = idx.get(cod), sap = (o['VENDEDOR SAP'] || '').replace(/\D/g, '');
    const base = [];
    if (!c) base.push('CLIENTE NO ENCONTRADO');
    if (c && sap && c.vend && c.vend !== sap) base.push('SAP VENDEDOR ≠ MAESTRO');
    if (c && c.lat == null) base.push('SIN COORDENADAS');
    const clave = cod + '|' + (o['PRODUCTO 1'] || '') + '|' + (o['CANTIDAD 1'] || '');
    if (visto.has(clave)) base.push('REENVÍO de #' + visto.get(clave));
    else visto.set(clave, n);
    [1, 2].forEach(k => {
      const prodTxt = o['PRODUCTO ' + k]; if (!prodTxt) return;
      const p = PRODUCTOS.find(x => prodTxt.toUpperCase().includes(x.cod)), und = parseInt(String(o['CANTIDAD ' + k] || '').replace(/[^\d]/g, ''), 10) || 0;
      const al = base.slice();
      if (!p) al.push('PRODUCTO NO RECONOCIDO');
      if (!und) al.push('CANTIDAD NO LEÍDA'); else if (und < 50) al.push('<50 UND (¿REPOSICIÓN?)');
      const vend = Object.values(DEMO_DB.vendedores).find(v => v.sap === sap);
      out.push({
        principal: { FECHA: fF(m.fecha), 'Código cliente': cod, Cliente: c ? c.nombre : '', Vendedor: vend ? vend.nombre : '', 'numero de huevos rotos': und, KARDEX: '', Producto: p ? p.nom : prodTxt,
          LAT: c ? c.lat : '', LONG: c ? c.lon : '', SEDE: c ? c.sede : '', 'TELEFONO 1': c ? c.tel : '', 'TELEFONO 2': o['TELEFONO 2'] || '', 'DIRECCION 1': c ? c.dir : '', 'DIRECCION 2': o['DIRECCION 2'] || '',
          OBSERVACION: o['OBS'] || '', ALERTAS: al.join(' · ') },
        detalle: { '#': n, FECHA: fF(m.fecha), HORA: fH(m.fecha), 'ENVIADO POR': m.autor, 'COD CLIENTE': cod, PRODUCTO: prodTxt, CANTIDAD: o['CANTIDAD ' + k] || '', MOTIVO: o['MOTIVO'] || '',
          'FECHA LLEGÓ': o['FECHA QUE LLEGO'] || '', VOLUMEN: o['VOLUMEN DE COMPRA'] || '', SAP: sap, ALERTAS: al.join(' · '), ARCHIVO: m.archivo }
      });
    });
  });
  return out;
}
async function excelOficina([k, , pref, hoja, lista]) {
  if (k === 'mamOrig') { excelMamOriginal(lista); marcarProcesado([]); okMsg('ocNota', 'Descargado. Los mensajes de este chat quedaron marcados como procesados en este equipo.'); return; }
  if (k === 'piloto') {
    await excelEstilado(`Carteras_consolidado_${hoyArchivo()}.xlsx`, [{ nombre: 'Solicitudes', cols: COLS_PILOTO, filas: lista[0] }, { nombre: 'Altas (no pegar)', cols: COLS_PILOTO, filas: lista[1] }]);
    marcarProcesado(OC.R.sol.filter(s => s.tipo !== 'BAJA'));
    okMsg('ocNota', 'Descargado. Los mensajes de este chat quedaron marcados como procesados en este equipo.');
    return;
  }
  if (k === 'baja') {
    const f = filasBaja(lista), cols = Object.keys(f[0] || { '#': 1, FECHA: 1, 'COD CLIENTE': 1, CLIENTE: 1, MOTIVO: 1, ALERTAS: 1 }).map(h => ({ h, w: /TEXTO/.test(h) ? 60 : /CLIENTE$|ALERTAS|DIREC|ENVIADO/.test(h) ? 30 : 14, wrap: /TEXTO|ALERTAS/.test(h), txt: /COD|DOCUMENTO/.test(h) }));
    const hoy = new Date(), dd = String(hoy.getDate()).padStart(2, '0') + '.' + String(hoy.getMonth() + 1).padStart(2, '0') + '.' + String(hoy.getFullYear()).slice(2);
    await excelEstilado(pref + dd + '.xlsx', [{ nombre: 'BAJAS', cols, filas: f }]);
    return;
  }
  const wb = XLSX.utils.book_new(), hoy = new Date();
  const dd = String(hoy.getDate()).padStart(2, '0') + '.' + String(hoy.getMonth() + 1).padStart(2, '0') + '.' + String(hoy.getFullYear()).slice(2);
  const pon = (nom, filas) => { const ws = XLSX.utils.json_to_sheet(filas.length ? filas : [{ AVISO: 'Sin registros' }]); ws['!cols'] = Object.keys(filas[0] || { a: 1 }).map(c => ({ wch: /TEXTO/.test(c) ? 60 : /Cliente$|CLIENTE$|ALERTAS|DIREC|ENLACE|ENVIADO|Producto|PRODUCTO/.test(c) ? 30 : 14 })); XLSX.utils.book_append_sheet(wb, ws, nom); };
  let resumen;
  if (k === 'mam') {
    pon('CAMBIO MANO A MANO', lista.map(f => f.principal)); pon('DETALLE', lista.map(f => f.detalle));
    const r = {}; lista.forEach(f => { const a = f.detalle['ENVIADO POR']; r[a] = r[a] || { 'ENVIADO POR': a, FILAS: 0, HUEVOS: 0, 'CON ERROR': 0 }; r[a].FILAS++; r[a].HUEVOS += f.principal['numero de huevos rotos'] || 0; if (f.principal.ALERTAS) r[a]['CON ERROR']++; });
    resumen = Object.values(r);
  } else {
    pon(hoja, k === 'cor' ? filasCor(lista) : filasBaja(lista));
    const r = {}; lista.forEach(s => { r[s.autor] = r[s.autor] || { 'ENVIADO POR': s.autor, SOLICITUDES: 0, 'CON ALERTA': 0, 'ATENDIDAS (CHAT)': 0 }; r[s.autor].SOLICITUDES++; if (s.alertas.length) r[s.autor]['CON ALERTA']++; if (s.atendido) r[s.autor]['ATENDIDAS (CHAT)']++; });
    resumen = Object.values(r).sort((a, b) => b.SOLICITUDES - a.SOLICITUDES);
  }
  resumen.push({}, { 'ENVIADO POR': 'Generado: ' + hoy.toLocaleString('es-PE') + ' · ' + (S.adm ? S.adm.usuario : '') }, { 'ENVIADO POR': 'Desarrollado por: Carlos Burga Vasquez · Analista GPS – La Calera' });
  pon('RESUMEN', resumen);
  XLSX.writeFile(wb, pref + dd + '.xlsx');
}
function ejemploChat() {
  OC.chats = [{ nombre: 'chat_ejemplo.txt', texto: OC.modo === 'car' ? CHAT_EJ_CAR : CHAT_EJ_MAM }];
  $('ocInfo').textContent = 'chat_ejemplo.txt (mensajes de ejemplo)'; $('ocProc').disabled = false;
}
const CHAT_EJ_CAR = `[11/24/26, 8:10:02 AM] Vendedor Demo Horizontal (215): *CORRECCIÓN DE CLIENTE*
SOLICITUD: ACTUALIZACIÓN DE COORDENADAS
COD CLIENTE: 1018720
VENDEDOR (SAP): 215
COORDENADAS: -11.960412, -77.049133
UBICACIÓN: https://maps.google.com/?q=-11.960412,-77.049133
ORIGEN: GPS
PRECISIÓN GPS: 8 m
[11/24/26, 8:15:40 AM] Vendedor Demo Horizontal (215): *BAJA DE CLIENTE*
COD CLIENTE: 1018755
VENDEDOR (SAP): 215
MOTIVO: CIERRE DEFINITIVO
OBS: Local alquilado a otro rubro
[11/24/26, 9:02:11 AM] Delia Chavez Alvis AQP (434): Solicitud: Actualizacion de coordenadas:
Cliente: Rosa Elvira Torres 09876543
Venderdor: 215
Coordenadas :
https://maps.app.goo.gl/32mKt3Tw55aKhv277?g_st=ac
[11/24/26, 9:20:00 AM] @Mariacalerahuevos: *Solicitud: Actualización de coordenadas
*Cliente: 40798143
*Vendedor: 2595
[11/24/26, 9:20:10 AM] @Mariacalerahuevos: Ubicación: -11.9712871, -77.070912 - https://maps.google.com/?q=-11.9712871,-77.070912
[11/24/26, 9:31:00 AM] Juan Carlos Acosta: Pasar a mi cartera
Cliente Jorge Victor vilcas quispe
[11/24/26, 9:31:20 AM] Juan Carlos Acosta: Dni 25632137
[11/24/26, 9:31:40 AM] Juan Carlos Acosta: Código vendedor 10270
[11/24/26, 9:32:00 AM] Juan Carlos Acosta: Ubicación: -12.0501, -77.1199 - https://maps.google.com/?q=-12.0501,-77.1199
[11/24/26, 10:05:12 AM] 🔰 Mercedes Rios: procesado
[11/24/26, 10:40:00 AM] Vendedor Demo Mercados: *CORRECCIÓN DE CLIENTE*
SOLICITUD: ASIGNACIÓN A MI CARTERA
DOC CLIENTE: 70112233
NOMBRE CLIENTE: RONALD GABRIEL AYALA PUMA
VENDEDOR (SAP): 2595
COORDENADAS: -12.025312, -77.080241
UBICACIÓN: https://maps.google.com/?q=-12.025312,-77.080241
ORIGEN: GPS
[11/24/26, 11:00:00 AM] MERC Jimmy Cordova Moreno: SOLICITUD DE ALTA
DNI: 73444299
Edinson Ejemplo
VEND: JIMMY CORDOVA
Cod. 15964
[11/24/26, 11:30:00 AM] Saby: Xfavor dar de baja cliente 2020288 emilia salazar
Motivo: doble codigo
Vendedor 2595
[11/24/26, 4:31:06 PM] 🔰 Ariana Cañote: SOLICITUDES PROCESADAS
[11/25/26, 8:40:00 AM] Vendedor Demo Mercados: *CORRECCIÓN DE CLIENTE*
SOLICITUD: CORRECCIÓN DE DATOS
COD CLIENTE: 2020333
VENDEDOR (SAP): 2595
TELÉFONO NUEVO: 912345678
REFERENCIA: FRENTE AL PARQUE ZONAL`;
const CHAT_EJ_MAM = `[11/24/26, 9:10:00 AM] Vendedor Demo Horizontal (215): *CAMBIO MANO A MANO*
COD CLIENTE: 1018582
PRODUCTO 1: PRTER-00034 HUEVO CAJA X180 (11.8 KG)
CANTIDAD 1: 180 UNIDADES
MOTIVO: HUEVO ROTO
FECHA QUE LLEGÓ: 23/11/2026
VOLUMEN DE COMPRA: 3 JABAS
VENDEDOR (SAP): 215
TELEFONO 2: 987654321
[11/24/26, 9:11:00 AM] Vendedor Demo Horizontal (215): <imagen omitida>
[11/24/26, 10:02:00 AM] Vendedor Demo Mercados (2595): *CAMBIO MANO A MANO*
COD CLIENTE: 2020140
PRODUCTO 1: PRTER-00035 HUEVO BLANCO CALERA PX15
CANTIDAD 1: 30 UNIDADES
PRODUCTO 2: PRTER-00034 HUEVO CAJA X180 (11.8 KG)
CANTIDAD 2: 90 UNIDADES
MOTIVO: HUEVO SUCIO
FECHA QUE LLEGÓ: 24/11/2026
VOLUMEN DE COMPRA: 10 PAQUETES Y 2 JABAS
VENDEDOR (SAP): 2595
DIRECCION 2: MERCADO CHASKI INT 60
[11/24/26, 3:40:00 PM] Vendedor Demo Horizontal (215): *CAMBIO MANO A MANO*
COD CLIENTE: 1018582
PRODUCTO 1: PRTER-00034 HUEVO CAJA X180 (11.8 KG)
CANTIDAD 1: 180 UNIDADES
MOTIVO: HUEVO ROTO
FECHA QUE LLEGÓ: 23/11/2026
VOLUMEN DE COMPRA: 3 JABAS
VENDEDOR (SAP): 215
[11/25/26, 8:30:00 AM] Vendedor Demo Horizontal (215): *CAMBIO MANO A MANO*
COD CLIENTE: 9999999
PRODUCTO 1: PRTER-00048 HUEVO PARDO PET CALERA PX30
CANTIDAD 1: 360 UNIDADES
MOTIVO: CÁSCARA DÉBIL
FECHA QUE LLEGÓ: 24/11/2026
VOLUMEN DE COMPRA: 20 PAQUETES
VENDEDOR (SAP): 215`;

/* ==========================================================
 *  CONTROL DE MAESTROS
 * ========================================================== */
const MAESTROS = [
  { k: 'vend', nom: 'Padrón de vendedores', fuente: 'BUSCADOR_RH.xlsx · hoja DIARIO', usa: 'Ingreso del vendedor y su supervisor/canal en los tres procesos', hoja: /DIARIO/i, n: () => Object.keys(DEMO_DB.vendedores).length,
    cols: { dni: ['DNI','NRO DNI','NUM DOCUMENTO','DOCUMENTO'], sap: ['SAP','COD SAP','CODIGO SAP','COD TRABAJADOR'], nombre: ['NOMBRES COMPLETOS','NOMBRE','NOMBRES'], jefe: ['JEFE INMEDIATO','SUPERVISOR','JEFE'], canal: ['CANAL'], ruta: ['RUTA'], puesto: ['PUESTO'] }, req: ['dni','sap'] },
  { k: 'cli', nom: 'Clientes', fuente: 'Maestro de clientes (Lima y provincias) / PERIODO POLIGONOS', usa: 'Cartera del vendedor (Cartera y Mano a Mano) y búsqueda por RUC/DNI en Pagos. Se excluyen BAJA, INACTIVO, ANULADO, CERRADO y ELIMINADO', hoja: /MAE|MAESTRO|DIA VISITA/i, n: () => CARTERA_DEMO.length,
    cols: { cod: ['COD DESTINATARIO','COD CLIENTE','CODIGO CLIENTE','CODIGO','COD'], nombre: ['NOMBRE','NOMBRE CLIENTE','RAZON SOCIAL','CLIENTE','DESTINATARIO','DS DESTINATARO'], doc: ['NUM DOCUMENTO','NRO DOCUMENTO','NRODOCUMENTO','DOCUMENTO','RUC','DNI RUC'], lat: ['Y','LATITUD','LAT'], lon: ['X','LONGITUD','LONG'], vend: ['COD VENDEDOR','SAP VENDEDOR','SAP'], oficina: ['OFICINA','SEDE','SUCURSAL'], dir: ['DIRECCION','DOMICILIO'], tel: ['TELEFONO','CELULAR','TELF'], estado: ['ESTADO','STATUS','SITUACION'] }, req: ['cod','nombre'] },
  { k: 'sup', nom: 'Supervisores y claves', fuente: 'CLAVES_JEFATURAS.xlsx · ACCESO TOTAL', usa: 'Ingreso del supervisor en Pagos', hoja: /ACCESO/i, n: () => Object.keys(DEMO_DB.supervisores).length,
    cols: { nombre: ['NOMBRE','NOMBRES'], zona: ['ZONA'], correo: ['CORREO','EMAIL','E MAIL'], clave: ['CLAVE','CONTRASENA'] }, req: ['nombre'], ocultar: ['clave'] },
  { k: 'cond', nom: 'Conductores y placas', fuente: 'MAESTRO DE PROGRAMACIÓN DE REPARTO · PROPIOS', usa: 'Conductor y placa en Pagos', hoja: /PROPIOS/i, n: () => DEMO_DB.conductores.length,
    cols: { cond: ['CONDUCTOR','CHOFER','NOMBRE CONDUCTOR'], placa: ['PLACA'] }, req: ['cond'] },
  { k: 'can', nom: 'Destinatarios por canal', fuente: 'Hoja CANALES', usa: 'Correo del supervisor: Horizontal y Mercados', hoja: /CANAL/i, n: () => Object.keys(DEMO_DB.destinos).length,
    cols: { canal: ['CANAL'], para: ['CORREO DESTINO','PARA','CORREO'], cc: ['COPIA','CC'] }, req: ['canal'] },
  { k: 'prod', nom: 'Productos Mano a Mano', fuente: 'Lista de productos', usa: 'Producto y unidades en Mano a Mano', hoja: /PROD/i, n: () => PRODUCTOS.length,
    cols: { cod: ['CODIGO','COD','KARDEX'], nom: ['PRODUCTO','DESCRIPCION','NOMBRE'], und: ['UNIDADES','UND'] }, req: ['cod','nom'] }
];
function abrirMaestros() {
  if (S.adm && S.adm.rol !== 'APROBACION') { show('ofi'); return; }
  const cont = $('maeLista'); cont.textContent = ''; $('maePrev').classList.add('hidden');
  cont.append(tarjetaPadron());
  MAESTROS.filter(m => !['vend', 'cli'].includes(m.k)).forEach(m => {
    const d = el('div', 'mae');
    d.innerHTML = `<div><b>${esc(m.nom)}</b><br><span class="hint">${esc(m.fuente)}</span></div><span class="est pill pok">${m.n()} registros · 26/11/2026</span><div class="usa">Lo usa: ${esc(m.usa)}</div>`;
    const inp = el('input'); inp.type = 'file'; inp.accept = '.xlsx,.xls,.csv'; inp.style.gridColumn = '1/-1';
    inp.addEventListener('change', async () => { const f = inp.files[0]; if (f) previsualizar(m, f); });
    d.append(inp); cont.append(d);
  });
  show('maestros');
}
/* Padrón real (vendedores + clientes): el mismo de Mano a Mano, se cifra en esta PC y se guarda en línea */
function tarjetaPadron() {
  const P = PZ.st.P, d = el('div', 'mae');
  d.style.borderColor = 'var(--acc)';
  d.innerHTML = `<div><b>Padrón de vendedores y clientes</b><br><span class="hint">Maestros de clientes (uno o varios) + BUSCADOR_RH · hoja DIARIO</span></div>
    <span class="est pill ${P ? 'pok' : 'perr'}">${P ? (P.ncl || 0).toLocaleString('es-PE') + ' clientes · ' + (P.nv || 0) + ' vendedores · ' + P.gen : 'sin conexión'}</span>
    <div class="usa">Lo usan Cartera y Mano a Mano (ingreso con DNI y cartera de cada vendedor) y los Excel de oficina. Es el mismo padrón en línea de Cambio Mano a Mano: al guardar aquí, se actualiza en ambos.</div>`;
  const f = el('div', 'stack'); f.style.gridColumn = '1/-1';
  f.innerHTML = `<label>Maestros de clientes (Lima, provincias…)<input type="file" id="ppMae" accept=".xlsx,.xls,.csv" multiple></label><p class="hint" id="ppMaeSt"></p>
    <label>BUSCADOR_RH<input type="file" id="ppRh" accept=".xlsx,.xls"></label><p class="hint" id="ppRhSt"></p>
    <div class="grid2"><label>Contraseña maestra actual<input type="password" id="ppPw" autocomplete="off"></label><label>Nueva contraseña (opcional)<input type="password" id="ppPw2" autocomplete="off"></label></div>
    <button id="ppGo" disabled>Actualizar padrón</button><p class="okline" id="ppOk"></p><p class="err" id="ppErr"></p>`;
  d.append(f);
  const PD = { mae: null, rh: null }, listo = () => { f.querySelector('#ppGo').disabled = !(PD.mae && PD.rh); };
  f.querySelector('#ppMae').addEventListener('change', async e => { const st = f.querySelector('#ppMaeSt'); st.textContent = 'Leyendo (puede tardar unos segundos)…'; const r = await PZ.leerMaestros(e.target.files); PD.mae = r.mae; st.textContent = r.txt; st.className = r.ok ? 'pill pok' : 'pill pwarn'; listo(); });
  f.querySelector('#ppRh').addEventListener('change', async e => { const st = f.querySelector('#ppRhSt'); st.textContent = 'Leyendo…'; try { const r = await PZ.leerRH(e.target.files[0]); PD.rh = r.rh; st.textContent = r.txt; st.className = 'pill pok'; } catch (er) { PD.rh = null; st.textContent = 'Error: ' + er.message; st.className = 'pill perr'; } listo(); });
  f.querySelector('#ppGo').addEventListener('click', async () => {
    const ok = f.querySelector('#ppOk'), er = f.querySelector('#ppErr'), b = f.querySelector('#ppGo'); ok.textContent = ''; er.textContent = '';
    const pw = f.querySelector('#ppPw').value; if (!pw) { er.textContent = 'Escribe la contraseña maestra actual.'; return; }
    b.disabled = true;
    try { const r = await PZ.generarYGuardar(PD, pw, f.querySelector('#ppPw2').value.trim(), t => ok.textContent = t); ok.textContent = 'Guardado en línea: ' + r + '. Los vendedores ya ven el padrón nuevo.'; }
    catch (x) { ok.textContent = ''; er.textContent = 'No se guardó: ' + x.message; }
    b.disabled = false; f.querySelector('#ppPw').value = ''; f.querySelector('#ppPw2').value = '';
  });
  return d;
}
async function previsualizar(m, f) {
  const N = s => CORE.norm(String(s || ''));
  const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true });
  let best = null;
  const hojas = wb.SheetNames.slice().sort((a, b) => (m.hoja.test(b) ? 1 : 0) - (m.hoja.test(a) ? 1 : 0));
  for (const sn of hojas) {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' });
    for (let h = 0; h < Math.min(20, rows.length); h++) {
      const hdr = rows[h].map(N), col = {};
      for (const k in m.cols) { let i = -1; for (const c of m.cols[k]) { i = hdr.indexOf(c); if (i >= 0) break; } if (i < 0) i = hdr.findIndex(x => m.cols[k].some(c => x.startsWith(c + ' '))); col[k] = i; }
      if (m.req.every(k => col[k] >= 0)) { best = { sn, h, col, rows }; break; }
    }
    if (best) break;
  }
  $('maePrev').classList.remove('hidden'); $('mpOk').textContent = ''; $('mpTit').textContent = m.nom + ' · ' + f.name;
  if (!best) { $('mpInfo').innerHTML = `<span class="pill perr">✖ No se encontró una hoja con las columnas: ${esc(m.req.join(', '))}.</span>`; $('mpTbl').innerHTML = ''; $('mpGuardar').disabled = true; return; }
  const { sn, h, col, rows } = best, ks = Object.keys(m.cols).filter(k => col[k] >= 0);
  let datos = rows.slice(h + 1).filter(r => m.req.every(k => String(r[col[k]]).trim()));
  let excl = 0;
  if (m.k === 'cli' && col.estado >= 0) { const antes = datos.length; datos = datos.filter(r => !/BAJA|INACTIVO|ANULADO|CERRADO|ELIMINADO/i.test(r[col.estado])); excl = antes - datos.length; }
  if (m.k === 'vend' && col.puesto >= 0) { const antes = datos.length; datos = datos.filter(r => /VENDEDOR|MERCADER|ASESOR/i.test(r[col.puesto]) || !r[col.puesto]); excl = antes - datos.length; }
  const falt = Object.keys(m.cols).filter(k => col[k] < 0);
  $('mpInfo').innerHTML = `<span class="pill pok">✔ Hoja "${esc(sn)}" · ${datos.length.toLocaleString('es-PE')} registros${excl ? ' · ' + excl.toLocaleString('es-PE') + ' excluidos' : ''}</span>` + (falt.length ? ` <span class="pill pwarn">Sin columna: ${esc(falt.join(', '))}</span>` : '');
  const ver = v => (k, x) => (m.ocultar || []).includes(k) ? '••••' : x;
  $('mpTbl').innerHTML = '<tr>' + ks.map(k => `<th>${esc(k.toUpperCase())}</th>`).join('') + '</tr>' + datos.slice(0, 8).map(r => '<tr>' + ks.map(k => `<td>${esc(ver()(k, r[col[k]] instanceof Date ? r[col[k]].toLocaleDateString('es-PE') : r[col[k]]))}</td>`).join('') + '</tr>').join('');
  $('mpGuardar').disabled = false;
  $('mpGuardar').onclick = () => okMsg('mpOk', `DEMO: no se guarda. En la versión real, "${m.nom}" se cifra para la página del vendedor y se escribe en el Sheet del servicio; los tres procesos lo usan de inmediato.`);
}

/* ---------- Inicio ---------- */
pintarTema();
show('home');
