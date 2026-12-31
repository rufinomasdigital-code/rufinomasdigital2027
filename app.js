{
/* ===== Ajustes que se pueden cambiar ===== */
const HOJA = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQHV5_YshqpsHYpznOcVbIJKqXV9dmayfJblTvQKlASTqOF0DNL4r8exJ_DryOsdd__UBgSYAKtzI-6/'; // hoja de horarios publicada en la web
const PROXIMO = '1780361051';   // número (gid) de la pestaña «Próximo»
const CALENDARIO = 'kpe2shfgplpu1vv1fkqh97knvc@group.calendar.google.com'; // calendario público «CRONOGRAMA RUFINO sede A JT»
const CADA = 5;                 // minutos entre lecturas mientras la app está abierta
const COL = { 'C. Naturales':'#bfe6a4', 'Química':'#7ccf86', 'Física':'#74cfc2', 'Matemáticas':'#8db6fa', 'Castellano':'#f7aaa6', 'Inglés':'#ea7f7c',
  'Sociales':'#ffe169', 'Ética':'#fff2b0', 'Religión':'#f3e08c', 'Filosofía':'#f9cb52', 'Economía':'#e5b534', 'Artes':'#dedee2', 'EduFísica':'#bfc1c9', 'Tecnología':'#ceb3f0' };
const ENLACES = [
  ['Documentos', [['Manual de Convivencia y SIEE 2025','https://drive.google.com/file/d/1Xt_BoKswd8VqieFoxptSRGgH_h2Fiqrl/view'],['Directorio de Protocolos 6.0','https://drive.google.com/file/d/1gduQEFeNt2MQHbNNuh7XEyzm9eCWBdW5/view'],['Protocolos de Atención Integral','https://drive.google.com/file/d/1MaRF5Sme4MROxmkNml9QyeD6wOQ6c7ok/view'],['Horario Media Técnica 2026','https://internoredpedu-my.sharepoint.com/:x:/g/personal/caaguirre_educacionbogota_edu_co/IQAvEeXQ9x5BTZeUfWsaRqTLATnsDNVRga_juyHtZx8WjNU?e=RmoD1V'],['Planes de estudio','https://drive.google.com/drive/folders/1Lfei5kLCCLweKYF7FK1XW2MX23KBKMD0'],['Comunicados rectorales 2026','https://drive.google.com/drive/folders/1wjq8BxnLf1Oi8TEuCdA_k98fITkL6mzW']]],
  ['Canales del colegio', [['WhatsApp','https://whatsapp.com/channel/0029VaKwPW9F6smsuGOSfX2T'],['Telegram','https://t.me/RufinoMasDigital'],['Facebook','https://www.facebook.com/RufinoDigital/'],['Instagram','https://www.instagram.com/rufinomasdigital/'],['YouTube','https://www.youtube.com/channel/UCeTThytDrclPNdwzYXqW4hw'],['X','https://twitter.com/Rufinodigital'],['Página actual','https://rufinomasdigital.wixsite.com/rufinomasdigital']]]];
/* ========================================= */

const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DIA = ['Lunes','Martes','Miércoles','Jueves','Viernes'], HOR = [['12:30','13:25'],['13:25','14:20'],['14:20','15:15'],['15:15','16:10'],['16:40','17:35'],['17:35','18:30']];
const IC = { colegio:'<path d="M3 10l9-6 9 6v10H3zM9 20v-6h6v6"/>', hoy:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', horarios:'<path d="M3 5h18v15H3zM3 10h18M9 10v10M15 10v10"/>', calendario:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15h3"/>', actividades:'<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>' };
const TAB = { colegio:'Colegio', hoy:'Hoy', horarios:'Horarios', calendario:'Calendario', actividades:'Actividades' }; // orden del menú
const lee = (k, d) => { try { return JSON.parse(localStorage.getItem('rmd-' + k)) ?? d; } catch { return d; } }, pon = (k, v) => { try { localStorage.setItem('rmd-' + k, JSON.stringify(v)); } catch {} };
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const fd = (s, o = { weekday:'long', day:'numeric', month:'long' }) => new Date(s + 'T12:00').toLocaleDateString('es-CO', o), may = x => x[0].toUpperCase() + x.slice(1);
const sem = f => { const d = new Date(f + 'T12:00').getDay(); return d > 0 && d < 6 ? d - 1 : -1; };
const min = t => t.split(':').reduce((a, b) => a * 60 + +b, 0), horaYa = () => { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(), i = HOR.findIndex(h => m < min(h[1])); return i < 0 ? 0 : i; };
const opt = (l, s) => l.map(x => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(a)}"${String(a) === String(s) ? ' selected' : ''}>${esc(b)}</option>`; }).join('');
const NM = m => m === 'EduFísica' ? 'Educación Física' : m, colO = t => /^Reunión de área/.test(t) ? '#fff' : /Refrigerios/.test(t) ? '#c2ff3d' : '#ffb35c';
const hace = t => { if (!t) return ''; const m = Math.round((Date.now() - new Date(t)) / 6e4); return m < 2 ? 'hace un momento' : m < 60 ? `hace ${m} minutos` : 'el ' + new Date(t).toLocaleString('es-CO', { day:'numeric', month:'short', hour:'numeric', minute:'2-digit' }); };

let H, NOVS = lee('nov', {}), lectura = lee('lectura', null), leyendo = false, falla = false, instalar = null, ACT = null;
const S = { fd: iso(), h: horaYa(), quien: 'todos', actc: 'todos', cal: 'MONTH', modo: 'tabla', solo: false, tipo: 'curso', que: '', ...lee('vista2', {}) };
const guarda = () => pon('vista2', { quien: S.quien, actc: S.actc, modo: S.modo, tipo: S.tipo, que: S.que });
const vista = () => { const v = location.hash.slice(1); return TAB[v] || v === 'cuenta' ? v : 'hoy'; };
const cursos = () => [...new Set(H.clases.map(c => c[0]))].sort((a, b) => a - b);

function jornada(f) { const w = sem(f), n = NOVS[f], l = []; if (w < 0) return { w, n, l }; const hay = n && !n.especial;
  for (const c of new Set([...cursos(), ...Object.keys(hay ? n.cursos : {})])) for (let h = 0; h < 6; h++) { const b = H.clases.find(k => k[0] === c && k[1] === w * 6 + h);
    if (!hay || !n.cursos[c]) { if (b) l.push({ c, h, b, mat: b[3], docs: [b[2]], sal: b[4], t: null }); continue; }
    const d = n.cursos[c][h], t = NOV.difiere(d, b); if (!d) { if (b) l.push({ c, h, b, t: 'sinclase', docs: [] }); continue; }
    l.push({ c, h, b, mat: d.mat, docs: d.docs || (d.doc ? [d.doc] : []), sal: d.sal, nota: d.nota, t }); }
  return { w, n, l: n?.especial ? [] : l }; }

const nota = t => !t ? '' : t.length < 70 ? `<span>${esc(t)}</span>` : `<details><summary>${esc(t.slice(0, 48))}…</summary>${esc(t)}</details>`;
function bloque(x, o = {}) { const nv = x.t && x.t !== 'nota', q = x.b, col = x.t === 'sinclase' ? '#fff' : COL[x.mat] || '#ffb35c';
  return `<div class="bl${nv ? ' nv' : ''}" style="background:${col}">${o.cn ? `<b class="cn">${esc(x.c)}</b>` : ''}${nv ? `<span class="tag">${x.t === 'sinclase' ? 'Cancelada' : x.t === 'actividad' ? 'Actividad' : 'Cambio'}</span>` : x.t === 'nota' ? '<span class="tag n">Indicación</span>' : ''}<strong>${esc(x.t === 'sinclase' ? 'Sin clase' : x.mat ? NM(x.mat) : 'Actividad especial')}</strong>${x.docs?.length ? `<span>${esc(x.docs.join(' y '))}</span>` : ''}${x.sal ? `<span>${esc(x.sal)}</span>` : ''}${o.corto && x.nota ? `<span>${esc(x.nota.slice(0, 40))}${x.nota.length > 40 ? '…' : ''}</span>` : nota(x.nota)}${nv && q ? `<span class="antes">Antes: ${esc(NM(q[3]))}, ${esc(q[2])}${o.corto ? '' : ', ' + esc(q[4])}</span>` : ''}</div>`; }
const otro = t => t === 'x' ? '<span class="soft">No disponible</span>' : `<div class="bl" style="background:${colO(t)}"><strong>${esc(t)}</strong></div>`;

/* Todos los cursos: cada fila es un curso y al frente van sus seis horas. Las horas seguidas iguales se unen, menos en el descanso. */
function tabla(L, esH) { const ya = esH ? HOR.findIndex(h => { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); return m >= min(h[0]) && m < min(h[1]); }) : -1, id = x => x ? [x.mat, x.docs, x.sal, x.nota, x.t, x.b?.slice(2)].join('|') : '';
  const cab = g => `<tr class="cab"><th class="n">${g}.º</th>${HOR.map((h, i) => `<th class="${i === ya ? 'ya' : ''}${i === 4 ? ' des' : ''}">${i + 1}.ª<small>${h[0]}</small></th>`).join('')}</tr>`;
  const fila = k => { const f = HOR.map((_, h) => L.find(x => x.c === k && x.h === h)); let o = ''; for (let h = 0; h < 6;) { let n = 1; while (f[h] && h + n < 6 && h + n !== 4 && id(f[h + n]) === id(f[h])) n++; o += `<td class="p${h === 4 ? ' des' : ''}"${n > 1 ? ` colspan="${n}"` : ''}>${f[h] ? bloque(f[h], { corto: 1 }) : ''}</td>`; h += n; } return `<tr><th class="n" scope="row"><button data-a="quien" data-q="${esc(k)}" aria-label="Ver el curso ${esc(k)}">${esc(k)}</button></th>${o}</tr>`; };
  const cs = [...new Set(L.map(x => x.c))].sort((a, b) => a - b), gs = [...new Set(cs.map(c => Math.floor(c / 100)))];
  return cs.length ? `<div class="scroll"><table class="dia"><colgroup><col class="n">${'<col>'.repeat(6)}</colgroup>${gs.map(g => `<tbody>${cab(g)}${cs.filter(c => Math.floor(c / 100) === g).map(fila).join('')}</tbody>`).join('')}</table></div><p class="soft">Descanso de 16:10 a 16:40. Toca un curso para ver su detalle.</p>` : '<p>No hay novedades en esta fecha.</p>'; }

