/**
 * RUFINO MÁS DIGITAL · Servidor de la app (Google Apps Script)
 * Se pega completo en Extensiones > Apps Script de la hoja de cálculo.
 *  1) Ejecuta una vez la función  instalar
 *  2) Implementar > Nueva implementación > Aplicación web
 *     Ejecutar como: Yo      Quién tiene acceso: Cualquier usuario
 * La hoja NO se comparte con nadie: la app solo recibe lo que este código entrega a cada perfil.
 */
const ZONA = 'America/Bogota';
const APP = 'https://rufinomasdigital-code.github.io/rufinomasdigital2027/';
const TABLAS = {
  Estudiantes: ['Código', 'Curso', 'Apellidos', 'Nombres', 'Acudiente', 'Teléfono acudiente', 'Estado', 'Clave estudiante', 'Clave acudiente'],
  Docentes: ['Código', 'Documento', 'Nombre', 'Nombre en el horario', 'Rol', 'Clave', 'Estado'],
  Asistencia: ['ID', 'Fecha', 'Curso', 'Horas', 'Asignatura', 'Docente', 'Cód. docente', 'Total', 'Faltas', 'Guardado'],
  Novedades: ['ID', 'Fecha', 'Curso', 'Código', 'Estudiante', 'Estado', 'Horas', 'Asignatura', 'Docente'],
  Citaciones: ['ID', 'Creada', 'Curso', 'Código', 'Estudiante', 'Fecha', 'Hora', 'Lugar', 'Estado', 'Docentes', 'Visto por acudiente', 'Cerrada por'],
  Motivos: ['ID', 'Cód. docente', 'Docente', 'Tema', 'Mensaje para la familia', 'Nota interna', 'Creado'],
  Avisos: ['ID', 'Grupo', 'Mensaje', 'Autor', 'Inicio', 'Fin', 'Dispositivos avisados'],
  Dispositivos: ['Endpoint', 'Curso', 'Creado'],
  Ajustes: ['Ajuste', 'Valor', 'Para qué sirve']
};
const ESTADOS = { N: 'No asiste', T: 'Retardo', U: 'Uniforme', B: 'Retardo y uniforme', E: 'Evasión', C: 'Comisión', X: 'Excusa' };
const TEMAS = ['Académico', 'Convivencia', 'Asistencia', 'Documentos', 'Otro'];

