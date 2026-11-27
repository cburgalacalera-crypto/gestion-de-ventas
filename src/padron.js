/* ==========================================================
 *  PADRÓN EN LÍNEA (el mismo de Cambio Mano a Mano) + lector de Mano a Mano
 *  - El padrón vive cifrado en el Apps Script "Mano a Mano Padrón" (cuenta cburga.lacalera).
 *  - Cada vendedor abre solo su paquete con su DNI; la oficina abre el padrón completo con la contraseña maestra.
 *  - Aquí nunca hay nombres, DNI ni teléfonos legibles.
 * ========================================================== */
/* =================== NÚCLEO (sin dependencias de la página) =================== */
const MAM = (() => {
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z0-9 ]/g,' ').replace(/\s+/g,' ').trim();

/* ---- mensajes ---- */
const HDR = /^\[?(\d{1,2})\/(\d{1,2})\/(\d{2,4}),? (\d{1,2}):(\d{2})(?::\d{2})?\s?(?:([apAP])\.?\s?[mM]\.?)?\]?\s?(?:- )?([^:\n]{1,60}?): /gm;
function parseChat(text, fileName){
  text = text.replace(/[  ]/g,' ').replace(/[‎‏⁦-⁩]/g,'');
  const ms=[...text.matchAll(HDR)], out=[];
  // Exportes de iPhone/inglés vienen como mes/día (ej. 11/24/26): se detecta y se invierte
  const md = ms.some(m=>+m[2]>12) && !ms.some(m=>+m[1]>12);
  ms.forEach((m,i)=>{
    let [,d,mo,y,h,mi,ap,who]=m; if(md){const t=d;d=mo;mo=t;} y=+y; if(y<100) y+=2000; h=+h;
    if(ap) h = h%12 + (ap.toLowerCase()==='p'?12:0);
    const end = i+1<ms.length? ms[i+1].index : text.length;
    out.push({ts:new Date(y,+mo-1,+d,h,+mi), who:who.trim(), body:text.slice(m.index+m[0].length,end).trim(), file:fileName});
  });
  return out;
}

/* ---- campos ---- */
const KEYS=[
 ['volumen','(volumen( de( la)?)? compr\\S*|cantidad de compra|cantidad comprada)'],
 ['vence','(fecha de vencimiento\\S*( del producto)?)'],
 ['cod','(cod(igo)?\\.? ?(de )?cliente|cod\\.? ?cli)'],
 ['cliente','(no[nm]bre( o)?( raz[oó]n)?( soci\\S*)?( (i?del) cliente)?|raz[oó]n social|clien?t?e)'],
 ['doc','(dni o ruc|dni\\/ruc|d\\.?n\\.?i\\.?|ruc)'],
 ['dir2','(direcci[oó]n ?(2|nueva|actual)|nueva direcci[oó]n)'],
 ['tel2','((tel[eé]fono|celular) ?(2|nuevo|actual)|nuevo (tel[eé]fono|celular))'],
 ['direccion','(direcci[oó]n( exacta)?|detecci[oó]n)'],
 ['distrito','(distrito)'],
 ['telefono','(tel[eé]fono( de contacto)?|celular|contacto|fono|n[°º]? ?de ?tl?f\\S*)'],
 ['producto','(producto( de)?( reclam\\S*)?( \\d)?)'],
 ['cantidad','(cantidad( afectada)?( \\d)?|caridad)'],
 ['motivo','(estado (o motivo )?del (reclamos?|producto)|estado o motivo\\S*|motivo|estado)'],
 ['fecha','(fecha que (le )?lleg[oó]( el pedido)?|fecha recibida|fecha de (entrega|llegada)\\S*( del producto)?|fecha del? (reclamo|pedido)|fe?r?cha( [uú]ltimo pedido)?)'],
 ['vendedor','(vendedor(a)?( responsable)?)'],
 ['sede','(sede)'],
 ['obs','(obs(ervaci[oó]n)?)'],
];
const KEYRE = KEYS.map(([k,p])=>[k,new RegExp('^[\\s\\-\\*•·\\.]*'+p+'(?![a-záéíóúñ])\\s*[:\\.\\-]*\\s*','i')]);
function parseFields(body){
  const f={}; let cur=null;
  for(const raw of body.split('\n')){
    const line=raw.trim(); if(!line) continue;
    let hit=null;
    for(const [k,rx] of KEYRE){ const m=line.match(rx); if(m){ hit=[k,line.slice(m[0].length).replace(/^[\s.:\-]+|[\s.:\-]+$/g,'')]; break; } }
    if(hit){ cur=hit[0]; (f[cur]=f[cur]||[]);
      if(cur==='cliente') hit[1]=hit[1].replace(/^(o\s+)?raz[oó]n soci\S*( del cliente)?\s*[:.]?\s*/i,'');
      if(hit[1].replace(/[\s*:]/g,'')) f[cur].push(hit[1]); }
    else if(cur && (f[cur]||[]).length<3 && line.replace(/[\s*\-:]/g,'')){
      f[cur].push(line.replace(/^[\s\-*•]+|[\s\-*•]+$/g,''));
      if(!['producto','cantidad','motivo'].includes(cur)) cur=null;
    }
  }
  return f;
}
function esSolicitud(m){
  const b=m.body; if(b.startsWith('<')||b.split('\n').length<4) return null;
  const f=parseFields(b);
  if(!(f.cliente||f.cod)) return null;
  const n=['doc','producto','cantidad','vendedor','motivo'].filter(k=>f[k]).length;
  return n>=2? f : null;
}