function vHoy() { const { w, n, l } = jornada(S.fd), hoy = iso(), esH = S.fd === hoy, camb = l.filter(x => x.t && x.t !== 'nota'), L = S.solo ? l.filter(x => x.t) : l, q = S.quien;
  const O = w < 0 || n?.especial ? [] : H.otros.filter(o => Math.floor(o[1] / 6) === w).map(o => [o[0], o[1] % 6, o[2]]), prox = Object.keys(NOVS).filter(f => f > hoy && f !== S.fd).sort()[0];
  let c = '';
  if (w < 0) c = '<p>Es fin de semana: no hay jornada.</p>';
  else if (n?.especial) c = `<div class="est c"><h3>${esc(n.titulo)}</h3><p>Ese día no hay horario regular de clases.</p></div>${n.avisos.map(a => `<div class="txt" style="padding:0">${esc(a)}</div>`).join('<hr style="width:100%;border:0;border-top:1px solid var(--line)">')}`;
  else if (q === 'todos' && S.modo === 'hora') { const m = L.filter(x => x.h === S.h), oc = new Set(l.filter(x => x.h === S.h).flatMap(x => x.docs)), re = {}; O.filter(o => o[1] === S.h && o[2] !== 'x' && !oc.has(o[0])).forEach(o => (re[o[2]] ??= []).push(o[0]));
    c = `<div class="horas" role="group" aria-label="Hora">${HOR.map((h, i) => `<button data-a="hora" data-i="${i}" aria-pressed="${i === S.h}">${i + 1}.ª<small>${h[0]}</small></button>`).join('')}</div>${[...new Set(m.map(x => Math.floor(x.c / 100)))].map(g => `<h3>Grado ${g}.º</h3><div class="gr">${m.filter(x => Math.floor(x.c / 100) === g).map(x => bloque(x, { cn: 1 })).join('')}</div>`).join('') || '<p>No hay novedades en esta hora.</p>'}${Object.keys(re).length ? `<h3>Reuniones y otras funciones</h3><div class="gr">${Object.entries(re).map(([k, v]) => `<div class="bl" style="background:${colO(k)}"><strong>${esc(k)}</strong><span>${esc(v.join(', '))}</span></div>`).join('')}</div>` : ''}`; }
  else if (q === 'todos') c = tabla(L, esH);
  else { const cur = cursos().includes(q); c = HOR.map((h, i) => { let b; if (cur) b = L.filter(x => x.c === q && x.h === i).map(x => bloque(x)).join('');
      else { const m = L.filter(x => x.h === i && x.docs.includes(q)), p = l.find(x => x.h === i && x.b?.[2] === q && !x.docs.includes(q)), o = O.find(o => o[0] === q && o[1] === i); b = m.map(x => bloque(x, { cn: 1 })).join('');
        if (!m.length && p) b = `<div class="bl nv" style="background:#fff"><span class="tag">Cambio</span><strong>Sin ${esc(p.c)}</strong><span>Antes: ${esc(NM(p.b[3]))}, ${esc(p.b[4])}</span></div>`; if (!b && o && !S.solo) b = otro(o[2]); }
      return b || !S.solo ? `<div class="hr"><b>${h[0]}<br><span class="soft">${h[1]}</span></b><div style="display:grid;gap:6px">${b || '<p class="soft" style="padding-top:9px">Libre</p>'}</div></div>` : ''; }).join('') || '<p>Sin novedades para esta selección.</p>'; }
  const ref = {}; O.filter(o => o[2] === 'Refrigerios').forEach(o => (ref[o[0]] ??= []).push(o[1]));
  const est = w < 0 ? '' : `<div class="est${camb.length || n?.especial ? ' c' : ''}" role="status"><b>${n?.especial ? 'Jornada especial' : camb.length ? `${camb.length} ${camb.length === 1 ? 'hora de clase cambia' : 'horas de clase cambian'} en ${new Set(camb.map(x => x.c)).size} cursos` : n ? 'Día publicado, sin cambios frente al horario general' : 'Sin novedades publicadas para esta fecha'}</b>${n ? '' : '<span class="soft">Se muestra el horario general.</span>'}<span class="soft">${leyendo ? 'Revisando novedades…' : falla ? `Sin conexión con la hoja del colegio. ${lectura ? 'Última revisión: ' + hace(lectura) + '.' : ''}` : lectura ? 'Revisado ' + hace(lectura) + '.' : ''}</span>${prox ? `<button class="lk" data-a="fd" data-f="${prox}">Ver lo publicado para el ${fd(prox)}</button>` : ''}</div>`;
  return `<section><h2>${esH ? 'Hoy, ' + fd(S.fd) : may(fd(S.fd))}</h2><div class="fila"><button data-a="mov" data-i="-1" aria-label="Día anterior">‹</button><input id="fd" type="date" value="${S.fd}" aria-label="Fecha"><button data-a="mov" data-i="1" aria-label="Día siguiente">›</button>${esH ? '' : `<button data-a="fd" data-f="${hoy}">Ir a hoy</button>`}</div>
  ${est}${n?.especial || w < 0 ? '' : `<div class="fila"><label>Ver<select id="quien">${opt([['todos', 'Todos los cursos'], ...cursos().map(c => [c, 'Curso ' + c]), ...H.docentes], q)}</select></label></div><div class="fila"><button data-a="solo" aria-pressed="${S.solo}">Solo novedades</button>${q !== 'todos' ? '<button data-a="quien" data-q="todos">Todos los cursos</button>' : `<button data-a="modo">${S.modo === 'hora' ? 'Ver lista de cursos' : 'Ver por hora'}</button>`}<button data-a="lee"${leyendo ? ' disabled' : ''}>Actualizar</button></div>`}
  ${c}${Object.keys(ref).length ? `<div class="bl" style="background:#c2ff3d"><strong>Refrigerios</strong><span>${Object.entries(ref).map(([d, v]) => `${esc(d)}, de ${HOR[Math.min(...v)][0]} a ${HOR[Math.max(...v)][1]}`).join('; ')}</span></div>` : ''}
  ${n && !n.especial && n.avisos.length ? `<details class="d"><summary>Avisos del día (${n.avisos.length})</summary><ul class="txt">${n.avisos.map(a => `<li>${esc(a)}</li>`).join('')}</ul></details>` : ''}${n?.agenda.length ? `<details class="d"><summary>Agenda (${n.agenda.length})</summary><ul class="txt">${n.agenda.map(a => `<li><b>${fd(a.f, { weekday:'short', day:'numeric', month:'short' })}</b>\n${esc(a.t)}</li>`).join('')}</ul></details>` : ''}</section>`; }

