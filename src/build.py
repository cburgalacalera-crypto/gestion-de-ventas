import re
src=open('ampliacion_v2.html',encoding='utf8').read()
core='<script id="core">\n'+open('core.js',encoding='utf8').read()+'</script>\n<script>\n'+open('padron.js',encoding='utf8').read()+'</script>'
logo=open('logo.txt').read().strip()
if not logo.startswith('data:'): logo='data:image/png;base64,'+logo
def one(s,a,b):
    assert s.count(a)==1,(a[:80],s.count(a)); return s.replace(a,b)
# --- HTML de Ampliación ---
i=src.index('    <!-- Menú del vendedor -->'); j=src.index('  </main>')
amp=src[i:j]
amp=amp.replace('data-go="login"','data-go="home"')
amp=one(amp,'<button class="link" id="btnSalir">Salir</button>','<button class="ghost" data-go="vmenu">Volver al menú</button>')
amp=one(amp,'<h2>Administración</h2>\n      <p>Revisa las solicitudes y los vouchers, y valida los pagos.</p>','<h2>Ingreso de oficina</h2>\n      <p>Excel desde WhatsApp, validación de pagos y control de maestros.</p>')
amp=one(amp,'<button class="ghost" id="admSalir">Salir</button>','<button class="ghost" id="admSalir">Volver</button>')
amp=one(amp,'<button class="ghost" id="supSalir">Salir</button>','<button class="ghost" id="supSalir">Salir</button>')
amp=re.sub(r'<section class="view" data-view="(\w+)" hidden>',r'<section class="view card" data-view="\1" hidden>',amp)
amp=one(amp,'<span class="badge">Te damos la bienvenida</span>','<span class="badge">Gestión de Pagos · Ampliación de pago</span>')
viewer=src[src.index('<!-- Visor de voucher -->'):src.index('<script>')]
prog='''<div id="progressWrap" hidden><div class="step-meta"><span id="stepLabel"></span><span id="stepName"></span></div><div class="progress" id="progressBar"><div id="bar"></div></div></div>\n'''
body=open('cuerpo.html',encoding='utf8').read().replace('__LOGO__',logo).replace('__AMPLIACION__',prog+amp)
body=body.replace('</main>\n<footer>','</main>\n'+viewer+'<footer>')
# --- JS de Ampliación ---
js=src[src.index('<script>')+8:src.rindex('</script>')]
js=re.sub(r'function show\(view\) \{.*?\n\}\n','',js,count=1,flags=re.S)
js=re.sub(r'\$\("dni"\)\.addEventListener\("input".*?\n','',js,count=1)
js=re.sub(r'\$\("btnLogin"\)\.addEventListener\("click", async \(\) => \{.*?\n\}\);\n','',js,count=1,flags=re.S)
js=re.sub(r'\$\("btnSalir"\)\.addEventListener\("click", \(\) => \{.*?\n\}\);\n','',js,count=1,flags=re.S)
js=one(js,'show("adm"); loadAdm();','entrarOficina();')
js=one(js,'const k = Object.keys(S.destinos).find(x => x.toLowerCase() === String(canal).toLowerCase());','const k = Object.keys(S.destinos).find(x => x.toLowerCase() === String(canal).toLowerCase()) || Object.keys(S.destinos).find(x => x.toLowerCase() === String(canal).split("|")[0].toLowerCase());')
js=one(js,'const d = destinosDe(s.canal);','const d = destinosDe(s.canal + (s.oficina ? "|" + s.oficina : ""));')
js=one(js,'const karen = { dni: "11111111", vendedor: "Vendedor Demo Horizontal", supervisor: "Karen Teves", canal: "Horizontal" };','const karen = { dni: "11111111", vendedor: "Vendedor Demo Horizontal", supervisor: "Karen Teves", canal: "Horizontal", oficina: "OFICINA LIMA" };')
js=one(js,'const ivan = { dni: "22222222", vendedor: "Vendedor Demo Mercados", supervisor: "Ivan Gamarra", canal: "Mercados" };','const ivan = { dni: "22222222", vendedor: "Vendedor Demo Mercados", supervisor: "Ivan Gamarra", canal: "Mercados", oficina: "OFICINA LIMA" };')
js=one(js,'supervisor: v.supervisor, canal: v.canal, doc: d.doc,','supervisor: v.supervisor, canal: v.canal, oficina: v.oficina, doc: d.doc,')
js=one(js,'$("admSalir").addEventListener("click", () => { S.adm = null; S.admList = []; S.deepId = ""; show("login"); });','$("admSalir").addEventListener("click", () => show("ofi"));')
js=one(js,'$("supSalir").addEventListener("click", () => { S.sup = null; S.supList = []; S.deepId = ""; show("login"); });','$("supSalir").addEventListener("click", () => salirTodo());')
js=one(js,'return { vendedor: { dni: v.dni, nombre: v.nombre, supervisor: v.supervisor, canal: v.canal }, conductores: db.conductores };',
 'return { vendedor: { dni: v.dni, nombre: v.nombre, supervisor: v.supervisor, canal: v.canal, oficina: v.oficina, sap: v.sap }, conductores: db.conductores, cartera: CARTERA_DEMO.filter(c => c.vend === v.sap) };')
js=re.sub(r'/\* ---------- Inicio: si el enlace.*$','''/* ---------- Inicio (enlace del correo ?id=AMP-...) ---------- */
function entrarOficina() {
  const aprueba = S.adm.rol === "APROBACION";
  $("oRol").textContent = aprueba ? "Oficina · aprobación" : "Oficina · solo lectura";
  $("oName").textContent = S.adm.nombre || S.adm.usuario;
  $("oInfo").textContent = (S.adm.area ? S.adm.area + " · " : "") + (aprueba ? "Puedes validar pagos y actualizar maestros." : "Puedes ver solicitudes, vouchers y generar los Excel.");
  $("tileMae").hidden = !aprueba;
  if (S.deepId) { show("adm"); loadAdm(); } else show("ofi");
}
''',js,flags=re.S)
deep='''(function () {
  const id = (new URLSearchParams(location.search).get("id") || "").trim().toUpperCase();
  if (/^AMP-\\d{8}-\\d{4}$/.test(id)) { S.deepId = id; document.querySelectorAll(".deepNote").forEach(p => { p.textContent = `Te enviaron la solicitud ${id}. Ingresa para verla.`; p.hidden = false; }); show("admLogin"); }
})();'''
app=open('app.js',encoding='utf8').read()
css=open('estilo.css',encoding='utf8').read()
html=f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gestión de Ventas · La Calera (DEMO)</title>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700&family=JetBrains+Mono:wght@400;600&family=Libre+Baskerville:wght@400;700&display=swap" rel="stylesheet">
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js"></script>
<style>
{css}</style>
</head>
<body>
{body}
{core}
<script>
/* ===== Gestión de Pagos (Ampliación de pago v2) ===== */
{js}
</script>
<script>
{app}
{deep}
</script>
</body>
</html>
'''
open('../index.html','w',encoding='utf8').write(html)
print(len(html))