/* ---- catálogo ---- */
const CAT=[
 ['SDVEN-00001','HUEVO DE CODORNIZ CALERA PX18',/codorni|blister/i,18],
 ['PRTER-00222','HUEVO DE CORRAL GALLINAS LIBRES PX12',/gallina/i,12],
 ['PRTER-00040','HUEVO PARDO DOÑA JACINTA PX12',/jaci?n?ta/i,12],
 ['PRTER-00072','HUEVO PARDO SUPER JUMBO CALERA PX10',/super ?jumbo|px ?10\b|x ?10\b/i,10],
 ['PRTER-00393','HUEVO JUMBO CALERA CX180',/jumbo/i,180],
 ['PRTER-00030','HUEVO PARDO CALERA PX8',/octena|px ?8\b|x ?8\b/i,8],
 ['PRTER-00048','HUEVO PARDO PET CALERA PX30',/treintena|x ?30|pet.*30|30 ?u/i,30],
 ['PRTER-00035','HUEVO BLANCO CALERA PX15',/(quincena|x ?15|px ?15).*blanc|blanc.*(quincena|x ?15|px ?15)/i,15],
 ['PRTER-00566','HUEVO ROJO PET CALERA X15',/quincena|x ?15|px ?15/i,15],
 ['PRTER-00043','HUEVO BLANCO SELLADO (KG)',/sellado|blanco/i,180],
 ['PRTER-00570','HUEVO ROJO MEDIANO CALERA CX180',/mediano/i,180],
 ['PRTER-00227','HUEVO PAQUETE X180 (11.8 KG)',/paquete|pqte|pqt|mayorista|empaquetad/i,180],
 ['PRTER-00034','HUEVO CAJA X180 (11.8 KG)',/caja|cja|granel|x ?180|11[.,]8|rosado|rojo/i,180],
];
const KARDEX_DIRECTO=/\b(PRTER|SDVEN)-?\s?(\d{5})\b/i;
function kardex(t){
  t=String(t||'');
  const d=t.match(KARDEX_DIRECTO);
  if(d){ const k=(d[1]+'-'+d[2]).toUpperCase(); const c=CAT.find(x=>x[0]===k); return {k, n:c?c[1]:'', mult:c?c[3]:null}; }
  for(const [k,n,rx,mult] of CAT) if(rx.test(t)) return {k,n,mult};
  return {k:'',n:'',mult:null};
}
const GRANDES=new Set(['PRTER-00034','PRTER-00227','PRTER-00570','PRTER-00393','PRTER-00043']);
function unidades(cant,kd){
  const tx=String(cant||'').toLowerCase().replace(/\bo(\d)/g,'0$1');
  if(/media jaba/.test(tx)) return 90;
  const m=tx.match(/\d+([.,]\d+)?/); if(!m) return null;
  let n=parseFloat(m[0].replace(/,(\d{3})$/,'$1').replace(',','.'));
  if(/unid|unds|\bund|\bu\b|huevo/.test(tx) && !/paquete|pqte|quincena|treintena|jaba|caja/.test(tx)) return n;
  if(/jaba|caja/.test(tx)) return n*180;
  if(kd.mult && !GRANDES.has(kd.k)) return n*kd.mult;
  return n;
}
function productos(f){
  const pr=(f.producto||[]).filter(Boolean), ca=(f.cantidad||[]).filter(Boolean);
  if(!pr.length) pr.push('');
  const out=[];
  pr.slice(0,4).forEach((p,i)=>{
    if(i>0 && !kardex(p).k) return;
    out.push([p, ca[i] ?? ca[0] ?? p]);
  });
  return out;
}