function vHor() { const T = { curso: cursos(), docente: H.docentes, salon: [...new Set(H.clases.map(c => c[4]).filter(Boolean))].sort() }; if (!T[S.tipo].includes(S.que)) S.que = T[S.tipo][0];
  const k = { curso: 0, docente: 2, salon: 4 }[S.tipo], m = {}, o = {}; H.clases.filter(c => c[k] === S.que).forEach(c => (m[c[1]] ??= []).push(c)); if (S.tipo === 'docente') H.otros.filter(x => x[0] === S.que).forEach(x => o[x[1]] = x[2]);
  const una = c => bloque({ c: c[0], mat: c[3], docs: S.tipo === 'docente' ? [] : [c[2]], sal: S.tipo === 'salon' ? '' : c[4] }, { cn: S.tipo !== 'curso' }), id = i => m[i] || o[i] ? JSON.stringify(m[i]?.map(c => [c[0], c[2], c[3], c[4]]) ?? o[i]) : '';
  const cel = (d, h) => { const i = d * 6 + h; if (h && h !== 4 && id(i) && id(i) === id(i - 1)) return ''; let r = 1; while (h + r < 6 && h + r !== 4 && id(i) && id(i + r) === id(i)) r++; const a = r > 1 ? ` rowspan="${r}"` : ''; return m[i] ? `<td class="p"${a}>${m[i].map(una).join('')}</td>` : o[i] ? `<td class="p"${a}>${otro(o[i])}</td>` : '<td class="v">Libre</td>'; };
  const n = Object.keys(m).length, dir = H.directores[S.que];
  return `<section><h2>Horario de ${S.tipo === 'salon' ? 'salón ' : ''}${esc(S.que)}</h2><p>${S.tipo === 'curso' ? dir ? 'Director de curso: ' + esc(dir) : '' : S.tipo === 'docente' ? `${n} horas de clase a la semana` : `${n} de 30 horas ocupadas`}</p><div class="fila"><label>Buscar por<select id="tipo">${opt([['curso', 'Curso'], ['docente', 'Docente'], ['salon', 'Salón'], ['fecha', 'Todos los cursos, por fecha']], S.tipo)}</select></label><label>Elegir<select id="que">${opt(T[S.tipo], S.que)}</select></label></div>
  <div class="scroll"><table><thead><tr><th class="h">Hora</th>${DIA.map(d => `<th>${d}</th>`).join('')}</tr></thead><tbody>${HOR.map((h, i) => `<tr><td class="h">${h[0]}<br>${h[1]}</td>${DIA.map((_, d) => cel(d, i)).join('')}</tr>`).join('')}</tbody></table></div><p class="soft">Horario general publicado por el colegio${H.leido ? ', revisado ' + hace(H.leido) : ''}. Los cambios de cada día están en «Hoy».</p></section>`; }

