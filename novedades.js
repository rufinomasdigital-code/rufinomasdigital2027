/* Lee una pestaña diaria de la hoja HORARIO 2026 y la compara con el horario general. */
const NOV = (() => {
  const MES = ['ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO','JULIO','AGOSTO','SEPTIEMBRE','OCTUBRE','NOVIEMBRE','DICIEMBRE'];
  const na = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
  const MAT = {'C. NATURALES':'C. Naturales','CIENCIAS NATURALES':'C. Naturales','QUIMICA':'Química','FISICA':'Física','MATEMATICAS':'Matemáticas','INGLES':'Inglés','CASTELLANO':'Castellano','SOCIALES':'Sociales','ETICA':'Ética','FILOSOFIA':'Filosofía','RELIGION':'Religión','ECONOMIA':'Economía','ARTES':'Artes','MUSICA':'Artes','EDUCACION FISICA':'EduFísica','EDUFISICA':'EduFísica','TECNOLOGIA':'Tecnología'};
  const SAL = /(?:^|\s)(\d\s*-\s*\d{3}|CRI|Aula Interactiva|Laboratorio (?:de )?(?:Qu[ií]mica|F[ií]sica|Biolog[ií]a))(?=$|[\s.,(])/i;
  const p2 = n => String(n).padStart(2, '0');
  /* sin año escrito, se toma el que deje la fecha más cerca de hoy */
  const cerca = (m, d) => { const h = new Date(), y = h.getFullYear(); return [y - 1, y, y + 1].map(a => [Math.abs(new Date(a, m, d) - h), a]).sort((a, b) => a[0] - b[0])[0][1]; };
  function fecha(t) {
    const s = na(t); let m = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) return `${m[3]}-${p2(m[2])}-${p2(m[1])}`;
    m = s.match(new RegExp(`(\\d{1,2})\\D*?(${MES.join('|')})`));
    return m ? `${cerca(MES.indexOf(m[2]), +m[1])}-${p2(MES.indexOf(m[2]) + 1)}-${p2(m[1])}` : null;
  }
  const limpio = s => String(s || '').replace(/[ \t\u00a0]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  function celda(txt, docentes) {
    let L = String(txt).split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean), mat = null, doc = null, sal = null;
    for (let i = 0; i < Math.min(3, L.length); i++) { const k = MAT[na(L[i]).replace(/ CLASE$/, '')]; if (k) { mat = k; L.splice(i, 1); break; } }
    const cab = na(L.slice(0, 2).join(' ').slice(0, 90)).replace('MELQUISEDEC', 'MELQUICEDET');
    const hallados = docentes.filter(d => cab.includes(na(d))).sort((a, b) => cab.indexOf(na(a)) - cab.indexOf(na(b)));
    for (let i = 0; i < L.length && !sal; i++) { const m = L[i].slice(0, 60).match(SAL); if (m) { sal = m[1].replace(/\s*-\s*/, '-').replace(/ de /, ' '); L[i] = (L[i].slice(0, m.index) + ' ' + L[i].slice(m.index + m[0].length)).trim(); } }
    if (hallados.length) { doc = hallados[0]; L = L.map((x, i) => i < 2 ? hallados.reduce((y, d) => { const j = na(y).replace('MELQUISEDEC', 'MELQUICEDET').indexOf(na(d)); return j < 0 ? y : (y.slice(0, j) + y.slice(j + d.length)).replace(/^[\s\-–\/]+|[\s\-–\/]+$/g, ''); }, x) : x); }
    else if (mat && L[0] && L[0].length < 40 && !/\d/.test(L[0])) { doc = L.shift(); if (doc === doc.toUpperCase()) doc = doc.toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase()); }
    const nota = limpio(L.filter(x => x && !/^[().\-–\s]*(\d{3,4})?[)\s.]*$/.test(x)).join('\n')).replace(/^[\s\-–.:]+/, '');
    return { mat, doc, docs: hallados.length > 1 ? hallados : undefined, sal, nota: nota ? (nota.length > 600 ? nota.slice(0, 600).replace(/\s\S*$/, '') + '…' : nota) : undefined };
  }
  /* hoja: {title|properties.title, data:[{rowData}], merges} */
  function pestana(hoja, docentes) {
    let G = (hoja.data?.[0]?.rowData || []).map(r => (r.values || []).map(c => c.formattedValue || ''));
    const oculta = (hoja.data?.[0]?.rowMetadata || []).map(x => !!x.hiddenByUser), esCurso = r => /^\s*\d{3,4}\s*(-\s*\d+)?\s*$/.test(r?.[1] || '');
    for (const m of hoja.merges || []) { const v = G[m.startRowIndex]?.[m.startColumnIndex]; if (!v || m.startColumnIndex < 2 || !esCurso(G[m.startRowIndex])) continue;
      for (let r = m.startRowIndex; r < m.endRowIndex; r++) for (let c = m.startColumnIndex; c < Math.min(8, m.endColumnIndex); c++) if (G[r]) G[r][c] = v; }
    G = G.filter((r, i) => !oculta[i]);
    while (G.length && G[0].every(x => !x)) G.shift();
    if (!G.length) return null;
    const g = (r, c) => G[r]?.[c] || '', titulo = limpio(g(0, 0) || g(0, 2)), f = fecha(g(0, 0)) || fecha(g(0, 2)) || fecha(hoja.properties?.title);
    if (!f) return null;
    const h = G.findIndex(r => /^12:30/.test(r[2] || '') && /^13:25/.test(r[3] || ''));
    const cursos = {}; let ult = h;
    G.forEach((r, i) => { if (i > h && esCurso(r)) { ult = i; cursos[r[1].match(/\d{3,4}/)[0]] = [2, 3, 4, 5, 6, 7].map(c => r[c]?.trim() ? celda(r[c], docentes) : null); } });
    const hay = Object.keys(cursos).length > 0, avisos = [], agenda = [];
    G.slice(1, hay ? h : 14).forEach(r => { const x = limpio(r.slice(0, 8).filter((y, i, a) => y && a.indexOf(y) === i).join('\n')); if (x && !/^\d{1,2}:\d{2}/.test(x)) avisos.push(x.slice(0, hay ? 900 : 3000)); });
    G.slice(ult + 1).forEach(r => { const x = limpio(r[0]); const k = x && /^(LUNES|MARTES|MIERCOLES|JUEVES|VIERNES)/.test(na(x)) && fecha(x.slice(0, 45)); if (k && k >= f && x.replace(/^[^:]*:?/, '').trim()) agenda.length < 14 && agenda.push({ f: k, t: limpio(x.replace(/^[^:]*:\s*/, '')).slice(0, 700) }); });
    return { fecha: f, titulo, cursos, avisos, agenda, especial: !hay, pestana: hoja.properties?.title || '' };
  }
  /* compara la celda del día (d) con la del horario general (b: [curso,hora,docente,materia,salón]) */
  function difiere(d, b) {
    if (!d) return b ? 'sinclase' : null;
    if (!d.mat) return 'actividad';
    if (!b) return 'cambio';
    const x = [], lista = d.docs || [d.doc];
    if (d.mat !== b[3]) x.push('materia'); if (d.doc && !lista.some(y => na(y) === na(b[2]))) x.push('docente'); if (d.sal && na(d.sal) !== na(b[4])) x.push('salón');
    return x.length ? 'cambio' : d.nota ? 'nota' : null;
  }
  const DS = ['DOMINGO','LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO'];
  /* fecha de una pestaña por su nombre; descarta copias y nombres cuyo día no cuadra */
  function tab(t) { const s = na(t), f = fecha(s); if (!f || /COPIA/.test(s)) return null; const d = DS.find(x => s.includes(x)); return d && DS[new Date(f + 'T12:00').getDay()] !== d ? null : f; }
  /* tabla HTML de la hoja publicada en la web -> misma forma que entrega la API */
  function deTabla(tabla, titulo) {
    const G = [], merges = [];
    [...tabla.rows].filter(r => r.querySelector('td:not(.freezebar-cell)') && !r.querySelector('th.freezebar-horizontal-handle')).forEach((tr, r) => { G[r] ??= []; let c = 0;
      for (const td of tr.cells) { if (td.tagName !== 'TD' || td.classList.contains('freezebar-cell')) continue;
        while (G[r][c] !== undefined) c++;
        const k = td.cloneNode(true); k.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
        const v = k.textContent.replace(/\u00a0/g, ' ').trim(), rs = td.rowSpan || 1, cs = td.colSpan || 1;
        for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) (G[r + i] ??= [])[c + j] = i || j ? '' : v;
        if (rs > 1 || cs > 1) merges.push({ startRowIndex: r, endRowIndex: r + rs, startColumnIndex: c, endColumnIndex: c + cs }); c += cs; } });
    return { properties: { title: titulo }, data: [{ rowData: Array.from(G, r => ({ values: Array.from(r || [], v => ({ formattedValue: v || '' })) })) }], merges };
  }
  /* horario general a partir de las pestañas «Cursos Días N» y «Profes N» */
  const FIJOS = { 'Refrigerios X': 'Refrigerios', 'X Copasst': 'Copasst', 'X X': 'Reservada', 'SIG SIG/PRAE': 'SIG / PRAE', 'Convivencia Reunión Comité': 'Comité de Convivencia', 'ICRE + RDigital Reunión Proyecto': 'Proyecto ICRE + RDigital' };
  function llena(hoja) { const G = hoja.data[0].rowData.map(r => (r.values || []).map(c => c.formattedValue || '')); for (const m of hoja.merges || []) { const v = G[m.startRowIndex]?.[m.startColumnIndex]; if (v) for (let r = m.startRowIndex; r < m.endRowIndex; r++) for (let c = m.startColumnIndex; c < m.endColumnIndex; c++) if (G[r]) G[r][c] = v; } return G; }
  function general(cursosDias, profes) {
    const P = llena(profes), docentes = [], otros = [], clases = [], C = llena(cursosDias);
    P.forEach(r => { const n = (r[0] || '').trim(); if (!n || /^\d|lunes/i.test(n)) return; docentes.push(n);
      for (let i = 0; i < 30; i++) { const t = (r[i + 1] || '').trim(); if (!t || t === '---') continue; if (t === '-x-') { otros.push([n, i, 'x']); continue; } const l = t.split('\n').map(x => x.trim()).filter(Boolean); if (/^\d/.test(l[0])) continue; let x = l[0].includes(',') ? l[1] || 'Reunión' : l[0]; x = (FIJOS[x] || x).replace(/^(.*) Reunión de Área$/, 'Reunión de área: $1'); otros.push([n, i, x]); } });
    C.forEach((r, i) => { const c = (r[0] || '').trim(); if (/^\d{3,4}$/.test(c) && /^12:30/.test(C[i + 2]?.[0] || '')) for (let h = 0; h < 6; h++) for (let d = 0; d < 5; d++) { const t = C[i + 2 + h]?.[d + 1]; if (!t) continue; const x = celda(t, docentes); clases.push([c, d * 6 + h, x.doc || '', x.mat || x.nota || 'Actividad', x.sal || '']); } });
    return clases.length > 100 && docentes.length > 5 ? { clases, otros, docentes: docentes.sort((a, b) => a.localeCompare(b, 'es')) } : null;
  }
  return { tab, deTabla, general, pestana, celda, difiere, fecha, na };
})();
if (typeof module !== 'undefined') module.exports = NOV;