/* ---- maestro ---- */
/* ---- lector flexible: reconoce las columnas por varios nombres posibles ---- */
const ALIAS={
  cod:['COD_DESTINATARIO','COD DESTINATARIO','CODIGO DESTINATARIO','COD CLIENTE','CODIGO CLIENTE','COD_CLIENTE','CODIGO DE CLIENTE','CLIENTE COD','CODIGO','COD'],
  nom:['NOMBRE','NOMBRE CLIENTE','NOMBRE DEL CLIENTE','RAZON SOCIAL','NOMBRE O RAZON SOCIAL','CLIENTE','DESTINATARIO'],
  doc:['NUM. DOCUMENTO','NUM DOCUMENTO','NRO DOCUMENTO','N DOCUMENTO','NUMERO DOCUMENTO','DOCUMENTO','RUC','DNI/RUC','RUC/DNI','DNI RUC','NUM DOC','NRO DOC'],
  x:['X','LONGITUD','LONG','LON','LNG'],
  y:['Y','LATITUD','LAT'],
  ofi:['OFICINA','SEDE','SUCURSAL','OFICINA_VENTAS','OFICINA VENTAS','OFICINA DE VENTAS','OFICINA*','SEDE*','SUCURSAL*'],
  zona:['ZONA','ZONA_2','ZONA 2','ZONA VENTA','ZONA DE VENTA','ZONA*'],
  ruta:['RUTA','COD RUTA','CODIGO RUTA','RUTA VENTA'],
  est:['ESTADO','ESTADO CLIENTE','STATUS','SITUACION'],
  vend:['COD.VENDEDOR','COD VENDEDOR','CODIGO VENDEDOR','COD_VENDEDOR','SAP VENDEDOR','VENDEDOR SAP','SAP'],
  dir:['DIRECCION','DIRECCION FISCAL','DOMICILIO','DIRECCION*'],
  tel:['TELEFONO','TELEFONO 1','TELEFONO CONTACTO','NRO TELEFONO','CELULAR','TELF','CEL','MOVIL','TELEFONO*','CELULAR*']
};
const ALIAS_RH={
  sap:['SAP','COD SAP','CODIGO SAP','COD TRAB','COD TRABAJADOR','CODIGO TRABAJADOR'],
  dni:['DNI','NRO DNI','N DNI','NUM DOCUMENTO','NRO DOCUMENTO','N DOCUMENTO','DOCUMENTO','NRO DOC','NUM DOC'],
  ruta:['RUTA'],
  nomc:['NOMBRES COMPLETOS','NOMBRE COMPLETO','APELLIDOS Y NOMBRES','NOMBRES Y APELLIDOS'],
  ape:['APELLIDOS'], nom:['NOMBRES'],
  jefe:['JEFE INMEDIATO','SUPERVISOR','JEFE'], zona:['ZONA'], puesto:['PUESTO','CARGO']
};
// busca la fila de encabezados (primeras 20 filas) donde estén los campos obligatorios
function detectar(rows, alias, req){
  for(let i=0;i<Math.min(rows.length,20);i++){
    const h=(rows[i]||[]).map(v=>norm(v)); if(!h.some(Boolean)) continue;
    const ci={}, nombres={};
    for(const [k,al] of Object.entries(alias)){
      ci[k]=-1;
      for(const a of al){ const pre=a.endsWith('*'), na=norm(pre?a.slice(0,-1):a);
        const j=pre?h.findIndex(x=>x.startsWith(na)):h.indexOf(na); if(j>=0){ ci[k]=j; nombres[k]=String(rows[i][j]).trim(); break; } }
    }
    if(req.every(k=>ci[k]>=0)) return {i,ci,nombres};
  }
  return null;
}
const INACTIVO=/BAJA|INACTIV|ANULAD|CERRAD|ELIMINAD/i;
function coord(x,y){ // devuelve [lat,lon] para Perú aunque las columnas vengan invertidas
  let lon=parseFloat(String(x??'').replace(',','.')), lat=parseFloat(String(y??'').replace(',','.'));
  if(!isFinite(lat)||!isFinite(lon)) return [null,null];
  if(lat<-60&&lon>-30){ const t=lat; lat=lon; lon=t; }
  return [lat||null,lon||null];
}
function buildMaestro(rows){
  const H=detectar(rows,ALIAS,['cod','nom']);
  if(!H) throw new Error('no encontré la fila de encabezados con el código y el nombre del cliente');
  const ci=H.ci, g=(r,k)=>ci[k]>=0?r[ci[k]]:undefined;
  const list=[], bydoc=new Map(), byruc10=new Map(), byname=new Map(), bycod=new Map(), tok=new Map();
  for(let i=H.i+1;i<rows.length;i++){
    const r=rows[i]; if(!r) continue; const cod=g(r,'cod'); if(cod==null||cod==='') continue;
    const [lat,lon]=coord(g(r,'x'),g(r,'y'));
    const o={cod:String(cod).trim().replace(/\.0$/,''), nom:String(g(r,'nom')??'').trim(), doc:String(g(r,'doc')??'').trim(), lon, lat,
      ofi:g(r,'ofi')??'', zona:g(r,'zona')??'', ruta:g(r,'ruta')??'', est:String(g(r,'est')??'').trim().toUpperCase(), vend:String(g(r,'vend')??'').trim().replace(/\.0$/,''), dir:g(r,'dir')??'', tel:String(g(r,'tel')??'').trim()};
    list.push(o); bycod.set(o.cod,o);
    const d=o.doc.replace(/\D/g,'').replace(/^0+/,'');
    if(d){ (bydoc.get(d)||bydoc.set(d,[]).get(d)).push(o); if(d.length===11) (byruc10.get(d.slice(0,10))||byruc10.set(d.slice(0,10),[]).get(d.slice(0,10))).push(o); }
    const n=norm(o.nom); (byname.get(n)||byname.set(n,[]).get(n)).push(o);
    for(const t of new Set(n.split(' '))) if(t.length>2) (tok.get(t)||tok.set(t,[]).get(t)).push(n);
  }
  return {list,bydoc,byruc10,byname,bycod,tok,cols:H.nombres};
}
function buildDiario(rows){
  const H=detectar(rows,ALIAS_RH,['sap']); if(!H) throw new Error('no encontré la columna SAP');
  const ci=H.ci, g=(r,k)=>ci[k]>=0?r[ci[k]]:undefined, map=new Map();
  for(let i=H.i+1;i<rows.length;i++){
    const r=rows[i]; if(!r) continue; const s=g(r,'sap'); if(s==null||s==='') continue;
    let nom=g(r,'nomc')??'';
    if(!nom || String(nom).startsWith('#')) nom=[g(r,'ape'),g(r,'nom')].filter(Boolean).join(' ');
    map.set(String(s).trim().replace(/\.0$/,''),{nom:String(nom).replace(/\s+/g,' ').trim(), jefe:g(r,'jefe')??'', zona:g(r,'zona')??'', ruta:g(r,'ruta')??'', puesto:g(r,'puesto')??''});
  }
  return map;
}
const pick=a=>[...a].sort((x,y)=>((x.est!=='ACTIVO')-(y.est!=='ACTIVO'))||((x.est==='BAJA')-(y.est==='BAJA')))[0];
function bigr(s){const a=new Map();for(let i=0;i<s.length-1;i++){const g=s.substr(i,2);a.set(g,(a.get(g)||0)+1);}return a;}
function dice(a,b){const A=bigr(a),B=bigr(b);let x=0;for(const [g,n] of A) x+=Math.min(n,B.get(g)||0);return 2*x/Math.max(1,(a.length-1)+(b.length-1));}
function buscarCliente(f,M){
  const codTxt=(f.cod||[]).join(' ').match(/\d{6,8}/);
  if(codTxt && M.bycod.has(codTxt[0])) return {c:M.bycod.get(codTxt[0]),met:'CÓDIGO',doc:''};
  const raw=(f.doc||[]).join(' ').replace(/[\s.\-]/g,'');
  const docs=(raw.match(/\d{8,11}/g)||[]);
  const doc0=docs[0]||'';
  for(const d0 of docs){
    const d=d0.replace(/^0+/,'');
    if(M.bydoc.has(d)) return {c:pick(M.bydoc.get(d)),met:'DNI/RUC',doc:doc0};
    if(d0.length===8 && M.byruc10.has('10'+d0)) return {c:pick(M.byruc10.get('10'+d0)),met:'DNI/RUC',doc:doc0};
    if(d0.length===11 && d0.startsWith('10')){ const dn=d0.slice(2,10).replace(/^0+/,''); if(M.bydoc.has(dn)) return {c:pick(M.bydoc.get(dn)),met:'DNI/RUC',doc:doc0}; }
    if(d0.length===11 && M.byruc10.has(d0.slice(0,10))) return {c:pick(M.byruc10.get(d0.slice(0,10))),met:'DNI/RUC',doc:doc0};
  }
  const n=norm((f.cliente||[])[0]||'');
  if(!n||n.length<4) return {c:null,met:'SIN NOMBRE',doc:doc0};
  if(M.byname.has(n)) return {c:pick(M.byname.get(n)),met:'NOMBRE EXACTO',doc:doc0};
  const ts=[...new Set(n.split(' '))].filter(t=>t.length>2), cnt=new Map();
  for(const t of ts) for(const nm of (M.tok.get(t)||[])) cnt.set(nm,(cnt.get(nm)||0)+1);
  let best=null,bs=0;
  for(const [nm,k] of cnt){
    if(k<2) continue;
    const S=new Set(nm.split(' '));
    if(ts.length>=2 && ts.every(t=>S.has(t)) && S.size===ts.length) return {c:pick(M.byname.get(nm)),met:'NOMBRE (ORDEN)',doc:doc0};
    const sc=dice(n,nm); if(sc>bs){bs=sc;best=nm;}
  }
  if(best && bs>=0.85) return {c:pick(M.byname.get(best)),met:'NOMBRE APROX',doc:doc0};
  return {c:null,met:'NO ENCONTRADO',doc:doc0};
}
const sede=o=>{const s=norm(o); if(s==='OFICINA LIMA NORTE') return 'NORTE'; if(s==='OFICINA LIMA') return 'SUR'; return String(o||'').replace(/^Oficina /i,'').toUpperCase();};