/* Calendario de Google incrustado: siempre muestra lo último */
const marco = (modo, alto, t) => navigator.onLine === false ? '<p class="soft">El calendario necesita conexión a internet.</p>' : `<iframe class="cal" title="${t}" style="height:${alto}px" loading="lazy" src="https://calendar.google.com/calendar/embed?src=${encodeURIComponent(CALENDARIO)}&ctz=America%2FBogota&hl=es&wkst=2&mode=${modo}&showTitle=0&showPrint=0&showCalendars=0&showTz=0&showTabs=0&color=%237a0f22"></iframe>`;
function vCal() { return `<section><h2>Calendario</h2><div class="fila" role="group" aria-label="Vista">${[['MONTH', 'Mes'], ['WEEK', 'Semana'], ['AGENDA', 'Agenda']].map(([k, t]) => `<button data-a="cal" data-m="${k}" aria-pressed="${S.cal === k}">${t}</button>`).join('')}</div>${marco(S.cal, 640, 'Calendario del colegio')}<p class="soft"><a href="https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(CALENDARIO)}" target="_blank" rel="noopener">Agregar este calendario a mi Google Calendar</a></p></section>`; }

/* Actividades y recursos: los enlaces están en actividades.json; los cursos de cada docente salen del horario */
function vAct() { if (!ACT) return '<section><h2>Actividades y recursos</h2><p>No se pudieron cargar los enlaces. Revisa tu conexión y vuelve a abrir la app.</p></section>';
  const c = S.actc = S.actc === 'todos' || cursos().includes(S.actc) ? S.actc : 'todos';
  const A = ACT.areas.map(a => ({ ...a, l: a.docentes.map(d => { const k = H.clases.filter(x => x[2] === d.nombre && (d.asignatura ? x[3] === d.asignatura : a.asignaturas.includes(x[3]))); return { ...d, mats: d.asignatura ? [d.asignatura] : [...new Set(k.map(x => x[3]))], cs: [...new Set(k.map(x => x[0]))].sort((p, q) => p - q) }; }).filter(d => c === 'todos' || d.cs.includes(c)) })).filter(a => a.l.length);
  const ficha = (d, col) => { const t = `<strong>${esc(d.nombre)}</strong>${d.mats.length ? `<span>${esc(d.mats.map(NM).join(', '))}</span>` : ''}${d.cs.length && c === 'todos' ? `<span class="cs">${esc(d.cs.join(', '))}</span>` : ''}`; return d.enlace ? `<a class="bl doc" style="background:${col}" href="${esc(d.enlace)}" target="_blank" rel="noopener">${t}</a>` : `<div class="bl doc sin">${t}<span>Sin enlace por ahora</span></div>`; };
  return `<section><h2>Actividades y recursos</h2><div class="fila"><label>Ver las actividades de<select id="actc">${opt([['todos', 'Todos los cursos'], ...cursos().map(x => [x, 'Curso ' + x])], c)}</select></label></div>${A.map(a => `<h3>${esc(a.area)}</h3><div class="gr ac">${a.l.map(d => ficha(d, a.color)).join('')}</div>`).join('')}<h3>Recursos</h3><div class="enl">${ACT.recursos.map(x => `<a href="${esc(x.enlace)}" target="_blank" rel="noopener">${esc(x.titulo)}</a>`).join('')}</div></section>`; }

