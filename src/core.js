const CORE = (() => {
  const sinTilde = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const norm = s => sinTilde(s).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  // ---------- Coordenadas ----------
  function enPeru(lat, lon) { return lat <= 0.1 && lat >= -18.6 && lon <= -68.6 && lon >= -81.4; }
  function corregirPar(a, b) {
    // Acepta lat/long invertidas y sin signo (frecuente en Arequipa: "16.42101 71.53894")
    let la = -Math.abs(a), lo = -Math.abs(b);
    if (enPeru(la, lo)) return [la, lo];
    if (enPeru(lo, la)) return [lo, la];
    return null;
  }
  function leerCoords(txt) {
    let t = (txt || '').replace(/(-\d{1,2}),(\d{4,})/g, '$1.$2');
    if (/coord|cordena|ubicaci/i.test(t)) t = t.replace(/\b(1[0-8])(\d{4,6})\s*[,;]?\s*(7\d|8[01])(\d{4,6})\b/g, '-$1.$2, -$3.$4');
    const out = { lat: null, lon: null, link: '', corto: '', origen: '' };
    const largo = t.match(/https?:\/\/(?:www\.)?(?:maps\.google\.com|google\.com\/maps|maps\.google\.[a-z.]+)[^\s]*/i);
    const corto = t.match(/https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps)\/[A-Za-z0-9_\-]+/i);
    if (largo) out.link = largo[0];
    if (corto) { out.corto = corto[0]; if (!out.link) out.link = corto[0]; }
    const re = /(-?\d{1,2}\.\d{3,})\s*[,;]?\s*(-?\d{2}\.\d{3,})/g;
    let m;
    while ((m = re.exec(t))) {
      const p = corregirPar(parseFloat(m[1]), parseFloat(m[2]));
      if (p) { out.lat = +p[0].toFixed(6); out.lon = +p[1].toFixed(6); out.origen = 'COORDENADA'; break; }
    }
    return out;
  }
  function distM(a, b, c, d) {
    if ([a, b, c, d].some(v => v == null || isNaN(v))) return null;
    const R = 6371000, r = x => x * Math.PI / 180;
    const dl = r(c - a), dn = r(d - b);
    const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }

  // ---------- Lectura del chat ----------
  const RE_LINEA = /^‎?\[?(\d{1,2})\/(\d{1,2})\/(\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\s?m\.?)?\]?\s*(?:-\s*)?(.*)$/i;
  function parseChat(texto, archivo) {
    const lineas = texto.replace(/\r/g, '').split('\n');
    const msgs = [];
    let cur = null;
    const ampm = /\d{1,2}:\d{2}(:\d{2})?\s*[ap]\.?\s?m/i.test(texto.slice(0, 5000));
    for (const L of lineas) {
      const m = L.match(RE_LINEA);
      if (m) {
        let a = +m[1], b = +m[2], y = +m[3];
        if (y < 100) y += 2000;
        let mes, dia;
        if (ampm && a <= 12 && b <= 31 && !(a > 12)) { mes = a; dia = b; } else { dia = a; mes = b; }
        if (mes > 12) { const x = mes; mes = dia; dia = x; }
        let h = +m[4];
        const ap = (m[7] || '').toLowerCase();
        if (ap.startsWith('p') && h < 12) h += 12;
        if (ap.startsWith('a') && h === 12) h = 0;
        const fecha = new Date(y, mes - 1, dia, h, +m[5], +(m[6] || 0));
        let resto = m[8];
        let autor = '', txt = resto;
        const k = resto.indexOf(': ');
        if (k > 0 && k < 60) { autor = resto.slice(0, k).trim(); txt = resto.slice(k + 2); }
        else { autor = ''; } // mensaje del sistema
        const sello = L.startsWith('[') || L.startsWith('\u200e[') ? (L.match(/\[([^\]]+)\]/) || [, ''])[1] : (L.split(' - ')[0] || '').trim();
        cur = { fecha, sello, autor, texto: txt, archivo };
        msgs.push(cur);
      } else if (cur) {
        cur.texto += '\n' + L;
      }
    }
    for (const x of msgs) {
      x.texto = x.texto
        .replace(/[A-Za-z0-9+\/=]{120,}/g, ' ')         // imágenes incrustadas en base64
        .replace(/^\s*\[Reenviado\]\s*/i, () => { x.reenviado = true; return ''; })
        .replace(/\u200e/g, '')
        .replace(/^[\s:]+/, '');
    }
    return msgs;
  }

  const ES_STAFF = a => /^\s*🔰/.test(a || '') || /\bGPS\b|soporte/i.test(a || '');
  const IGNORAR = /^(<imagen omitida>|<video omitido>|<sticker omitido>|se elimin[oó] este mensaje\.?|este mensaje fue eliminado\.?|<multimedia omitido>)$/i;
  const CLAVE_INICIO = /(solicitud|coorden|cordena|ubicaci|asignaci|asignar|cartera|punteo|\bbaja\b|actualiza|georef)/i;

  const PATRONES = [
    ['ASIGNACIÓN A MI CARTERA', /asigna|pasar a mi (cartera|ruta)|anadir a mi cartera|agregar a (mi )?cartera|a mi cartera|a mi codigo/],
    ['ACTUALIZACIÓN DE COORDENADAS', /coorden|cordena|cordenad|punteo|georef|correccion de ubicacion|actualizacion de ubicacion/],
    ['ALTA', /solicitud de alta|alta nueva|\balta\b|\baltas\b|prospecto|validar alta|cliente nuevo|crear cliente|cree un cliente/],
    ['OTRO', /cambio de giro|cambio de rubro|cambio de direccion|cambiar (la )?direccion|correccion de datos|direccion nueva|telefono nuevo/]
  ];
  function tipoDe(t) {
    const s = sinTilde(t).toLowerCase();
    if (/\*?baja de cliente\*?/.test(s) || (/\b(dar de baja|baja)\b/.test(s) && !/\balta\b/.test(s))) return 'BAJA';
    if (/correcci[o]n de cliente/.test(s.slice(0, 40))) { const m = s.match(/solicitud\s*:\s*([^\n]+)/); if (m) return m[1].trim().toUpperCase(); }
    let mejor = '', pos = 1e9;
    for (const [tipo, re] of PATRONES) { const m = s.match(re); if (m && m.index < pos) { pos = m.index; mejor = tipo; } }
    if (!mejor && /ubicacion|ubicacio/.test(s) && /solicitud|actualiz|correcc/.test(s)) mejor = 'ACTUALIZACIÓN DE COORDENADAS';
    return mejor;
  }

  // Formato nuevo del formulario: "CLAVE: valor"
  function kv(t) {
    const o = {};
    for (const L of t.split('\n')) {
      const m = L.match(/^\s*\*?([A-ZÁÉÍÓÚÑ0-9 ()\/.]+?)\*?\s*:\s*(.*)$/i);
      if (m) o[norm(m[1])] = m[2].trim();
    }
    return o;
  }

  function extraerLibre(t, autor) {
    const r = { codCli: '', doc: '', docTipo: '', nombre: '', vend: '', dir: '', tel: '', otros: [] };
    const lineas = t.split('\n').map(x => x.trim()).filter(Boolean);
    const limpia = t.replace(/https?:\/\/\S+/g, ' ').replace(/-?\d{1,2}\.\d{3,}\s*[,;]?\s*-?\d{2}\.\d{3,}/g, ' ');
    // Vendedor: en una línea que diga vendedor / cod vendedor
    const LL = limpia.split('\n');
    LL.forEach((L, i) => {
      const s = sinTilde(L).toLowerCase();
      if (/(vende|venderdor|\bvend\b|\bven\b|cod\.? ?vend|codigo vendedor)/.test(s)) {
        const n = L.match(/\b(\d{2,6})\b/);
        if (n && !r.vend) r.vend = n[1];
        if (!n && !r.vend) for (const sig of LL.slice(i + 1, i + 3)) { const m2 = sig.trim().match(/^(?:c[oó]d(?:igo)?\.?\s*[:.]?\s*)?(\d{2,6})\b/i); if (m2) { r.vend = m2[1]; break; } }
      }
      const cc = L.match(/c[oó]d(?:igo)?\.?\s*(?:de\s*)?cliente\s*[:.\-]?\s*(\d{5,8})/i);
      if (cc && !r.codCli) r.codCli = cc[1];
      if (!r.vend) { const c2 = s.match(/^c[o]?digo\s*[:.]?\s*(\d{2,6})\b/); if (c2) r.vend = c2[1]; }
    });
    if (!r.vend) { const p = (autor || '').match(/\(?\b(\d{2,6})\)?\s*$/); if (p) r.vend = p[1]; }
    // Documentos y teléfonos
    const nums = (limpia.match(/\d[\d ]{6,13}\d/g) || []).map(x => x.replace(/ /g, ''));
    const unicos = [...new Set((limpia.match(/\b\d{7,11}\b/g) || []))];
    for (const n of unicos) {
      if (n.length === 11 && /^(10|15|16|17|20)/.test(n)) { if (!r.doc) { r.doc = n; r.docTipo = 'RUC'; } }
      else if (n.length === 9 && n[0] === '9') { if (!r.tel) r.tel = n; }
      else if (n.length === 8) { if (!r.doc) { r.doc = n; r.docTipo = 'DNI'; } else r.otros.push(n); }
      else if (n.length === 7) { r.otros.push(n); }
    }
    if (!r.tel) { const t9 = nums.find(n => n.length === 9 && n[0] === '9'); if (t9) r.tel = t9; }
    if (!r.codCli && !r.doc && r.otros.length) r.codCli = r.otros[0]; // 7 dígitos: código o DNI sin 0
    // Nombre y dirección por etiqueta
    for (const L of lineas) {
      let m = L.match(/^\*?\s*(cliente|nombre|raz[oó]n social)\s*[:.\-]?\s*(.*)$/i);
      if (m && !r.nombre) {
        const v = m[2].replace(/(dni|ruc|doc)\b.*$/i, '').replace(/\d{5,}/g, '').replace(/[:.*]/g, ' ').trim();
        if (v.length >= 3) r.nombre = v;
      }
      m = L.match(/^\*?\s*(direcci[oó]n|direcion|dir|dr|domicilio)\s*[:.\-]\s*(.+)$/i) || L.match(/^\*?\s*(direcci[oó]n)\s+(.+)$/i);
      if (m && !r.dir) r.dir = m[2].trim();
    }
    if (!r.nombre) {
      // línea con letras, sin palabras clave, al lado del documento (ej. "30585368 margarita alvarez")
      for (const L of lineas) {
        const s = sinTilde(L).toLowerCase();
        if (/vend|solicitud|coorden|cordena|ubicac|buen|porfa|favor|gracias|https?:|cartera|asign|actualiz|apoyo|@|codigo|dni|ruc|cel|telef|baja|motivo|correo|mcdo|mercado|puesto|av\.|calle|jr\.|mz/.test(s)) continue;
        const v = L.replace(/\d+/g, ' ').replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ ]/g, ' ').replace(/\s+/g, ' ').trim();
        if (v.split(' ').length >= 2 && v.length >= 6) { r.nombre = v; break; }
      }
    }
    return r;
  }

  // Une mensajes partidos (mismo autor, ≤10 min) y separa solicitudes
  function solicitudes(msgs) {
    const out = [], noLeidos = [];
    const abiertas = {}, huerf = {}; // por autor
    let pendientesStaff = [];
    for (const m of msgs) {
      const t = (m.texto || '').trim();
      if (!m.autor || !t || IGNORAR.test(t)) continue;
      if (ES_STAFF(m.autor)) {
        const s = sinTilde(t).toLowerCase();
        if (/solicitudes procesadas/.test(s)) {
          out.forEach(x => { if (!x.atendido && x.fecha <= m.fecha) { x.atendido = 'SÍ'; x.atendidoPor = m.autor.replace(/🔰\s*/, ''); } });
        } else if (/no procede|errad|no figura|formato establecido|otra ruta|no corresponde|rechaz|no existe|incorrect|no es (su|de su)/.test(s)) {
          const ult = [...out].reverse().find(x => (m.fecha - x.fecha) < 6 * 3600e3);
          const quien = m.autor.replace(/🔰\s*/, '');
          if (ult) { ult.notas = (ult.notas || []).concat(`RECHAZADA por ${quien}: "${t.slice(0, 140)}"` + ((m.fecha - ult.fecha) > 3600e3 ? ' (nota no vinculada con certeza)' : '')); ult.rechazada = true; }
        } else if (/procesad|asignad|actualizad|atendid|listo|realizad|sincroniza/.test(s)) {
          const ult = [...out].reverse().find(x => !x.atendido && (m.fecha - x.fecha) < 6 * 3600e3);
          if (ult) { ult.atendido = 'SÍ'; ult.atendidoPor = m.autor.replace(/🔰\s*/, ''); }
        } else if (/\?/.test(t) && t.length < 200) {
          const ult = [...out].reverse().find(x => (m.fecha - x.fecha) < 2 * 3600e3);
          if (ult) ult.notas = (ult.notas || []).concat(`Nota de ${m.autor.replace(/🔰\s*/, '')}: "${t.slice(0, 140)}"`);
        }
        continue;
      }
      const esNuevo = /^\*?(CORRECCI[OÓ]N DE CLIENTE|BAJA DE CLIENTE)\*?/i.test(t);
      const ab = abiertas[m.autor];
      const soloUbic0 = /^(ubicaci[oó]n:|https?:\/\/\S*maps|-?\d{1,2}\.\d{3,})/i.test(t) && t.length < 260;
      // Ubicación enviada ANTES del texto (frecuente en Mercados): se guarda y se une a la siguiente solicitud del mismo autor
      if (soloUbic0 && !(ab && (m.fecha - ab.fechaUlt) <= 10 * 60e3 && !ab.nuevo && !ab.tieneUbic)) {
        huerf[m.autor] = { t, fecha: m.fecha }; continue;
      }
      if (ab && ab.tieneId && ab.tieneUbic && !/\d/.test(t) && !CLAVE_INICIO.test(sinTilde(t))) continue; // charla
      const reciente = ab && (m.fecha - ab.fechaUlt) <= 10 * 60e3;
      const tieneClave = CLAVE_INICIO.test(sinTilde(t));
      const abCompleta = ab && ab.tieneId && ab.tieneUbic;
      const soloUbic = /^(ubicaci[oó]n:|https?:\/\/|-?\d{1,2}\.\d{3,})/i.test(t) && t.length < 260;
      if (!esNuevo && reciente && !ab.nuevo && (!tieneClave || soloUbic || /^@/.test(t)) && !(abCompleta && /\d{7,11}/.test(t) && !soloUbic)) {
        ab.texto += '\n' + t; ab.fechaUlt = m.fecha; actualizarFlags(ab); continue;
      }
      let tt = t;
      const hu = huerf[m.autor];
      if (hu && (m.fecha - hu.fecha) <= 10 * 60e3 && !esNuevo) { tt = t + '\n' + hu.t; delete huerf[m.autor]; }
      const s = { fecha: m.fecha, sello: m.sello, fechaUlt: m.fecha, autor: m.autor, texto: tt, archivo: m.archivo, nuevo: esNuevo, reenviado: !!m.reenviado };
      actualizarFlags(s);
      abiertas[m.autor] = s;
      out.push(s);
    }
    // Clasificar y extraer
    const res = [];
    for (const s of out) {
      const tipo = tipoDe(s.texto);
      if (!tipo) {
        const r = extraerLibre(s.texto, s.autor), c = leerCoords(s.texto);
        if ((r.doc || r.codCli) && (c.lat != null || c.corto)) res.push(armar(s, 'POR CONFIRMAR'));
        else if (r.doc || r.codCli) noLeidos.push({ ...s, motivo: 'NO SE IDENTIFICA EL TIPO DE SOLICITUD' });
        continue;
      }
      for (const r of dividir(s, tipo)) {
        if (r.codCli || r.doc || r.nombreChat) res.push(r);
        else if (/solicitud/i.test(s.texto)) noLeidos.push({ ...s, motivo: 'SIN CLIENTE IDENTIFICADO' });
      }
    }
    // las notas de soporte llegan después de armar: se copian desde la solicitud agrupada
    for (const r of res) { const s = out.find(x => x.texto === r.texto && +x.fecha === +r.fecha); if (s) { r.notas = (s.notas || []).slice(); r.rechazada = !!s.rechazada; if (s.atendido) { r.atendido = s.atendido; r.atendidoPor = s.atendidoPor; } } }
    return { sol: res, noLeidos };
  }
  function actualizarFlags(s) {
    s.tieneId = /\b\d{7,11}\b/.test(s.texto.replace(/-?\d{1,2}\.\d{3,}/g, ''));
    const c = leerCoords(s.texto);
    s.tieneUbic = !!(c.lat || c.corto);
  }

  // Un mensaje libre con varios DNI/RUC en líneas distintas = varias solicitudes
  function dividir(s, tipo) {
    if (s.nuevo) return [armar(s, tipo)];
    const lineas = s.texto.split('\n');
    const conDoc = lineas.filter(L => /\b(\d{8}|(10|15|17|20)\d{9})\b/.test(L) && !/vend|cod/i.test(L));
    const docs = new Set(conDoc.map(L => L.match(/\b(\d{8}|\d{11})\b/)[1]));
    if (docs.size < 2) return [armar(s, tipo)];
    const base = lineas.filter(L => !conDoc.includes(L)).join('\n');
    return conDoc.map(L => { const r = armar({ ...s, texto: base + '\n' + L }, tipo); r.texto = s.texto; r.nombreChat = L.replace(/dni|ruc|cliente|[:.]/gi, ' ').replace(/\d+/g, ' ').replace(/\s+/g, ' ').trim(); r.multiple = true; return r; });
  }
  function armar(s, tipo) {
    const c = leerCoords(s.texto);
    const r = { fecha: s.fecha, sello: s.sello || '', autor: s.autor, archivo: s.archivo, texto: s.texto, atendido: s.atendido || '', atendidoPor: s.atendidoPor || '',
      notas: [], rechazada: false, reenviado: !!s.reenviado,
      formato: s.nuevo ? 'FORMULARIO' : 'LIBRE', tipo, codCli: '', doc: '', docTipo: '', nombreChat: '', vend: '',
      lat: c.lat, lon: c.lon, link: c.link, corto: c.corto, dir: '', ref: '', tel: '', obs: '', motivo: '', codQueda: '', precision: '' };
    if (s.nuevo) {
      const o = kv(s.texto);
      r.tipo = o['SOLICITUD'] || (/BAJA/i.test(s.texto.slice(0, 30)) ? 'BAJA' : tipo);
      if (/BAJA DE CLIENTE/i.test(s.texto.slice(0, 30))) r.tipo = 'BAJA';
      r.codCli = (o['COD CLIENTE'] || '').replace(/\D/g, '');
      const d = (o['DOC CLIENTE'] || o['DNI RUC CLIENTE'] || '').replace(/\D/g, '');
      if (d) { r.doc = d; r.docTipo = d.length === 11 ? 'RUC' : 'DNI'; }
      r.nombreChat = o['NOMBRE CLIENTE'] || '';
      r.vend = (o['VENDEDOR SAP'] || '').replace(/\D/g, '');
      r.dir = o['DIRECCION NUEVA'] || ''; r.ref = o['REFERENCIA'] || ''; r.tel = (o['TELEFONO NUEVO'] || '').replace(/\D/g, '');
      r.obs = o['OBS'] || ''; r.motivo = o['MOTIVO'] || ''; r.codQueda = (o['COD QUE SE QUEDA'] || '').replace(/\D/g, '');
      r.precision = o['PRECISION GPS'] || '';
      r.cambioDir = !!r.dir;
    } else {
      const x = extraerLibre(s.texto, s.autor);
      Object.assign(r, { codCli: x.codCli, doc: x.doc, docTipo: x.docTipo, nombreChat: x.nombre, vend: x.vend, dir: x.dir, tel: x.tel });
      r.cambioDir = !!x.dir && /cambi\w* (de )?(la )?direcci/i.test(sinTilde(s.texto));
      if (tipo === 'BAJA') {
        const m = s.texto.match(/motivo\s*[:.\-]?\s*(.+)/i); if (m) r.motivo = m[1].trim().toUpperCase();
      }
    }
    return r;
  }

  // ---------- Cruce con maestro ----------
  function indexar(clientes) {
    const porCod = new Map(), porDoc = new Map(), lista = [];
    for (const c of clientes) {
      if (c.cod) porCod.set(String(c.cod).replace(/^0+/, ''), c);
      if (c.doc) porDoc.set(String(c.doc).replace(/\D/g, '').replace(/^0+/, ''), c);
      lista.push({ c, toks: new Set(norm(c.nombre).split(' ').filter(w => w.length > 2)) });
    }
    return { porCod, porDoc, lista };
  }
  function buscar(idx, r) {
    const k = v => String(v || '').replace(/^0+/, '');
    if (r.codCli && idx.porCod.has(k(r.codCli))) return { c: idx.porCod.get(k(r.codCli)), por: 'CÓDIGO' };
    if (r.doc && idx.porDoc.has(k(r.doc))) return { c: idx.porDoc.get(k(r.doc)), por: 'DOCUMENTO' };
    if (r.codCli && idx.porDoc.has(k(r.codCli))) return { c: idx.porDoc.get(k(r.codCli)), por: 'DOCUMENTO' };
    if (r.doc && idx.porCod.has(k(r.doc))) return { c: idx.porCod.get(k(r.doc)), por: 'CÓDIGO' };
    if (r.nombreChat) {
      const t = norm(r.nombreChat).split(' ').filter(w => w.length > 2);
      if (t.length >= 2) {
        let best = null, bs = 0;
        for (const it of idx.lista) {
          let n = 0; for (const w of t) if (it.toks.has(w)) n++;
          const sc = n / Math.max(t.length, 2);
          if (sc > bs) { bs = sc; best = it.c; }
        }
        if (best && bs >= 0.66) return { c: best, por: 'NOMBRE: VALIDAR' };
      }
    }
    return { c: null, por: '' };
  }

  function validar(sols, clientes, vendedores) {
    const idx = indexar(clientes);
    const vset = new Set((vendedores || []).map(String));
    const visto = new Map();
    for (const r of sols) {
      const al = [];
      const f = buscar(idx, r);
      r.m = f.c; r.cruce = f.por;
      if (!f.c && r.tipo !== 'ALTA') al.push('CLIENTE NO ENCONTRADO');
      if (f.por === 'NOMBRE: VALIDAR') al.push('CRUCE POR NOMBRE: VALIDAR');
      if (!r.vend) al.push('SIN CÓDIGO DE VENDEDOR');
      else if (vset.size && !vset.has(String(+r.vend))) al.push('VENDEDOR NO ESTÁ EN PADRÓN');
      if (r.tipo !== 'BAJA') {
        if (r.lat == null) al.push(r.corto ? 'ENLACE CORTO: ABRIR Y COPIAR COORDENADA' : (/CORRECCIÓN DE DATOS|OTRO/.test(r.tipo) ? '' : 'SIN COORDENADAS'));
        if (f.c && r.lat != null) {
          r.dist = distM(f.c.lat, f.c.lon, r.lat, r.lon);
          if (r.dist != null && r.dist > 5000) al.push('PUNTO NUEVO A MÁS DE 5 KM DEL ACTUAL');
        }
        if (f.c && r.vend) {
          const dueño = String(+f.c.vend || '');
          if (r.tipo === 'ASIGNACIÓN A MI CARTERA' && dueño && dueño === String(+r.vend)) al.push('YA ES DE SU CARTERA');
          if (!/ASIGNACIÓN|ALTA/.test(r.tipo) && dueño && dueño !== String(+r.vend)) al.push('CLIENTE DE OTRO VENDEDOR (' + dueño + ')');
        }
      } else {
        if (!r.motivo) al.push('SIN MOTIVO');
        if (/DOBLE/.test(norm(r.motivo)) && !r.codQueda) al.push('FALTA CÓDIGO QUE SE QUEDA');
        if (f.c && r.vend && f.c.vend && String(+f.c.vend) !== String(+r.vend)) al.push('CLIENTE DE OTRO VENDEDOR (' + (+f.c.vend) + ')');
      }
      const clave = r.tipo + '|' + (f.c ? f.c.cod : (r.codCli || r.doc || norm(r.nombreChat)));
      if (visto.has(clave)) { const prev = visto.get(clave); prev.reenvio = 'REEMPLAZADO POR #' + (sols.indexOf(r) + 1); al.push('REENVÍO de #' + (sols.indexOf(prev) + 1)); }
      visto.set(clave, r);
      r.alertas = al.filter(Boolean);
    }
    return sols;
  }

  return { parseChat, solicitudes, validar, leerCoords, distM, norm, sinTilde, extraerLibre, tipoDe };
})();
if (typeof module !== 'undefined') module.exports = CORE;