/* ---- aprobaciones ---- */
function clasifica(b){
  b=b.toLowerCase();
  if(/no procede/.test(b)) return 'NO PROCEDE';
  if(/calidad/.test(b) && !/proceder|procede/.test(b)) return 'CALIDAD';
  if(/^\s*(hola\s*)?ok\b|proceder|\bprocede\b|conforme|aprobad/.test(b)) return 'APROBADO';
  return null;
}

/* ---- proceso principal ---- */
function procesar(msgs, M, D, cfg){
  // quitar mensajes repetidos entre archivos (mismo chat cargado dos veces o reexportado),
  // respetando mensajes idénticos legítimos dentro de un mismo archivo (p. ej. dos "ok" en el mismo minuto)
  const glob=new Map(); let repetidos=0; const keep=[];
  const porArchivo=new Map(); msgs.forEach(m=>(porArchivo.get(m.file)||porArchivo.set(m.file,[]).get(m.file)).push(m));
  for(const arr of porArchivo.values()){
    const loc=new Map();
    for(const m of arr){ const k=+m.ts+'|'+m.who+'|'+m.body; const n=(loc.get(k)||0)+1; loc.set(k,n);
      if(n<=(glob.get(k)||0)) repetidos++; else keep.push(m); }
    for(const [k,n] of loc) glob.set(k,Math.max(glob.get(k)||0,n));
  }
  msgs=keep.sort((a,b)=>a.ts-b.ts);
  msgs.forEach((m,i)=>m.i=i);
  const aprob=new Set(cfg.aprobadores.map(norm));
  const reqs=[];
  for(const m of msgs){ if(aprob.has(norm(m.who))) continue; const f=esSolicitud(m); if(f){ m.f=f; m.cli=buscarCliente(f,M); reqs.push(m);} }
  // estados
  const est=new Map();
  for(const m of msgs){
    if(!aprob.has(norm(m.who))) continue;
    // formato nuevo: una línea por caso "APROBADO 1077626"
    const lineas=[...m.body.matchAll(/(APROBADO|CALIDAD|NO PROCEDE)\D{0,5}(\d{6,8})/gi)];
    if(lineas.length){
      for(const [,c,cod] of lineas){
        const cand=reqs.filter(r=>r.i<m.i && r.cli.c && String(r.cli.c.cod)===cod);
        const r=cand[cand.length-1]; if(r) est.set(r.i,{e:c.toUpperCase(),por:m.who,ts:m.ts,enl:'CÓDIGO'});
      }
      continue;
    }
    const c=clasifica(m.body); if(!c) continue;
    const prev=reqs.filter(r=>r.i<m.i && (m.ts-r.ts)<=cfg.horas*3600e3);
    const libres=prev.filter(r=>{const e=est.get(r.i);return !e||e.e==='CALIDAD';});
    const r=(libres.length?libres:prev).slice(-1)[0]; if(!r) continue;
    const cerca=libres.filter(x=>x!==r && (m.ts-x.ts)<=3*3600e3 && x.who!==r.who);
    est.set(r.i,{e:c,por:m.who,ts:m.ts,enl:cerca.length?'AMBIGUO':'CERCANÍA'});
  }
  // filas
  const rows=[];
  for(const r of reqs){
    if(cfg.desde && r.ts<cfg.desde) continue;
    if(cfg.hasta && r.ts>cfg.hasta) continue;
    const f=r.f, cli=r.cli.c, e=est.get(r.i)||{e:'SIN RESPUESTA',por:'',ts:null,enl:''};
    let vchat=(f.vendedor||[])[0]||''; const sapChat=(vchat.match(/^\(?\s*SAP\s*\)?\s*:?\s*(\d{1,8})/i)||[])[1]||''; if(sapChat) vchat='SAP '+sapChat;
    for(const [p,c] of productos(f)){
      let kd=kardex(p); if(!kd.k) kd=kardex(p+' '+c); if(!kd.k) kd=kardex((f.volumen||[]).join(' '));
      const u=unidades(c,kd);
      const row={fecha:r.ts, sup:r.who, cliente_chat:(f.cliente||[])[0]||'', doc:r.cli.doc, metodo:r.cli.met,
        prod_chat:p, cant_chat:c, kardex:kd.k, producto:kd.n, unidades:u, motivo:(f.motivo||[]).slice(0,2).join(' '),
        fecha_llego:(f.fecha||[])[0]||'', volumen:(f.volumen||[]).join(' '), obs:(f.obs||[]).join(' '), vend_chat:vchat,
        estado:e.e, por:e.por, f_resp:e.ts, enlace:e.enl, tel2:((f.tel2||[])[0]||'').replace(/[^\d+ ]/g,'').trim(), dir2:(f.dir2||[]).join(' '), alertas:[], errores:[], body:r.body, file:r.file};
      if(/sin recojo/i.test(r.body)) row.obs=(row.obs?row.obs+' · ':'')+'SIN RECOJO';
      if(cli){
        const v=D.get(String(cli.vend).trim());
        Object.assign(row,{cod:cli.cod, cliente:cli.nom, lat:cli.lat, lon:cli.lon, oficina:cli.ofi, sede:sede(cli.ofi), zona:cli.zona, ruta:cli.ruta,
          estado_cli:cli.est, sap_vend:cli.vend, vendedor:v?v.nom:'', jefe:v?v.jefe:'', tel:cli.tel||'', dir:cli.dir||''});
        if(!v) row.alertas.push('VENDEDOR NO ESTÁ EN DIARIO');
        if(sapChat){ if(String(cli.vend).trim()!==sapChat) row.alertas.push('SAP VENDEDOR ≠ MAESTRO'); }
        else if(v && vchat){ const a=new Set(norm(vchat).split(' ')), b=new Set(norm(v.nom).split(' ')); if(![...a].some(t=>t.length>2&&b.has(t))) row.alertas.push('VENDEDOR CHAT ≠ MAESTRO'); }
        if(cli.est && cli.est!=='ACTIVO') row.alertas.push('CLIENTE '+cli.est);
        if(!cli.lat||!cli.lon) row.alertas.push('SIN COORDENADAS');
        else if(!(cli.lat>-19&&cli.lat<0&&cli.lon>-82&&cli.lon<-68)) row.alertas.push('COORD FUERA DE PERÚ');
      } else row.errores.push('CLIENTE NO ENCONTRADO');
      if(r.cli.met.startsWith('NOMBRE')) row.alertas.push('CRUCE POR NOMBRE: VALIDAR');
      if(!kd.k) row.errores.push('PRODUCTO NO RECONOCIDO');
      if(u==null) row.errores.push('CANTIDAD NO LEÍDA');
      else if(u<cfg.minimo && GRANDES.has(kd.k)) row.alertas.push('<'+cfg.minimo+' UND (¿REPOSICIÓN?)');
      if(e.enl==='AMBIGUO') row.alertas.push('APROBACIÓN AMBIGUA');
      rows.push(row);
    }
  }
  const seen=new Map();
  rows.forEach((row,i)=>{
    row.n=i+1;
    const k=[row.cod||norm(row.cliente_chat),row.kardex,row.unidades].join('|');
    if(seen.has(k)){ const o=rows[seen.get(k)]; row.dup=true; row.alertas.push('REENVÍO de #'+o.n);
      if(row.estado!=='SIN RESPUESTA' && o.estado==='SIN RESPUESTA'){ Object.assign(o,{estado:row.estado,por:row.por,f_resp:row.f_resp,enlace:row.enlace}); } }
    else seen.set(k,i);
  });
  return {rows, nMsgs:msgs.length, nReqs:reqs.length, repetidos};
}
return {parseChat, parseFields, buildMaestro, buildDiario, procesar, kardex, unidades, norm, CAT, detectar, ALIAS, ALIAS_RH, INACTIVO};
})();
if (typeof module!=='undefined') module.exports=CORE;