function vCol() { const ios = /iPad|iPhone|iPod/.test(navigator.userAgent), app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  return `<section><h2>Colegio Rufino José Cuervo I.E.D.</h2><p>Sede A, jornada tarde<br>Cra 12 #52 - 20 sur, Bogotá<br>Secretaría: <a href="tel:+576017604545">601 7604545</a></p>${app ? '' : `<div class="est"><b>Instala la app en tu celular</b>${instalar ? '<button class="pri" data-a="instala">Instalar</button>' : `<span>${ios ? 'En Safari, toca Compartir y luego «Agregar a inicio».' : 'En Chrome, abre el menú ⋮ y elige «Instalar app» o «Agregar a pantalla principal».'}</span>`}</div>`}<div id="c-push"></div><h3>Próximas actividades</h3>${marco('AGENDA', 380, 'Agenda del colegio')}<p><a href="#calendario">Ver el calendario completo</a></p>${ENLACES.map(([t, l]) => `<h3>${t}</h3><div class="enl">${l.map(([a, u]) => `<a href="${u}" target="_blank" rel="noopener">${a}</a>`).join('')}</div>`).join('')}</section>`; }

function pinta() { if (!H) return; const v = vista(); if (S.quien !== 'todos' && !cursos().includes(S.quien) && !H.docentes.includes(S.quien)) S.quien = 'todos';
  $('nav').innerHTML = Object.keys(TAB).map(k => `<a href="#${k}"${k === v ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>${TAB[k]}</a>`).join('');
  $('cuenta')?.toggleAttribute('aria-current', v === 'cuenta');
  if (v === 'cuenta') return window.CUENTA?.pinta();
  $('v').innerHTML = { hoy: vHoy, horarios: vHor, colegio: vCol, calendario: vCal, actividades: vAct }[v](); if (v === 'colegio') window.CUENTA?.tarjeta(); }