/* ================= Menú e instalación ================= */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Rufino Digital').addItem('Generar claves que falten', 'generarClaves')
    .addItem('Proteger claves (cifrarlas)', 'protegerClaves').addSeparator().addItem('Revisar la hoja', 'revisar').addItem('Terminar avisos activos', 'terminarAvisos').addToUi();
}
function instalar() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SECRETO')) p.setProperty('SECRETO', azarHex_() + azarHex_());
  if (!p.getProperty('VAPID_D')) { const d = P256.privada(azarHex_()); p.setProperty('VAPID_D', d); p.setProperty('VAPID_PUB', P256.publica(d)); }
  Object.keys(TABLAS).forEach(n => hoja_(n));
  UrlFetchApp.fetch(APP, { muteHttpExceptions: true }); // pide desde ya el permiso para enviar notificaciones
  avisa_('Instalación lista. Ahora: Implementar > Nueva implementación > Aplicación web.');
}
function generarClaves() {
  let n = 0;
  ponerClaves_('Estudiantes', ['Clave estudiante', 'Clave acudiente'], c => { if (c) return null; n++; return claveNueva_(); });
  ponerClaves_('Docentes', ['Clave'], c => { if (c) return null; n++; return claveNueva_(); });
  avisa_(n + ' claves generadas.');
}
function protegerClaves() {
  let ui = null; try { ui = SpreadsheetApp.getUi(); } catch (e) {}
  if (ui && ui.alert('Proteger claves', 'Las claves dejarán de verse en la hoja. Entrégalas o guarda una copia antes. Si alguien la olvida, borra su celda y genera una nueva. ¿Continuar?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  let n = 0;
  const f = norm => c => { if (!c || c.charAt(0) === '#') return null; n++; return cifra_(norm ? normal_(c) : c); };
  ponerClaves_('Estudiantes', ['Clave estudiante', 'Clave acudiente'], f(true)); ponerClaves_('Docentes', ['Clave'], f(false));
  avisa_(n + ' claves protegidas.');
}
function ponerClaves_(tabla, cols, fn) {
  const h = hoja_(tabla), n = h.getLastRow() - 1; if (n < 1) return; const cab = cabeza_(h), llena = leer_(tabla);
  cols.forEach(c => { const r = h.getRange(2, cab.indexOf(c) + 1, n, 1), v = r.getValues(), con = {}; llena.forEach(x => con[x._f] = true);
    v.forEach((x, i) => { if (!con[i + 2]) return; const y = fn(String(x[0]).trim()); if (y !== null) x[0] = y; }); r.setNumberFormat('@').setValues(v); });
}
function revisar() {
  const m = [], E = leer_('Estudiantes'), D = leer_('Docentes'), visto = {}, cod = {};
  E.forEach(e => { if (!e['Código'] || !e.Curso) m.push('Estudiantes, fila ' + e._f + ': falta código o curso.'); if (cod[e['Código']]) m.push('Código de estudiante repetido: ' + e['Código']); cod[e['Código']] = 1;
    ['Clave estudiante', 'Clave acudiente'].forEach(c => { if (!e[c]) m.push('Estudiantes, fila ' + e._f + ': falta ' + c + '.'); else if (e[c].charAt(0) !== '#') { const k = e.Curso + normal_(e[c]); if (visto[k]) m.push('Clave repetida en el curso ' + e.Curso + ', fila ' + e._f + '.'); visto[k] = 1; } }); });
  const doc = {}; D.forEach(d => { const k = documento_(d.Documento); if (!k || !d.Clave || !d['Código']) m.push('Docentes, fila ' + d._f + ': falta código, documento o clave.'); if (doc[k]) m.push('Documento repetido en Docentes, fila ' + d._f + '.'); doc[k] = 1; if (['docente', 'coordinacion', 'refrigerios'].indexOf(rol_(d.Rol)) < 0) m.push('Docentes, fila ' + d._f + ': rol no reconocido.'); });
  avisa_(m.length ? m.slice(0, 25).join('\n') : 'Todo en orden: ' + E.length + ' estudiantes y ' + D.length + ' accesos de docentes.');
}
function terminarAvisos() { const h = hoja_('Avisos'), c = cabeza_(h).indexOf('Fin') + 1, ya = new Date().toISOString(); leer_('Avisos').forEach(a => { if (a.Fin > ya) h.getRange(a._f, c).setValue(ya); }); CacheService.getScriptCache().remove('publico'); avisa_('Avisos terminados.'); }
function avisa_(t) { console.log(t); try { SpreadsheetApp.getUi().alert(t); } catch (e) { } }

/* ================= Entrada de la app ================= */
function doGet() { return sale_(seguro_(() => publico_())); }
function doPost(e) {
  return sale_(seguro_(() => {
    let q; try { q = JSON.parse(e.postData.contents); } catch (x) { falla_('Solicitud no válida.'); }
    const f = Object.prototype.hasOwnProperty.call(ACCIONES, q.a) ? ACCIONES[q.a] : null; if (!f) falla_('Acción no reconocida.');
    return f(q);
  }));
}
function seguro_(f) { try { return Object.assign({ ok: true }, f()); } catch (x) { if (x && x.propio) return { ok: false, e: x.message, c: x.codigo || '' }; console.error(x && x.stack || x); return { ok: false, e: 'El servidor tuvo un problema. Intenta de nuevo.' }; } }
function sale_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function falla_(m, c) { const e = new Error(m); e.propio = true; e.codigo = c; throw e; }

const ACCIONES = {
  publico: () => publico_(),
  entrarFamilia: q => {
    const curso = txt_(q.curso, 6), k = normal_(q.clave), lim = 'f' + curso; if (!curso || k.length < 4) falla_('Escribe el curso y la clave.'); frena_(lim, 40);
    for (const e of leer_('Estudiantes')) { if (e.Curso !== curso || !activo_(e)) continue; const r = ['Clave estudiante', 'Clave acudiente'].filter(c => e[c] && igual_(k, e[c], true))[0];
      if (r) { const rol = r === 'Clave acudiente' ? 'acudiente' : 'estudiante'; return { t: ficha_(rol, e['Código'], e[r], +ajuste_('Días de sesión de familias', 7) * 24), rol: rol, nombre: e.Nombres + ' ' + e.Apellidos, curso: e.Curso }; } }
    suma_(lim); falla_('El curso o la clave no coinciden.');
  },
  entrarDocente: q => {
    const doc = documento_(q.doc), k = String(q.clave || '').trim(), lim = 'd' + doc; if (!doc || !k) falla_('Escribe el documento y la clave.'); frena_(lim, 6);
    const d = leer_('Docentes').filter(x => documento_(x.Documento) === doc && activo_(x))[0];
    if (!d || !d.Clave || !igual_(k, d.Clave, false)) { suma_(lim); falla_('El documento o la clave no coinciden.'); }
    CacheService.getScriptCache().remove('x' + lim);
    const rol = rol_(d.Rol); return { t: ficha_(rol, d['Código'], d.Clave, +ajuste_('Horas de sesión de docentes', 12)), rol: rol, nombre: d.Nombre, horario: d['Nombre en el horario'], protegida: d.Clave.charAt(0) === '#' };
  },
  cambiarClave: q => {
    const y = quien_(q, ['docente', 'coordinacion']), n = String(q.nueva || '').trim(); frena_('c' + y.cod, 6); if (!igual_(String(q.actual || '').trim(), y.fila.Clave, false)) { suma_('c' + y.cod); falla_('La clave actual no coincide.'); }
    if (n.length < 8) falla_('La clave nueva debe tener al menos 8 caracteres.'); const h = hoja_('Docentes'), c = cifra_(n); h.getRange(y.fila._f, cabeza_(h).indexOf('Clave') + 1).setNumberFormat('@').setValue(c);
    return { t: ficha_(y.rol, y.cod, c, +ajuste_('Horas de sesión de docentes', 12)) };
  },

  /* --- Familias: solo lo suyo --- */
  misDatos: q => {
    const y = quien_(q, ['estudiante', 'acudiente']), e = y.fila, mio = x => x['Código'] === e['Código'];
    const cit = leer_('Citaciones').filter(c => mio(c) && c.Estado !== 'Cancelada'), mot = cit.length ? leer_('Motivos') : [];
    if (y.rol === 'acudiente') { const h = hoja_('Citaciones'), col = cabeza_(h).indexOf('Visto por acudiente') + 1; cit.forEach(c => { if (!c['Visto por acudiente'] && c.Estado === 'Activa') { c['Visto por acudiente'] = ahora_(); h.getRange(c._f, col).setNumberFormat('@').setValue(c['Visto por acudiente']); } }); }
    return { nombre: e.Nombres + ' ' + e.Apellidos, curso: e.Curso, clases: leer_('Asistencia').filter(a => a.Curso === e.Curso).length,
      novedades: leer_('Novedades').filter(mio).map(n => ({ f: iso_(n.Fecha), e: n.Estado, h: n.Horas, m: n.Asignatura, d: n.Docente })).sort((a, b) => b.f.localeCompare(a.f)).slice(0, 200),
      citas: cit.map(c => ({ f: iso_(c.Fecha), h: c.Hora, l: c.Lugar, e: c.Estado, v: c['Visto por acudiente'], m: mot.filter(m => m.ID === c.ID).map(m => ({ d: m.Docente, t: m.Tema, x: m['Mensaje para la familia'] })) })).sort((a, b) => b.f.localeCompare(a.f)) };
  },

  /* --- Docentes: asistencia --- */
  lista: q => {
    quien_(q, ['docente', 'coordinacion']); const curso = txt_(q.curso, 6), f = fecha_(q.fecha), id = f + '_' + curso + '_' + (+q.hora || 1), hoy = hoy_();
    const E = leer_('Estudiantes').filter(e => e.Curso === curso && activo_(e)).map(e => ({ c: e['Código'], n: e.Apellidos + ' ' + e.Nombres })).sort((a, b) => a.n.localeCompare(b.n));
    const reg = leer_('Asistencia').filter(a => a.ID === id)[0], N = leer_('Novedades').filter(n => n.Curso === curso && iso_(n.Fecha) === f), marcas = {}, antes = {}, cita = {};
    N.forEach(n => { if (n.ID === id) marcas[n['Código']] = n.Estado; else (antes[n['Código']] = antes[n['Código']] || []).push({ e: n.Estado, h: n.Horas }); });
    leer_('Citaciones').forEach(c => { if (c.Curso === curso && c.Estado === 'Activa' && iso_(c.Fecha) >= hoy) cita[c['Código']] = { f: iso_(c.Fecha), h: c.Hora, d: c.Docentes }; });
    return { est: E, marcas: marcas, antes: antes, citas: cita, reg: reg ? { d: reg.Docente, g: reg.Guardado } : null };
  },
  guardarAsistencia: q => {
    const y = quien_(q, ['docente', 'coordinacion']), curso = txt_(q.curso, 6), f = fecha_(q.fecha), horas = (q.horas || []).map(Number).filter(h => h >= 1 && h <= 6).slice(0, 6); if (!horas.length) falla_('Falta la hora de clase.');
    if (f > hoy_()) falla_('No se puede registrar asistencia de una fecha futura.');
    const E = {}; leer_('Estudiantes').forEach(e => { if (e.Curso === curso && activo_(e)) E[e['Código']] = e.Apellidos + ' ' + e.Nombres; }); if (!Object.keys(E).length) falla_('Ese curso no tiene estudiantes en la hoja.');
    const id = f + '_' + curso + '_' + horas[0], mat = txt_(q.asignatura, 40), nov = Object.keys(q.marcas || {}).filter(c => E[c] && ESTADOS[q.marcas[c]]);
    return candado_(() => {
      const ant = leer_('Asistencia').filter(a => a.ID === id)[0]; if (ant && ant['Cód. docente'] !== y.cod && y.rol !== 'coordinacion' && !q.forzar) falla_('Esta clase ya la registró ' + ant.Docente + '. ¿Quieres reemplazar su registro?', 'existe');
      borra_('Asistencia', id); borra_('Novedades', id);
      pon_('Asistencia', [{ ID: id, Fecha: f, Curso: curso, Horas: horas.join(' y '), Asignatura: mat, Docente: y.nombre, 'Cód. docente': y.cod, Total: Object.keys(E).length, Faltas: nov.filter(c => q.marcas[c] === 'N').length, Guardado: ahora_() }]);
      pon_('Novedades', nov.map(c => ({ ID: id, Fecha: f, Curso: curso, 'Código': c, Estudiante: E[c], Estado: ESTADOS[q.marcas[c]], Horas: horas.join(' y '), Asignatura: mat, Docente: y.nombre })));
      return { novedades: nov.length, total: Object.keys(E).length };
    });
  },
  reporte: q => {
    quien_(q, ['docente', 'coordinacion']); const curso = txt_(q.curso, 6), R = {}, d = fecha_(q.desde), h = fecha_(q.hasta), en = x => x.Curso === curso && iso_(x.Fecha) >= d && iso_(x.Fecha) <= h;
    leer_('Estudiantes').forEach(e => { if (e.Curso === curso && activo_(e)) R[e['Código']] = { c: e['Código'], n: e.Apellidos + ' ' + e.Nombres, N: 0, T: 0, E: 0, U: 0, dias: {} }; });
    leer_('Novedades').filter(en).forEach(n => { const r = R[n['Código']]; if (!r) return; if (n.Estado === 'No asiste') { r.N++; r.dias[iso_(n.Fecha)] = 1; } if (/Retardo/.test(n.Estado)) r.T++; if (/niforme/.test(n.Estado)) r.U++; if (n.Estado === 'Evasión') r.E++; });
    return { clases: leer_('Asistencia').filter(en).length, est: Object.keys(R).map(k => { R[k].dias = Object.keys(R[k].dias).length; return R[k]; }).sort((a, b) => b.N - a.N || b.E - a.E || b.T - a.T || a.n.localeCompare(b.n)) };
  },

  /* --- Docentes: citaciones --- */
  citaciones: q => {
    const y = quien_(q, ['docente', 'coordinacion']), lim = Utilities.formatDate(new Date(Date.now() - 45 * 864e5), ZONA, 'yyyy-MM-dd'), M = leer_('Motivos'), E = {}; leer_('Estudiantes').forEach(e => E[e['Código']] = e);
    return { yo: y.cod, citas: leer_('Citaciones').filter(c => iso_(c.Fecha) >= lim).map(c => { const e = E[c['Código']] || {}, m = M.filter(x => x.ID === c.ID); return { id: c.ID, cu: c.Curso, c: c['Código'], n: c.Estudiante, f: iso_(c.Fecha), h: c.Hora, l: c.Lugar, e: c.Estado, v: c['Visto por acudiente'], a: e.Acudiente || '', tel: e['Teléfono acudiente'] || '', m: m.map(x => ({ c: x['Cód. docente'], d: x.Docente, t: x.Tema, x: x['Mensaje para la familia'], i: x['Nota interna'] })) }; }).sort((a, b) => a.f.localeCompare(b.f) || a.h.localeCompare(b.h)) };
  },
  estudiantes: q => { quien_(q, ['docente', 'coordinacion']); const curso = txt_(q.curso, 6); return { est: leer_('Estudiantes').filter(e => e.Curso === curso && activo_(e)).map(e => ({ c: e['Código'], n: e.Apellidos + ' ' + e.Nombres })).sort((a, b) => a.n.localeCompare(b.n)), lugar: ajuste_('Lugar de citaciones', 'Sala de atención a padres') }; },
  citar: q => {
    const y = quien_(q, ['docente', 'coordinacion']), e = leer_('Estudiantes').filter(x => x['Código'] === q.est && activo_(x))[0]; if (!e) falla_('Elige un estudiante.');
    const f = fecha_(q.fecha), h = String(q.hora || ''); if (f < hoy_()) falla_('La fecha de la citación ya pasó.'); if (!/^\d{2}:\d{2}$/.test(h)) falla_('Escribe la hora de la citación.'); const m = motivo_(q);
    return candado_(() => {
      const otra = leer_('Citaciones').filter(c => c['Código'] === e['Código'] && c.Estado === 'Activa' && iso_(c.Fecha) >= hoy_())[0]; if (otra && !q.forzar) falla_('Ya está citado el ' + iso_(otra.Fecha) + ' a las ' + otra.Hora + ' por ' + otra.Docentes + '. Puedes sumarte a esa citación.', 'existe:' + otra.ID);
      const id = 'C' + Utilities.formatDate(new Date(), ZONA, 'yyMMddHHmmss') + azarHex_().slice(0, 3); pon_('Citaciones', [{ ID: id, Creada: ahora_(), Curso: e.Curso, 'Código': e['Código'], Estudiante: e.Apellidos + ' ' + e.Nombres, Fecha: f, Hora: h, Lugar: txt_(q.lugar, 80), Estado: 'Activa', Docentes: y.nombre }]); ponMotivo_(id, y, m); return { id: id };
    });
  },
  sumarse: q => {
    const y = quien_(q, ['docente', 'coordinacion']), m = motivo_(q);
    return candado_(() => { const c = cita_(q.id); if (c.Estado !== 'Activa') falla_('Esa citación ya se cerró.'); if (leer_('Motivos').some(x => x.ID === c.ID && x['Cód. docente'] === y.cod)) falla_('Ya haces parte de esta citación.'); ponMotivo_(c.ID, y, m); const h = hoja_('Citaciones'), k = cabeza_(h); h.getRange(c._f, k.indexOf('Docentes') + 1).setValue(txt_(c.Docentes + ', ' + y.nombre, 400)); h.getRange(c._f, k.indexOf('Visto por acudiente') + 1).setValue(''); return {}; });
  },
  cerrarCita: q => {
    const y = quien_(q, ['docente', 'coordinacion']); if (['Asistió', 'No asistió', 'Cancelada'].indexOf(q.estado) < 0) falla_('Estado no reconocido.');
    return candado_(() => { const c = cita_(q.id), M = leer_('Motivos').filter(x => x.ID === c.ID); if (y.rol !== 'coordinacion' && !M.some(x => x['Cód. docente'] === y.cod)) falla_('Solo pueden cerrarla quienes citaron o coordinación.'); if (q.estado === 'Cancelada' && y.rol !== 'coordinacion' && M[0]['Cód. docente'] !== y.cod) falla_('Solo puede cancelarla quien la creó o coordinación.');
      const h = hoja_('Citaciones'), k = cabeza_(h); h.getRange(c._f, k.indexOf('Estado') + 1).setValue(q.estado); h.getRange(c._f, k.indexOf('Cerrada por') + 1).setValue(txt_(y.nombre + ', ' + ahora_(), 120)); return {}; });
  },

  /* --- Refrigerios --- */
  avisar: q => {
    const y = refri_(q), min = Math.max(5, Math.min(360, +q.minutos || 0)); if (!+q.minutos) falla_('Elige cuánto dura el aviso.'); const g = (q.grupos || []).map(String).filter(x => /^(8|9|10|11)$/.test(x)), ini = new Date(), id = 'A' + ini.getTime();
    return candado_(() => { pon_('Avisos', [{ ID: id, Grupo: g.length && g.length < 4 ? g.join(',') : 'todos', Mensaje: txt_(q.mensaje, 160), Autor: txt_(q.autor, 60) || y.nombre, Inicio: ini.toISOString(), Fin: new Date(ini.getTime() + min * 6e4).toISOString(), 'Dispositivos avisados': '' }]); CacheService.getScriptCache().remove('publico'); return { id: id }; });
  },
  empujar: q => { refri_(q); return empuja_(String(q.id)); },
  terminarAviso: q => { refri_(q); const a = leer_('Avisos').filter(x => x.ID === q.id)[0]; if (!a) falla_('No se encontró el aviso.'); const h = hoja_('Avisos'); h.getRange(a._f, cabeza_(h).indexOf('Fin') + 1).setValue(new Date().toISOString()); CacheService.getScriptCache().remove('publico'); return {}; },
  suscribir: q => {
    const u = String(q.endpoint || ''); if (u.length > 1200 || !/^https:\/\/([a-z0-9-]+\.)*(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//.test(u)) falla_('Este navegador no permite recibir avisos.'); const c = /^\d{3,4}$/.test(String(q.curso || '')) ? String(q.curso) : '';
    return candado_(() => { const D = leer_('Dispositivos'), x = D.filter(d => d.Endpoint === u)[0]; if (x) { const h = hoja_('Dispositivos'); h.getRange(x._f, cabeza_(h).indexOf('Curso') + 1).setNumberFormat('@').setValue(c); } else { if (D.length >= 3000) falla_('Se alcanzó el máximo de dispositivos.'); pon_('Dispositivos', [{ Endpoint: u, Curso: c, Creado: ahora_() }]); } return {}; });
  },
  desuscribir: q => candado_(() => { borra_('Dispositivos', String(q.endpoint || '')); return {}; })
};

function publico_() {
  const k = CacheService.getScriptCache(), g = k.get('publico'), ya = new Date().toISOString(); let A;
  if (g) A = JSON.parse(g); else { A = leer_('Avisos').filter(a => a.Fin > ya).map(a => ({ id: a.ID, g: a.Grupo, x: a.Mensaje, d: a.Autor, i: a.Inicio, f: a.Fin })); k.put('publico', JSON.stringify(A), 120); }
  return { avisos: A.filter(a => a.f > ya), vapid: PropertiesService.getScriptProperties().getProperty('VAPID_PUB') || '', hora: ya };
}
/* Pueden avisar: la clave de refrigerios, coordinación, o un docente que además escriba la clave de refrigerios */
function refri_(q) {
  const y = quien_(q, ['refrigerios', 'coordinacion', 'docente']); if (y.rol !== 'docente') return y; frena_('r' + y.cod, 6);
  if (!leer_('Docentes').some(d => rol_(d.Rol) === 'refrigerios' && activo_(d) && d.Clave && igual_(String(q.claveRefri || '').trim(), d.Clave, false))) { suma_('r' + y.cod); falla_('La clave de refrigerios no coincide.', 'claveRefri'); } return y;
}
function motivo_(q) { const x = txt_(q.mensaje, 400); if (!x) falla_('Escribe el mensaje para la familia.'); return { t: TEMAS.indexOf(q.tema) >= 0 ? q.tema : 'Otro', x: x, i: txt_(q.interna, 400) }; }
function ponMotivo_(id, y, m) { pon_('Motivos', [{ ID: id, 'Cód. docente': y.cod, Docente: y.nombre, Tema: m.t, 'Mensaje para la familia': m.x, 'Nota interna': m.i, Creado: ahora_() }]); }
function cita_(id) { const c = leer_('Citaciones').filter(x => x.ID === String(id))[0]; if (!c) falla_('No se encontró la citación.'); return c; }

/* ================= Notificaciones (Web Push sin contenido, firmado con VAPID) ================= */
function empuja_(id) {
  const a = leer_('Avisos').filter(x => x.ID === id)[0]; if (!a) falla_('No se encontró el aviso.'); if (a['Dispositivos avisados'] !== '') return { n: +a['Dispositivos avisados'] || 0 };
  const h = hoja_('Avisos'), col = cabeza_(h).indexOf('Dispositivos avisados') + 1; h.getRange(a._f, col).setValue('0');
  const g = a.Grupo === 'todos' ? null : a.Grupo.split(','), D = leer_('Dispositivos').filter(d => !g || !d.Curso || g.indexOf(String(Math.floor(+d.Curso / 100))) >= 0), pub = PropertiesService.getScriptProperties().getProperty('VAPID_PUB'), ttl = String(Math.max(60, Math.min(3600, Math.round((new Date(a.Fin) - Date.now()) / 1000)))), muertos = []; let n = 0;
  for (let i = 0; i < D.length; i += 100) {
    const L = D.slice(i, i + 100), pide = d => ({ url: d.Endpoint, method: 'post', payload: '', muteHttpExceptions: true, headers: { TTL: ttl, Urgency: 'high', Authorization: 'vapid t=' + jwt_(d.Endpoint.match(/^https:\/\/[^\/]+/)[0]) + ', k=' + pub } }); let R;
    try { R = UrlFetchApp.fetchAll(L.map(pide)); } catch (e) { R = L.map(d => { try { return UrlFetchApp.fetch(d.Endpoint, pide(d)); } catch (x) { return null; } }); }
    R.forEach((r, j) => { const c = r ? r.getResponseCode() : 0; if (c >= 200 && c < 300) n++; else if (c === 404 || c === 410) muertos.push(L[j].Endpoint); else console.log('Aviso no entregado: ' + c); });
  }
  if (muertos.length) candado_(() => muertos.forEach(u => borra_('Dispositivos', u))); h.getRange(a._f, col).setValue(String(n)); return { n: n };
}
function jwt_(aud) {
  const c = CacheService.getScriptCache(), k = 'jwt' + aud, g = c.get(k); if (g) return g; const p = PropertiesService.getScriptProperties(), b = o => b64_(Utilities.newBlob(JSON.stringify(o)).getBytes());
  const s = b({ typ: 'JWT', alg: 'ES256' }) + '.' + b({ aud: aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: APP }), t = s + '.' + P256.firma(hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s)), p.getProperty('VAPID_D'), azarHex_()); c.put(k, t, 21600); return t;
}
/* Curva P-256 con BigInt: Apps Script no trae esta firma */
const P256 = (() => {
  const B = BigInt, h = x => B('0x' + x), O = B(0), I = B(1), P = h('ffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), N = h('ffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'), G = [h('6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), h('4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
  const m = (a, p) => { const r = a % p; return r < O ? r + p : r; }, inv = (a, p) => { let r = p, s = m(a, p), t = O, u = I; while (s > O) { const q = r / s; const x = r - q * s; r = s; s = x; const y = t - q * u; t = u; u = y; } return m(t, p); };
  const sum = (a, b) => { if (!a) return b; if (!b) return a; let l; if (a[0] === b[0]) { if (a[1] !== b[1]) return null; l = m((B(3) * a[0] * a[0] - B(3)) * inv(B(2) * a[1], P), P); } else l = m((b[1] - a[1]) * inv(b[0] - a[0], P), P); const x = m(l * l - a[0] - b[0], P); return [x, m(l * (a[0] - x) - a[1], P)]; };
  const por = k => { let r = null, a = G; while (k > O) { if (k % B(2) === I) r = sum(r, a); a = sum(a, a); k = k / B(2); } return r; }, t = x => ('0'.repeat(64) + x.toString(16)).slice(-64), by = x => { const r = []; for (let i = 0; i < x.length; i += 2) { const v = parseInt(x.substr(i, 2), 16); r.push(v > 127 ? v - 256 : v); } return r; };
  return { privada: a => t(m(h(a), N - I) + I), publica: d => { const q = por(h(d)); return b64_(by('04' + t(q[0]) + t(q[1]))); },
    firma: (z, d, az) => { const k = m(h(az), N - I) + I, r = m(por(k)[0], N), s = m(inv(k, N) * (h(z) + r * h(d)), N); return b64_(by(t(r) + t(s))); } };
})();

/* ================= Sesiones y claves ================= */
function secreto_() { const s = PropertiesService.getScriptProperties().getProperty('SECRETO'); if (!s) falla_('Falta ejecutar la función instalar.'); return s; }
function hmac_(x) { return b64_(Utilities.computeHmacSha256Signature(String(x), secreto_(), Utilities.Charset.UTF_8)); }
function ficha_(rol, cod, clave, horas) { const c = b64_(Utilities.newBlob(JSON.stringify([rol, cod, Date.now() + horas * 36e5, hmac_('v' + clave).slice(0, 12)])).getBytes()); return c + '.' + hmac_('t' + c); }
function quien_(q, roles) {
  const t = String(q.t || '').split('.'), sale = () => falla_('Tu sesión terminó. Ingresa de nuevo.', 'sesion'); if (t.length !== 2 || hmac_('t' + t[0]) !== t[1]) sale();
  const d = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(t[0] + '==='.slice((t[0].length + 3) % 4))).getDataAsString()), fam = d[0] === 'estudiante' || d[0] === 'acudiente'; if (d[2] < Date.now()) sale(); if (roles.indexOf(d[0]) < 0) falla_('Tu perfil no permite esta acción.');
  const f = leer_(fam ? 'Estudiantes' : 'Docentes').filter(x => x['Código'] === d[1] && activo_(x))[0]; if (!f) sale(); const cl = fam ? f['Clave ' + d[0]] : f.Clave; if (hmac_('v' + cl).slice(0, 12) !== d[3] || (!fam && rol_(f.Rol) !== d[0])) sale();
  return { rol: d[0], cod: d[1], fila: f, nombre: fam ? f.Nombres : f.Nombre };
}
function cifra_(c) { const s = azarHex_().slice(0, 12); return '#' + s + '#' + hmac_('k' + s + c); }
function igual_(c, g, norm) { if (g.charAt(0) === '#') { const p = g.split('#'); return hmac_('k' + p[1] + c) === p[2]; } return hmac_('i' + c) === hmac_('i' + (norm ? normal_(g) : g)); }
function normal_(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function documento_(d) { return String(d || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function rol_(r) { return String(r || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
function activo_(x) { return !/^(retirad|inactiv)/i.test(x.Estado || ''); }
function claveNueva_() { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', h = azarHex_(); let r = ''; for (let i = 0; i < 8; i++) r += (i === 4 ? '-' : '') + L.charAt(parseInt(h.substr(i * 4, 4), 16) % L.length); return r; }
function frena_(k, max) { if (+(CacheService.getScriptCache().get('x' + k) || 0) >= max) falla_('Demasiados intentos. Espera 15 minutos y vuelve a probar.'); }
function suma_(k) { const c = CacheService.getScriptCache(); c.put('x' + k, String(+(c.get('x' + k) || 0) + 1), 900); }

/* ================= Hoja ================= */
function hoja_(n) { const l = SpreadsheetApp.getActiveSpreadsheet(); let h = l.getSheetByName(n); if (!h) { h = l.insertSheet(n); h.getRange(1, 1, 1, TABLAS[n].length).setValues([TABLAS[n]]).setFontWeight('bold'); h.setFrozenRows(1); } return h; }
function cabeza_(h) { return h.getRange(1, 1, 1, h.getLastColumn()).getValues()[0].map(x => String(x).trim()); }
function leer_(n) { const h = hoja_(n), u = h.getLastRow(); if (u < 2) return []; const v = h.getRange(1, 1, u, h.getLastColumn()).getValues(), c = v[0].map(x => String(x).trim()), o = []; for (let i = 1; i < v.length; i++) { if (v[i].every(x => x === '')) continue; const r = { _f: i + 1 }; c.forEach((k, j) => { const x = v[i][j]; r[k] = x instanceof Date ? (k === 'Hora' ? Utilities.formatDate(x, ZONA, 'HH:mm') : Utilities.formatDate(x, ZONA, 'yyyy-MM-dd')) : String(x).trim(); }); o.push(r); } return o; }
function pon_(n, filas) { if (!filas.length) return; const h = hoja_(n), c = cabeza_(h), u = h.getLastRow() + 1; h.getRange(u, 1, filas.length, c.length).setNumberFormat('@').setValues(filas.map(f => c.map(k => f[k] === undefined ? '' : String(f[k])))); }
function borra_(n, id) { const h = hoja_(n), u = h.getLastRow(); if (u < 2 || !id) return; const v = h.getRange(2, 1, u - 1, 1).getValues(); let i = v.length - 1; while (i >= 0) { if (String(v[i][0]) !== id) { i--; continue; } let j = i; while (j > 0 && String(v[j - 1][0]) === id) j--; if (h.getMaxRows() - (i - j + 1) < 2) h.insertRowAfter(h.getMaxRows()); h.deleteRows(j + 2, i - j + 1); i = j - 1; } }
function ajuste_(k, d) { const a = leer_('Ajustes').filter(x => x.Ajuste === k)[0]; return a && a.Valor !== '' ? a.Valor : d; }
function candado_(f) { const l = LockService.getScriptLock(); if (!l.tryLock(20000)) falla_('Hay muchas personas guardando a la vez. Intenta de nuevo en unos segundos.'); try { const r = f(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); } }

/* ================= Utilidades ================= */
function txt_(x, n) { const s = String(x === undefined || x === null ? '' : x).replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n); return /^[=+\-@]/.test(s) ? "'" + s : s; } // evita que un texto se vuelva fórmula
function iso_(x) { const m = String(x).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) : String(x).slice(0, 10); }
function fecha_(x) { const s = String(x || ''); if (!/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s)) falla_('La fecha no es válida.'); return s; }
function hoy_() { return Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd'); }
function ahora_() { return Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH:mm'); }
function b64_(b) { return Utilities.base64EncodeWebSafe(b).replace(/=+$/, ''); }
function hex_(b) { return b.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join(''); }
function azarHex_() { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now())); }