const PADRON_URL = 'https://script.google.com/macros/s/AKfycbxBuSz_oQPSSJmCH5I4RTbKqdeGgSPih5yNO-iDNmo_6YjcFxSWhC_gg8INzRq0pfg/exec';
const PZ = (() => {
  const TE = new TextEncoder(), TD = new TextDecoder();
  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const ub64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const hex = u => [...u].map(x => x.toString(16).padStart(2, '0')).join('');
  const rnd = n => crypto.getRandomValues(new Uint8Array(n));
  async function derive(secret, salt, it) { const k = await crypto.subtle.importKey('raw', TE.encode(secret), 'PBKDF2', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, k, 512)); }
  const aesKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function pipe(u, stream) { return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(stream)).arrayBuffer()); }
  async function cifrar(key, obj) { const iv = rnd(12); const z = await pipe(TE.encode(JSON.stringify(obj)), new CompressionStream('gzip')); return { i: b64(iv), d: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, z))) }; }
  async function descifrar(key, o) { const z = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub64(o.i) }, key, ub64(o.d))); return JSON.parse(TD.decode(await pipe(z, new DecompressionStream('gzip')))); }
  const sha256 = async t => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', TE.encode(t))));
  const tokenEscritura = async pw => { const k = await crypto.subtle.importKey('raw', TE.encode('LCW|' + pw), 'PBKDF2', false, ['deriveBits']); return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: TE.encode('mano-a-mano-escritura'), iterations: 150000 }, k, 256))); };

  const st = { P: null, origen: 'sin conexión', admin: null, pw: '' };
  const CARGA = fetch(PADRON_URL + '?op=padron', { cache: 'no-store' }).then(r => r.json())
    .then(j => { if (j && j.v && j.a && j.ks) { st.P = j; st.origen = 'en línea'; } }).catch(() => {});

  async function vendedor(dni) {
    await CARGA; if (!st.P) return null;
    try { const bits = await derive('LC|' + dni, ub64(st.P.ks), st.P.it); const reg = st.P.v[hex(bits.slice(0, 32))]; return reg ? await descifrar(await aesKey(bits.slice(32)), reg) : null; }
    catch (e) { return null; }
  }
  async function abrirAdmin(pw) {
    await CARGA; if (!st.P) return null;
    try { const bits = await derive('LC|' + pw, ub64(st.P.a.s), st.P.it); const A = await descifrar(await aesKey(bits.slice(32)), st.P.a); st.admin = A; st.pw = pw; return A; }
    catch (e) { return null; }
  }
  // Clientes del padrón completo en el formato del lector de Cartera
  const clientesCartera = () => (st.admin ? st.admin.cl : []).map(c => ({ cod: String(c[0]), nombre: c[1], doc: String(c[2] || ''), est: c[3], sede: c[4], zona: c[5], ruta: c[6], vend: String(c[7]), lat: c[8], lon: c[9], tel: c[10] || '', dir: c[11] || '' }));
  const vendedoresPadron = () => (st.admin ? st.admin.ven : []).map(v => ({ sap: String(v[0]), nombre: v[1], jefe: v[2] }));
  // Maestro y diario para el lector de Mano a Mano (igual que la página original)
  const MP = () => MAM.buildMaestro([['COD_DESTINATARIO','NOMBRE','NUM. DOCUMENTO','X','Y','OFICINA','ZONA','RUTA','ESTADO','COD.VENDEDOR','DIRECCION','TELEFONO'], ...clientesCartera().map(c => [c.cod, c.nombre, c.doc, c.lon, c.lat, c.sede, c.zona, c.ruta, c.est, c.vend, c.dir, c.tel])]);
  const DP = () => MAM.buildDiario([['SAP','NOMBRES COMPLETOS','JEFE INMEDIATO','ZONA','RUTA','PUESTO'], ...vendedoresPadron().map(v => [v.sap, v.nombre, v.jefe, '', '', ''])]);

  /* ---- Actualizar padrón (misma lógica que Mano a Mano › Administración) ---- */
  async function readXlsx(file) { return XLSX.read(await file.arrayBuffer(), { type: 'array', dense: true, cellDates: true }); }
  const sheetRows = (wb, name) => XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: null });
  function mejorHoja(wb, alias, req, pref) {
    let best = null;
    for (const n of wb.SheetNames) { const rows = sheetRows(wb, n), H = MAM.detectar(rows, alias, req); if (!H) continue; const score = (pref && pref.test(n.trim()) ? 1e9 : 0) + rows.length; if (!best || score > best.score) best = { name: n, rows, H, score }; }
    return best;
  }
  async function leerMaestros(files) {
    const porCod = new Map(), partes = [], errores = []; let ok = 0;
    const fechaDe = f => { const m = f.name.match(/(\d{1,2})[.\-_ ](\d{1,2})[.\-_ ](\d{2,4})/); if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return new Date(y, +m[2] - 1, +m[1]).getTime(); } return f.lastModified || 0; };
    files = [...files].sort((a, b) => fechaDe(a) - fechaDe(b));
    for (const f of files) {
      try {
        const wb = await readXlsx(f), b = mejorHoja(wb, MAM.ALIAS, ['cod', 'nom'], /^(maestro|mae)$/i);
        if (!b) throw new Error('no encontré una hoja con código y nombre del cliente');
        const m = MAM.buildMaestro(b.rows), k = m.cols; m.list.forEach(c => porCod.set(c.cod, c)); ok++;
        const asig = k.vend ? 'vendedor por ' + k.vend : k.ruta ? 'vendedor por ' + k.ruta + ' (desde el DIARIO)' : '⚠ sin vendedor ni ruta';
        partes.push(`${f.name} · hoja ${b.name} · ${m.list.length.toLocaleString('es-PE')} clientes · ${asig}${k.ofi ? ' · sede por ' + k.ofi : ' · ⚠ sin columna de oficina'}`);
      } catch (e) { errores.push(f.name + ': ' + e.message); }
    }
    return { mae: ok ? { list: [...porCod.values()] } : null, txt: partes.concat(errores.map(e => 'Error: ' + e)).join(' | ') + (ok > 1 ? ` → total ${porCod.size.toLocaleString('es-PE')} clientes` : ''), ok: ok > 0 && !errores.length };
  }
  async function leerRH(file) {
    const wb = await readXlsx(file), b = mejorHoja(wb, MAM.ALIAS_RH, ['sap', 'dni'], /^diario$/i);
    if (!b) throw new Error('no encontré una hoja con las columnas SAP y DNI');
    const rows = b.rows, hi = b.H.i, iS = b.H.ci.sap, iD = b.H.ci.dni, iR = b.H.ci.ruta;
    const D = MAM.buildDiario(rows), map = [], porRuta = new Map();
    for (let i = hi + 1; i < rows.length; i++) { const r = rows[i]; if (!r) continue; const s0 = r[iS]; if (s0 == null || s0 === '') continue; const s = String(s0).trim().replace(/\.0$/, '');
      if (iR >= 0) { const ru = MAM.norm(r[iR]); if (ru) porRuta.set(ru, (porRuta.has(ru) && porRuta.get(ru) !== s) ? '__DUP__' : s); }
      const d = String(r[iD] ?? '').replace(/\D/g, ''); if (!d) continue; map.push([d.padStart(8, '0'), s]); }
    return { rh: { D, map, porRuta }, txt: `${file.name} · hoja ${b.name} · ${map.length} trabajadores con DNI${iR >= 0 ? '' : ' · sin columna RUTA'}` };
  }
  async function generarYGuardar(PD, pwActual, pwNueva, avance) {
    const rhS = new Set(PD.rh.map.map(x => x[1]));
    const vendDe = c => { const v = String(c.vend ?? '').trim(); if (v) return v; const s = PD.rh.porRuta.get(MAM.norm(c.ruta)); return s && s !== '__DUP__' ? s : ''; };
    const activos = PD.mae.list.filter(c => !MAM.INACTIVO.test(c.est));
    const cl = activos.map(c => [String(c.cod), c.nom, c.doc, c.est, c.ofi, c.zona, c.ruta, vendDe(c), c.lat, c.lon, c.tel || '', String(c.dir || '').trim()]).filter(c => rhS.has(c[7]));
    if (cl.length < 50) throw new Error(`solo ${cl.length} clientes quedaron con vendedor; no se guardó para no dejar a los vendedores sin padrón`);
    const saps = new Set(cl.map(c => c[7]));
    const ven = [...saps].map(s => { const x = PD.rh.D.get(s); return [s, x ? x.nom : '', x ? x.jefe : '']; });
    const pw = pwNueva || pwActual, it = (st.P && st.P.it) || 150000, ks = rnd(16), as = rnd(16);
    const porSap = new Map(); cl.forEach(c => { (porSap.get(c[7]) || porSap.set(c[7], []).get(c[7])).push([c[0], c[1]]); });
    const v = {}; let k = 0; const lista = PD.rh.map.filter(([d, s]) => saps.has(s));
    for (const [d, s] of lista) { avance(`Cifrando vendedores… ${++k}/${lista.length}`); const bits = await derive('LC|' + d, ks, it); v[hex(bits.slice(0, 32))] = await cifrar(await aesKey(bits.slice(32)), { sap: s, cl: porSap.get(s) }); }
    avance('Cifrando padrón de oficina…');
    const ab = await derive('LC|' + pw, as, it); const adm = Object.assign({ s: b64(as) }, await cifrar(await aesKey(ab.slice(32)), { ven, cl }));
    const d = new Date(), gen = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    const NP = { gen, it, ks: b64(ks), nv: Object.keys(v).length, ncl: cl.length, v, a: adm };
    avance('Guardando en línea…');
    const body = { op: 'guardar', auth: await tokenEscritura(pwActual), nuevoHash: pwNueva ? await sha256(await tokenEscritura(pwNueva)) : '', padron: NP };
    const r = await fetch(PADRON_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error === 'clave' ? 'la contraseña maestra no coincide con la del servidor' : (j.error || 'error'));
    st.P = NP; st.admin = { ven, cl }; st.pw = pw;
    return `${cl.length.toLocaleString('es-PE')} clientes · ${Object.keys(v).length} vendedores con DNI · guardado ${gen}`;
  }
  return { st, CARGA, vendedor, abrirAdmin, clientesCartera, vendedoresPadron, MP, DP, leerMaestros, leerRH, generarYGuardar };
})();