/* repinta tras una lectura sin cerrar textos abiertos ni quitar el foco */
const repinta = () => { if (!['hoy', 'horarios'].includes(vista()) || $('v').querySelector('details[open]') || /INPUT|SELECT/.test(document.activeElement?.tagName)) return; const y = scrollY; pinta(); scrollTo(0, y); };

/* ---- Lectura de la hoja publicada ---- */
async function texto(u) { const c = new AbortController(), t = setTimeout(() => c.abort(), 40000); try { const r = await fetch(HOJA + u, { signal: c.signal, cache: 'no-store' }); if (!r.ok) throw Error(r.status); return await r.text(); } finally { clearTimeout(t); } }
async function pestana(gid, nombre) { const t = new DOMParser().parseFromString(await texto('pubhtml/sheet?headers=false&gid=' + gid), 'text/html').querySelector('table'); if (!t) throw Error('sin tabla'); return NOV.deTabla(t, nombre); }
function anota(x) { if (!x) return; x.leida = new Date().toISOString(); NOVS[x.fecha] = x; const lim = iso(new Date(Date.now() - 20 * 864e5)); for (const f of Object.keys(NOVS)) if (f < lim && f !== x.fecha) delete NOVS[f]; pon('nov', NOVS); }
async function actualiza() { if (leyendo) return; leyendo = true; repinta();
  try { let lista = null; const l = texto('pubhtml').then(t => lista = [...t.matchAll(/items\.push\(\{name:\s*"((?:[^"\\]|\\.)*)"[^}]*?gid:\s*"(\d+)"/g)].map(m => [m[1], m[2]])).catch(() => {});
    anota(NOV.pestana(await pestana(PROXIMO, 'Próximo'), H.docentes)); lectura = new Date().toISOString(); pon('lectura', lectura); falla = false; repinta(); await l;
    if (lista) { const dias = lista.filter(([n]) => { const f = NOV.tab(n); return f && Math.abs(new Date(f + 'T12:00') - Date.now()) < 10 * 864e5; }); for (const [n, g] of dias) try { anota(NOV.pestana(await pestana(g, n), H.docentes)); } catch {}
      const mayor = p => lista.map(([n, g]) => [NOV.na(n).match(p)?.[1], g]).filter(x => x[0]).sort((a, b) => b[0] - a[0])[0], cd = mayor(/^CURSOS DIAS (\d+)$/), pr = mayor(/^PROFES (\d+)$/), firma = cd?.[1] + '/' + pr?.[1];
      if (cd && pr && (H.firma !== firma || !H.leido || Date.now() - new Date(H.leido) > 6 * 36e5)) try { const g = NOV.general(await pestana(cd[1], 'general'), await pestana(pr[1], 'docentes')); if (g) { Object.assign(H, g, { firma, leido: new Date().toISOString() }); const { directores, ...r } = H; pon('general', r); } } catch {} }
  } catch { falla = true; }
  leyendo = false; repinta(); }

$('v').addEventListener('click', async e => { const t = e.target.closest('[data-a]'); if (!t) return; const d = t.dataset;
  if (d.a === 'cal') S.cal = d.m; else if (d.a === 'hora') S.h = +d.i; else if (d.a === 'mov') { const f = new Date(S.fd + 'T12:00'); do f.setDate(f.getDate() + +d.i); while (f.getDay() % 6 === 0); S.fd = iso(f); } else if (d.a === 'fd') S.fd = d.f; else if (d.a === 'solo') S.solo = !S.solo; else if (d.a === 'modo') S.modo = S.modo === 'hora' ? 'tabla' : 'hora'; else if (d.a === 'quien') { S.quien = d.q; guarda(); pinta(); return scrollTo(0, 0); } else if (d.a === 'lee') return actualiza(); else if (d.a === 'instala') { instalar?.prompt(); instalar = null; }
  guarda(); pinta(); });
$('v').addEventListener('change', e => { const { id, value: v } = e.target; if (id === 'fd') { if (!v) return; S.fd = v; } else if (id === 'actc') S.actc = v; else if (id === 'quien') S.quien = v; else if (id === 'tipo' && v === 'fecha') { S.quien = 'todos'; S.modo = 'tabla'; S.solo = false; guarda(); location.hash = 'hoy'; return; } else if (id === 'tipo') { S.tipo = v; S.que = ''; } else if (id === 'que') S.que = v; else return; guarda(); pinta(); $(id)?.focus(); });
addEventListener('hashchange', () => { pinta(); scrollTo(0, 0); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; if (vista() === 'colegio') pinta(); });
let dia = iso();
document.addEventListener('visibilitychange', () => { if (document.hidden || !H) return; if (dia !== iso()) { if (S.fd === dia) S.fd = iso(); dia = iso(); S.h = horaYa(); pinta(); } if (!lectura || Date.now() - new Date(lectura) > 6e4) actualiza(); });
setInterval(() => { if (!document.hidden && H) actualiza(); }, CADA * 6e4);

(async () => { const g = lee('general', null); try { ACT = await (await fetch('actividades.json')).json(); } catch {} try { H = await (await fetch('horario.json')).json(); } catch { if (g) H = { directores: {} }; }
  if (!H) { $('v').innerHTML = '<section><h2>No se pudo cargar el horario</h2><p>Revisa tu conexión y vuelve a abrir la app.</p></section>'; return; }
  if (g?.clases?.length) Object.assign(H, g); pinta(); window.CUENTA?.lista(); actualiza(); })();
window.RMD = { esc, opt, iso, fd, HOR, NM, sem, jornada, cursos, vista, guarda, S, H: () => H }; // lo que usa cuenta.js
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