/* Excel de Mano a Mano: mismo formato que la página original (hojas CAMBIO MANO A MANO, DETALLE y RESUMEN) */
function excelMamOriginal(SR){
  const R=SR.rows, U=R.filter(r=>!r.dup);
  const al=r=>[...r.errores,...r.alertas].join(', ');
  const cons=[['FECHA','Código cliente','Cliente','Vendedor','numero de huevos rotos','KARDEX','Producto','LAT','LONG','SEDE','TELEFONO 1','TELEFONO 2','DIRECCION 1','DIRECCION 2','OBSERVACION','ALERTAS']]
    .concat(U.map(r=>[r.fecha,r.cod??'',r.cliente||r.cliente_chat,r.vendedor||r.vend_chat,r.unidades??r.cant_chat,r.kardex,r.producto,r.lat??'',r.lon??'',r.sede??'',r.tel??'',r.tel2??'',r.dir??'',r.dir2??'',r.obs,al(r)]));
  const det=[['#','Fecha solicitud','Enviado por','Cliente (chat)','DNI/RUC (chat)','Método cruce','Cód. cliente','Cliente (maestro)','Teléfono 1 (maestro)','Teléfono 2 (vendedor)','Dirección 1 (maestro)','Dirección 2 (vendedor)','Estado cliente','Oficina','Sede','Zona','Ruta','SAP vendedor','Vendedor (DIARIO)','Vendedor (chat)','Jefe','Producto (chat)','KARDEX','Producto','Cantidad (chat)','Unidades','Motivo','Fecha llegó','Volumen compra','LAT','LONG','Reenvío','Errores','Alertas','Observación','Archivo']]
    .concat(R.map(r=>[r.n,r.fecha,r.sup,r.cliente_chat,r.doc,r.metodo,r.cod??'',r.cliente??'',r.tel??'',r.tel2??'',r.dir??'',r.dir2??'',r.estado_cli??'',r.oficina??'',r.sede??'',r.zona??'',r.ruta??'',r.sap_vend??'',r.vendedor??'',r.vend_chat,r.jefe??'',r.prod_chat,r.kardex,r.producto,r.cant_chat,r.unidades??'',r.motivo,r.fecha_llego,r.volumen,r.lat??'',r.lon??'',r.dup?'SÍ':'',r.errores.join(', '),r.alertas.join(', '),r.obs,r.file]));
  const by={}; U.forEach(r=>{(by[r.sup]=by[r.sup]||[0,0,0]);const v=by[r.sup];v[0]++;v[1]+=r.unidades||0;if(r.errores.length)v[2]++;});
  const res=[['Enviado por','Filas','Huevos','Con error']].concat(Object.entries(by).map(([k,v])=>[k,...v]));
  res.push([],['Mensajes leídos',SR.nMsgs],['Solicitudes detectadas',SR.nReqs],['Reenvíos omitidos',R.length-U.length],['Generado',new Date()],['Desarrollado por: Carlos Burga Vasquez']);
  const wb=XLSX.utils.book_new();
  const mk=(rows,w)=>{const ws=XLSX.utils.aoa_to_sheet(rows,{cellDates:true,dateNF:'dd/mm/yyyy hh:mm'});ws['!cols']=w.map(x=>({wch:x}));ws['!autofilter']={ref:ws['!ref']};return ws;};
  XLSX.utils.book_append_sheet(wb,mk(cons,[16,12,34,28,18,12,34,12,12,8,13,13,40,40,16,40]),'CAMBIO MANO A MANO');
  XLSX.utils.book_append_sheet(wb,mk(det,[5,16,20,28,13,14,11,32,14,14,40,40,12,16,7,12,8,10,28,22,20,26,12,32,18,8,30,12,22,11,11,7,28,40,16,30]),'DETALLE');
  XLSX.utils.book_append_sheet(wb,mk(res,[30,8,10,10]),'RESUMEN');
  const d=new Date();
  XLSX.writeFile(wb,`CAMBIO_MANO_A_MANO_${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getFullYear()).slice(2)}.xlsx`);
}
