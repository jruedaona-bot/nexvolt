// Mercado, casino y auras de NexVolt. Pieza independiente: se carga con una línea en index.html y no toca el resto de la web.
// El azar, los premios y el saldo los decide la base de datos; aquí solo se enseñan.
import { crearJuegos } from './juegos.js?v=8'
import { crearOnline } from './online.js?v=8'
import { probar } from './prueba.js?v=8'
import { crearGente } from './gente.js?v=8'

const URL_BD = 'https://lulbkjulzflhzpacnqeq.supabase.co', CLAVE = 'sb_publishable_vrdb5jVM0AqKyUcB3EdDKA_IDhWXZWP', SESION = 'sb-lulbkjulzflhzpacnqeq-auth-token'
const RAIZ = new URL('../', import.meta.url).href
// En /prueba todo es de mentira, aunque quien entre tenga la sesión abierta en la web real
const PRUEBA = new URL('prueba/', RAIZ).pathname === location.pathname.replace(/index\.html$/, '')
const quieto = matchMedia('(prefers-reduced-motion: reduce)')
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)]
const h = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const num = n => Number(n).toLocaleString('es', { useGrouping: 'always' })
const espera = ms => new Promise(r => setTimeout(r, ms))

// Conexión --------------------------------------------------------------------------
const sesion = () => { if (PRUEBA) return null; try { return JSON.parse(localStorage.getItem(SESION)) } catch { return null } }
async function pedir(f, args = {}) {
  // Sin cuenta se juega con Voltios de prueba
  if (!sesion()) { const v = await probar(f, args, real); if (v !== undefined) return v }
  return real(f, args)
}
async function real(f, args = {}, intento = 0) {
  let s = sesion()
  // Si el pase ha caducado, la web lo renueva sola: se le da un momento
  for (let i = 0; s && s.expires_at * 1000 < Date.now() && i < 12; i++) { await espera(250); s = sesion() }
  let r
  try { r = await fetch(`${URL_BD}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json', ...(s?.access_token && { Authorization: `Bearer ${s.access_token}` }) }, body: JSON.stringify(args) }) }
  catch { throw Error('No hay conexión. Mira tu saldo antes de repetir la jugada.') }
  if (r.status === 401 && s && !intento) { await espera(1200); return real(f, args, 1) }
  const d = await r.json().catch(() => null)
  if (!r.ok) throw Error(r.status === 401 || d?.code === '42501' ? 'Entra con Twitch primero.' : d?.message || 'Algo ha fallado. Inténtalo otra vez.')
  return d
}

// Estado ------------------------------------------------------------------------------
let T = null, auras = {}, pagina = '', juego = '', ocupado = false, avisoT = 0
const RAREZAS = { casual: 'Casual', especial: 'Especial', super: 'Superespecial', legendario: 'Legendaria', mitico: 'Mítica', carta: 'Carta exclusiva', carta_fondo: 'Carta con fondo' }
const main = document.createElement('main'); main.id = 'nvx'; main.hidden = true
function avisar(t) {
  let a = $('#nvx-aviso')
  if (!a) { a = document.createElement('p'); a.id = 'nvx-aviso'; a.setAttribute('role', 'alert'); document.body.append(a) }
  const d = $('dialog.nvx-abrir[open]'); (d ?? document.body).append(a)
  a.textContent = t; a.className = 'si'; clearTimeout(avisoT); avisoT = setTimeout(() => { a.className = '' }, 4500)
}
const ponSaldo = n => { if (T) T.saldo = n; if (apuesta > n) apuesta = Math.min(50, n); for (const k in J.apuestas) if (J.apuestas[k] > n) J.apuestas[k] = Math.min(50, n); ON.ajusta(n); $$('.nvx-saldo b').forEach(b => { b.textContent = num(n) }); refrescaFichas() }
async function hacer(f) {
  if (ocupado) return
  ocupado = true; main.classList.add('ocupado')
  try { return await f() } catch (e) { avisar(e.message); cargar().catch(() => {}) } finally { ocupado = false; main.classList.remove('ocupado') }
}
async function cargar() { const t = await pedir('tienda'); T = t; if (PRUEBA && auras.ttl_mongraal !== (t.puesta ?? undefined)) traerAuras(); ponSaldo(t.saldo); botones(); if (t.admin && !encargos) traerEncargos().then(() => { if (pagina && pagina !== 'casino') pinta() }).catch(() => {}); return t }
const nombre = () => T?.yo ?? (PRUEBA ? 'ttl_mongraal' : 'tu_nombre')
const conAura = (id, t = nombre()) => `<span class="nvx-nombre" data-aura="${id}">${h(t)}</span>`
const puede = () => T?.yo || T?.invitado
// Si la entrada con Twitch no está activada en el servidor, se avisa en vez de acabar en una página de error
let twitch = null
const mirarTwitch = () => fetch(`${URL_BD}/auth/v1/settings`, { headers: { apikey: CLAVE } }).then(r => r.json()).then(d => { twitch = d.external?.twitch }).catch(() => {})
if (!sesion()) mirarTwitch()
const CERRADO = 'La entrada con Twitch aún no está activada. Mientras tanto, prueba el casino sin cuenta.'
const entrar = () => { if (PRUEBA) { location.href = RAIZ + '#' + (pagina || 'mercado'); return } if (twitch === false) return avisar(CERRADO); const b = $('.mandos .corte-morado'); b ? b.click() : avisar('Pulsa Entrar, arriba a la derecha.') }
addEventListener('click', e => { if (twitch !== false || sesion()) return; const b = e.target.closest?.('button'); if (b && !b.closest('#nvx') && /^Entrar( con Twitch|$)/.test(b.textContent.trim())) { e.preventDefault(); e.stopPropagation(); avisar(CERRADO); mirarTwitch() } }, true)

// Mercado -----------------------------------------------------------------------------
const cabeza = (t, s) => `<header class="nvx-cab"><div><h1>${t}</h1><p>${s}</p></div><p class="nvx-saldo" aria-live="polite"><small>Tienes</small><b>${num(T.saldo)}</b> Voltios${T.yo ? '' : ' de prueba'}</p></header>`
const invitado = () => `${T.yo ? '' : `<div class="nvx-invitado"><p><b>Estás probando.</b> Estos Voltios son de mentira y no se guardan en tu cuenta.</p><div class="nvx-fila"><button class="nvx-b" data-a="reiniciar">Volver a 1.000 V</button><button class="nvx-b oro" data-a="entrar">Entrar con Twitch</button></div></div>`}`
const sobre = (s, extra = '') => `<span class="nvx-sobre s-${s.id}" ${extra}><span class="nvx-sobre-cara"><img src="${RAIZ}nv.webp" alt=""><b>${h(s.nombre)}</b></span></span>`
// Las probabilidades de un sobre suman lo que sume su lista, sea 1.000 o 100.000
const suma = p => Object.values(p).reduce((a, b) => a + b, 0)
const pct = (n, p) => (n / suma(p) * 100).toLocaleString('es', { maximumFractionDigits: 3 }) + ' %'
const ORDEN = ['casual', 'especial', 'super', 'legendario', 'mitico', 'carta', 'carta_fondo']
function pintaMercado() {
  const mias = T.auras.filter(a => a.tengo).length
  main.innerHTML = `${cabeza('Mercado', 'Abre sobres y consigue auras para tu nombre.')}
  <section class="nvx-sobres" aria-label="Sobres">${T.sobres.map(s => `<article class="nvx-tipo t-${s.id}">
    <button class="nvx-coger" data-a="abrir" data-s="${s.id}" aria-label="Abrir sobre ${h(s.nombre)} por ${s.precio} Voltios">${sobre(s)}</button>
    <button class="nvx-b oro" data-a="abrir" data-s="${s.id}">Abrir por ${num(s.precio)} V</button>
    <ul>${ORDEN.filter(k => s.prob[k]).map(k => `<li class="r-${k}"><i></i>${RAREZAS[k]}<b>${pct(s.prob[k], s.prob)}</b></li>`).join('')}</ul></article>`).join('')}</section>
  ${invitado()}${T.vales.length ? `<section class="nvx-caja" id="nvx-vales"><h2>Tus cartas exclusivas</h2>${T.vales.map(vale).join('')}</section>` : ''}
  ${T.admin && porHacer() ? `<button class="nvx-b nvx-aviso-admin" data-a="ir-enc">Tienes ${porHacer()} ${porHacer() === 1 ? 'carta por hacer' : 'cartas por hacer'}. Ver encargos</button>` : ''}
  <section class="nvx-caja"><h2>Tus auras <small>${mias} de ${T.auras.length}</small></h2>
    <p>${mias ? 'Toca una para ponértela. Todos verán tu nombre así en la lista y en el draft.' : 'Así se vería tu nombre. Consíguelas abriendo sobres.'}</p>
    ${ORDEN.slice(0, 5).map(k => `<h3 class="r-${k}"><i></i>${{ casual: 'Casuales', especial: 'Especiales', super: 'Superespeciales', legendario: 'Legendarias', mitico: 'Míticas' }[k]}</h3><div class="nvx-auras">${T.auras.filter(a => a.rareza === k).map(a => `<button data-a="aura" data-id="${a.id}" ${a.tengo ? `aria-pressed="${T.puesta === a.id}"` : 'disabled'}>${conAura(a.id)}<small>${T.puesta === a.id ? 'Puesta' : h(a.nombre)}</small></button>`).join('')}</div>`).join('')}
    ${T.puesta ? '<button class="nvx-b" data-a="aura" data-id="">Quitarme el aura</button>' : ''}</section>
  ${G.html()}
  ${T.ultimos.length ? `<section class="nvx-caja"><h2>Últimos sobres</h2><ul class="nvx-ultimos">${T.ultimos.map(u => `<li>${u.aura ? conAura(u.aura, u.login) : `<b>${h(u.login)}</b>`}<span class="r-${u.rareza ?? u.tipo}"><i></i>${h(u.nombre ? 'Aura ' + u.nombre : RAREZAS[u.tipo])}</span></li>`).join('')}</ul></section>` : ''}
  <p class="nvx-nota">Si te toca un aura repetida, se te devuelve una parte en Voltios. Los Voltios son puntos de la web: no se compran y no valen dinero.</p>`
}
const pista = v => v.con_fondo ? 'Ejemplo: Rüdiger con llamas moradas. De fondo, el estadio de noche' : 'Ejemplo: Rüdiger celebrando un gol, con llamas moradas'
const mensaje = v => `<textarea name="idea" rows="3" minlength="10" maxlength="300" required placeholder="${pista(v)}">${h(v.idea)}</textarea>`
const vale = v => `<form class="nvx-vale" data-v="${v.id}"><h3>${v.con_fondo ? 'Carta con fondo' : 'Carta exclusiva'}</h3>${v.estado === 'hecho' ? `<p>Hecha: ${h(v.idea)}</p>` : `<label>${v.estado === 'pedido' ? 'Enviada a los administradores. Aún puedes cambiar el mensaje:' : 'Escribe quién sale y cómo la quieres:'}${mensaje(v)}</label><button class="nvx-b oro">${v.estado === 'pedido' ? 'Cambiar mensaje' : 'Enviar mensaje'}</button>`}</form>`
const cartaHtml = f => `<div class="nvx-carta ${f ? 'fondo' : ''}"><img src="${RAIZ}nv.webp" alt=""><b>${h(nombre())}</b></div><h2>${f ? 'Carta exclusiva con fondo' : 'Carta exclusiva'}</h2>`
// Quien gana una carta tiene que decir cómo la quiere: la ventana no se cierra sin mensaje
const obligatorio = v => `${cartaHtml(v.con_fondo)}<form class="nvx-vale nvx-pide" data-v="${v.id}"><label>${v.con_fondo ? 'Escribe quién sale, cómo la quieres y qué fondo le ponemos:' : 'Escribe quién sale y cómo la quieres:'}${mensaje(v)}</label><button class="nvx-b oro">Enviar a los administradores</button><small>Tienes que escribirlo para seguir. Luego podrás cambiarlo en el Mercado.</small></form>`
function ventana() {
  let d = $('dialog.nvx-abrir')
  if (!d) { d = document.createElement('dialog'); document.body.append(d); d.addEventListener('cancel', e => { if ($('.nvx-pide', d) || !$('.nvx-premio:not(:empty)', d)) e.preventDefault() }); d.addEventListener('close', () => { if (pagina) cargar().then(pinta).catch(() => {}) }) }
  return d
}
function obligar() {
  const v = T?.yo && T.vales.find(x => x.estado === 'nuevo'); if (!v || $('dialog.nvx-abrir[open]')) return
  const d = ventana(); d.className = `nvx-abrir fuera r-${v.con_fondo ? 'carta_fondo' : 'carta'}`; d.setAttribute('aria-label', 'Escribe tu carta')
  d.innerHTML = `<div class="nvx-escena"><i class="nvx-rayos"></i><div class="nvx-premio">${obligatorio(v)}</div></div>`; d.showModal()
}

function abrirSobre(id) {
  const s = T.sobres.find(x => x.id === id)
  if (T.saldo < s.precio) return avisar(`Te faltan ${num(s.precio - T.saldo)} Voltios. Se ganan jugando drafts.`)
  return hacer(async () => {
    const r = await pedir('abrir_sobre', { p_sobre: id })
    ponSaldo(r.saldo)
    const a = T.auras.find(x => x.id === r.aura); if (a) a.tengo = true
    const clase = r.rareza ?? r.tipo
    const d = ventana()
    d.className = 'nvx-abrir r-' + clase; d.setAttribute('aria-label', 'Abrir sobre')
    d.innerHTML = `<div class="nvx-escena"><i class="nvx-rayos"></i><i class="nvx-luz"></i>${sobre(s)}<div class="nvx-premio" aria-live="assertive"></div></div>`
    if (!d.open) d.showModal()
    if (!quieto.matches) { await espera(1250); d.classList.add('rota'); await espera(420) }
    d.classList.add('fuera')
    const carta = r.tipo !== 'aura'
    $('.nvx-premio', d).innerHTML = `<p class="nvx-rareza">${RAREZAS[clase]}</p>
      ${carta ? T.yo ? obligatorio({ id: r.vale, con_fondo: r.tipo === 'carta_fondo' }) : `${cartaHtml(r.tipo === 'carta_fondo')}<p>Con tu cuenta podrías pedirla de verdad. Esto es una prueba.</p>`
        : `<p class="nvx-gran">${conAura(r.aura)}</p><h2>Aura ${h(r.nombre)}</h2><p>${r.repetida ? `Ya la tenías: te devolvemos ${num(r.devuelto)} V.` : 'Nueva en tu colección.'}</p>`}
      ${carta && T.yo ? '' : `<div class="nvx-fila">${carta || r.repetida ? '' : `<button class="nvx-b oro" data-a="aura" data-id="${r.aura}">Ponérmela</button>`}<button class="nvx-b" data-a="abrir" data-s="${id}">Otro por ${num(s.precio)} V</button><button class="nvx-b" data-a="cerrar">Cerrar</button></div>`}`
    $('.nvx-premio textarea, .nvx-premio button', d)?.focus({ preventScroll: true })
  })
}
const ponerAura = id => hacer(async () => {
  await pedir('poner_aura', { p_aura: id || null })
  T.puesta = id || null; if (T.yo) { if (id) auras[T.yo] = id; else delete auras[T.yo] }
  $('dialog.nvx-abrir')?.close(); const y = scrollY; pintaMercado(); scrollTo(0, y); vestir(); avisar(id ? T.yo ? 'Aura puesta. Así te verán todos.' : 'Aura puesta. Entra con Twitch para que la vean todos.' : 'Aura quitada.')
})

// Casino ------------------------------------------------------------------------------
const VALORES = [5, 25, 50, 100, 250]
const TOPE = 1000000 // lo más que admite la base de datos por jugada
let ficha = 25, allin = false // allin: en la ruleta, lo siguiente que toques se lleva todo
const todo = () => Math.min(TOPE, T.saldo)
const fichas = () => `<div class="nvx-fichas" role="group" aria-label="Valor de la ficha">${VALORES.map(v => `<button class="nvx-ficha f${v}" data-a="ficha" data-n="${v}" aria-pressed="${ficha === v}" aria-label="Ficha de ${v}">${v}</button>`).join('')}<button class="nvx-ficha nvx-allin" data-a="allin" aria-pressed="${allin || juego === 'draft' && !VALORES.includes(ficha)}" aria-label="All in: apostar todo"><b>ALL</b><b>IN</b></button></div>`
const bolsa = () => puede() ? `<p class="nvx-saldo nvx-bolsa"><small>Tienes</small><b>${num(T.saldo)}</b> V</p>` : ''
const redonda = n => `<i class="nvx-mini f${[...VALORES].reverse().find(v => v <= n) ?? 5}">${n < 1000 ? n : (n < 10000 ? Math.floor(n / 100) / 10 : Math.floor(n / 1000)).toLocaleString('es') + 'k'}</i>`
const JUEGOS = [
  ['penaltis', 'Penaltis', '<path d="M3 19V5h18v14M7 5v9M12 5v5M17 5v9M3 10h18"/><circle cx="12" cy="17" r="3"/>'],
  ['regates', 'Regates', '<path d="M5 21c0-5 6-4 6-9s7-3 7-8"/><path d="m15 6 3-3 3 3"/><path d="M4 8h4M16 16h4"/>'],
  ['ruleta', 'Ruleta', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>'],
  ['blackjack', 'Blackjack', '<rect x="3" y="5" width="11" height="15" rx="2"/><path d="m14 4 6 1.500-3 13"/><path d="M8.500 9.500 11 13l-2.500 3.500L6 13z"/>'],
  ['tragaperras', 'Slots', '<rect x="3" y="5" width="15" height="14" rx="2"/><path d="M8 5v14M13 5v14M18 12h3V7"/>'],
  ['plinko', 'Plinko', '<path d="M12 4h.01M8.500 9h.01M15.500 9h.01M5 14h.01M12 14h.01M19 14h.01" stroke-width="3"/><path d="M3 20h18M9 18v2M15 18v2"/>'],
  ['draft', 'Draft', '<path d="M8 4 3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3a4 4 0 0 1-8 0z"/>'],
]
const pintarSaldo = n => $$('.nvx-saldo b').forEach(b => { b.textContent = num(n) })
const J = crearJuegos({ $, $$, num, pedir, hacer, espera, quieto, ponSaldo, pintarSaldo, fichas: () => fichas(), bolsa: () => bolsa(), entrar, T: () => T, RAIZ, actual: () => pagina === 'casino' ? juego : '' })
const PALOS = { P: ['♠', 'Picas'], C: ['♥', 'Corazones'], D: ['♦', 'Diamantes'], T: ['♣', 'Tréboles'] }
const LEMAS = { penaltis: 'Marca, sube el premio y para a tiempo', regates: 'Avanza sin pisar un defensa', ruleta: 'Números, colores o docenas', blackjack: 'Llega a 21 sin pasarte', tragaperras: 'Tres iguales y ganas', plinko: 'Suelta el balón y a ver dónde cae', draft: 'Apuesta por el equipo que va a ganar' }
function pintaCasino() {
  const nota = '<p class="nvx-nota">Los Voltios son puntos de la web: se ganan jugando, no se compran y no valen dinero. A la larga gana la banca.</p>'
  if (!juego) {
    main.innerHTML = `${cabeza('Casino', 'Juega con tus Voltios, solo o con gente.')}${ON.portada()}
    <h2>Contra la banca</h2><div class="nvx-juegos">${JUEGOS.map(([k, n]) => `<button data-a="juego" data-j="${k}"><span class="nvx-arte a-${k}">${k === 'ruleta' ? rueda() : k === 'blackjack' ? naipe('AP', 0) + naipe('KC', 1) : J.arte[k]}</span><b>${n}</b><small>${LEMAS[k]}</small></button>`).join('')}</div>${invitado()}${nota}`
    ON.mirar().catch(() => {}); return
  }
  main.innerHTML = `<header class="nvx-cab nvx-dentro"><button class="nvx-b" data-a="juego" data-j="">${juego === 'online' ? 'Casino' : 'Todos los juegos'}</button>${juego === 'online' ? '' : `<h1>${JUEGOS.find(x => x[0] === juego)[1]}</h1>`}<p class="nvx-saldo" aria-live="polite"><b>${num(T.saldo)}</b> V${T.yo ? '' : ' de prueba'}</p></header>
  <div id="nvx-juego"></div>${juego === 'online' ? '' : invitado() + nota}`
  ;({ ruleta: pintaRuleta, blackjack: pintaBlackjack, draft: pintaDraft, online: ON.pintaSala, ...J.pinta })[juego]()
}
const ON = crearOnline({ $, $$, h, num, pedir, hacer, avisar, espera, quieto, ponSaldo, pintarSaldo, fichas: () => fichas(), entrar, T: () => T, J, RAIZ, naipe: (...a) => naipe(...a),
  activo: () => pagina === 'casino' && juego === 'online', abrir: () => { juego = 'online'; if (pagina !== 'casino') location.hash = 'casino'; else { pintaCasino(); scrollTo(0, 0) } }, volver: () => { if (juego === 'online') juego = ''; if (pagina === 'casino' && !juego) { pintaCasino(); vestir() } } })

// Ruleta: el orden de los números es el de una ruleta europea de verdad
const RUEDA = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
const ROJOS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
const color = n => n === 0 ? 'verde' : ROJOS.has(n) ? 'rojo' : 'negro'
let mesa = new Map(), pasos = [], anterior = null, giro = 0, salidos = [], girando = false
const total = () => [...mesa.values()].reduce((s, n) => s + n, 0)
const NOMBRES = { rojo: 'Rojo', negro: 'Negro', par: 'Par', impar: 'Impar', baja: '1 a 18', alta: '19 a 36' }
const p2 = (r, g) => { const a = (g - 90) * Math.PI / 180; return `${(200 + r * Math.cos(a)).toFixed(2)} ${(200 + r * Math.sin(a)).toFixed(2)}` }
const rueda = () => { const q = 360 / 37; return `<div class="nvx-rueda"><svg viewBox="0 0 400 400" aria-hidden="true">
  <defs><linearGradient id="nvx-o" x2="1" y2="1"><stop stop-color="#fff0bd"/><stop offset=".3" stop-color="#c88f2f"/><stop offset=".55" stop-color="#6b430f"/><stop offset=".8" stop-color="#e2b04f"/><stop offset="1" stop-color="#7a4d12"/></linearGradient><radialGradient id="nvx-m"><stop offset=".3" stop-color="#1c3f9c"/><stop offset="1" stop-color="#050a1c"/></radialGradient><radialGradient id="nvx-bola" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset=".6" stop-color="#d5dcef"/><stop offset="1" stop-color="#6f7fa8"/></radialGradient></defs>
  <circle cx="200" cy="200" r="199" fill="url(#nvx-o)"/><circle cx="200" cy="200" r="187" fill="#0a0d1b"/><circle cx="200" cy="200" r="187" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="5"/>
  ${[...Array(8).keys()].map(i => `<path d="M0-6 4 0 0 6-4 0z" fill="url(#nvx-o)" transform="rotate(${i * 45 + 22.5} 200 200) translate(200 22)"/>`).join('')}
  <g class="nvx-gira" style="transform:rotate(${giro}deg)"><circle cx="200" cy="200" r="163" fill="url(#nvx-o)"/>${RUEDA.map((n, i) => `<path d="M${p2(160, (i - .5) * q)}A160 160 0 0 1 ${p2(160, (i + .5) * q)}L${p2(98, (i + .5) * q)}A98 98 0 0 0 ${p2(98, (i - .5) * q)}Z" class="${color(n)}" stroke="#d9a845" stroke-width="1"/><text transform="rotate(${i * q} 200 200)" x="200" y="55">${n}</text>`).join('')}
  <circle cx="200" cy="200" r="128" fill="none" stroke="#d9a845" stroke-opacity=".55"/><circle cx="200" cy="200" r="98" fill="url(#nvx-m)" stroke="url(#nvx-o)" stroke-width="5"/>${[0, 90, 180, 270].map(a => `<g transform="rotate(${a} 200 200)"><path d="M196 200 198 118h4L204 200z" fill="url(#nvx-o)"/><circle cx="200" cy="116" r="7" fill="url(#nvx-o)"/></g>`).join('')}<circle cx="200" cy="200" r="38" fill="url(#nvx-o)"/><circle cx="200" cy="200" r="32" fill="#070d22"/></g>
  <g class="nvx-orbita" ${salidos.length ? '' : 'hidden'}><circle class="nvx-bola" cx="200" cy="${200 - 114}" r="7.5" fill="url(#nvx-bola)"/></g></svg><img src="${RAIZ}nv.webp" alt=""></div>` }
function pintaRuleta() {
  const hueco = (t, v, txt, c = '', area = '') => `<button class="${c}" data-a="poner" data-t="${t}" data-v="${v}" ${area && `style="${area}"`} aria-label="${t === 'numero' ? 'Número ' + v : t === 'docena' ? v + 'ª docena' : t === 'columna' ? v + 'ª columna' : NOMBRES[t]}"><span>${txt}</span></button>`
  $('#nvx-juego').innerHTML = `<div class="nvx-ruleta"><section class="nvx-lado"><div class="nvx-sale" aria-live="polite"><p>Pon tus fichas y gira.</p></div>${rueda()}<p class="nvx-salidos" aria-label="Últimos números"></p></section>
  <section class="nvx-tapete" aria-label="Mesa de apuestas">${hueco('numero', 0, '0', 'verde n0')}${[...Array(36).keys()].map(i => { const n = i + 1; return hueco('numero', n, n, color(n) + ' n', `--f:${Math.ceil(n / 3)};--c:${(n - 1) % 3 + 1}`) }).join('')}
  ${[1, 2, 3].map(i => hueco('columna', i, '2 a 1', 'col', `--c:${i}`)).join('')}${[1, 2, 3].map(i => hueco('docena', i, `${i}ª 12`, 'doc', `--i:${i}`)).join('')}
  ${[['baja', '1-18'], ['par', 'Par'], ['rojo', '<i class="rombo rojo"></i>'], ['negro', '<i class="rombo negro"></i>'], ['impar', 'Impar'], ['alta', '19-36']].map(([t, x], i) => hueco(t, 0, x, 'sen', `--i:${i + 1}`)).join('')}</section></div>
  <div class="nvx-barra">${bolsa()}${fichas()}<div class="nvx-fila"><button class="nvx-b" data-a="deshacer">Deshacer</button><button class="nvx-b" data-a="limpiar">Borrar</button><button class="nvx-b" data-a="repetir">Repetir</button><button class="nvx-b oro nvx-girar" data-a="girar">Girar</button></div></div>`
  pintaFichas(); pintaSalidos()
}
const pintaSalidos = () => { const e = $('.nvx-salidos'); if (e) e.innerHTML = salidos.slice(0, 10).map(n => `<i class="${color(n)}">${n < 1000 ? n : (n < 10000 ? Math.floor(n / 100) / 10 : Math.floor(n / 1000)).toLocaleString('es') + 'k'}</i>`).join('') }
function pintaFichas() {
  if (!$('.nvx-tapete')) return
  $$('.nvx-tapete .nvx-mini').forEach(e => e.remove())
  for (const [k, n] of mesa) { const [t, v] = k.split(':'); $(`.nvx-tapete [data-t="${t}"][data-v="${v}"]`)?.insertAdjacentHTML('beforeend', redonda(n)) }
  const g = $('.nvx-girar'), s = total(); g.textContent = s ? `Girar por ${num(s)} V` : 'Girar'; g.disabled = !s || girando
  $('[data-a=deshacer]').hidden = $('[data-a=limpiar]').hidden = !s || girando; $('[data-a=repetir]').hidden = !anterior || !!s || girando
}
function refrescaFichas() { if (pagina === 'casino' && juego === 'ruleta') pintaFichas(); if (pagina === 'casino' && juego === 'blackjack') botonesBJ() }
function ponerFicha(t, v) {
  if (girando) return
  const n = allin ? todo() - total() : ficha
  if (allin && n < 1) return avisar('Ya lo tienes todo en la mesa.')
  if (total() + n > T.saldo) return avisar('No te quedan Voltios para esa ficha.')
  if (total() + n > TOPE) return avisar(`Como máximo ${num(TOPE)} V por tirada.`)
  const k = t + ':' + v; $$('.nvx-tapete .gano').forEach(e => e.classList.remove('gano')); mesa.set(k, (mesa.get(k) ?? 0) + n); pasos.push([k, n]); if (allin) { allin = false; marcaFicha() } pintaFichas()
}
const marcaFicha = () => $$('.nvx-ficha').forEach(x => x.setAttribute('aria-pressed', x.dataset.n ? !allin && +x.dataset.n === ficha : allin))
const girar = () => hacer(async () => {
  const ap = [...mesa].map(([k, n]) => { const [t, v] = k.split(':'); return { t, v: +v, n } })
  if (!ap.length) return
  girando = true; pintaFichas()
  try {
    const r = await pedir('ruleta', { p_apuestas: ap })
    if (T) T.saldo = r.saldo
    $$('.nvx-saldo b').forEach(b => { b.textContent = num(r.saldo - r.premio) })
    const enMesa = () => pagina === 'casino' && juego === 'ruleta' && $('.nvx-rueda')
    if (enMesa()) await animar(r.n)
    salidos.unshift(r.n); anterior = new Map(mesa); mesa.clear(); pasos = []
    if (enMesa()) {
      $('.nvx-sale').innerHTML = `<strong class="${color(r.n)}">${r.n}</strong><p class="${r.premio ? 'bien' : ''}">${r.premio > r.apuesta ? `Ganas ${num(r.premio - r.apuesta)} V` : r.premio === r.apuesta ? 'Recuperas lo apostado' : r.premio ? `Recuperas ${num(r.premio)} V de ${num(r.apuesta)}` : `Pierdes ${num(r.apuesta)} V`}</p>`
      $(`.nvx-tapete [data-t=numero][data-v="${r.n}"]`)?.classList.add('gano'); pintaSalidos()
    }
    girando = false; ponSaldo(r.saldo)
  } finally { girando = false; pintaFichas() }
})
async function animar(n) {
  const g = $('.nvx-gira'), o = $('.nvx-orbita'), b = $('.nvx-bola'), q = 360 / 37, i = RUEDA.indexOf(n)
  $('.nvx-sale').innerHTML = '<p>No va más…</p>'
  const antes = giro, rueda = Math.random() * 360, vueltas = 720
  giro = antes + vueltas + rueda
  const fin = giro + i * q // la bola acaba justo encima de su número
  o.removeAttribute('hidden')
  if (quieto.matches) { g.style.transform = `rotate(${giro}deg)`; o.style.transform = `rotate(${fin}deg)`; return }
  if (innerWidth < 1000) $('.nvx-lado').scrollIntoView({ behavior: 'smooth', block: 'start' })
  const op = { duration: 5200, fill: 'forwards' }
  const desde = ((fin % 360) + 360) % 360 + 360 * 6
  const a = [g.animate([{ transform: `rotate(${antes}deg)` }, { transform: `rotate(${giro}deg)` }], { ...op, easing: 'cubic-bezier(.2,.6,.25,1)' }),
    o.animate([{ transform: `rotate(${desde + (fin - fin % 360)}deg)` }, { transform: `rotate(${fin}deg)` }], { ...op, easing: 'cubic-bezier(.25,.5,.3,1)' }),
    b.animate([{ transform: 'translateY(-60px)' }, { transform: 'translateY(-60px)', offset: .55 }, { transform: 'translateY(-14px)', offset: .72 }, { transform: 'translateY(-26px)', offset: .8 }, { transform: 'translateY(4px)', offset: .89 }, { transform: 'translateY(-6px)', offset: .94 }, { transform: 'none' }], op)]
  await Promise.race([Promise.all(a.map(x => x.finished.catch(() => {}))), espera(5600)])
  g.style.transform = `rotate(${giro}deg)`; o.style.transform = `rotate(${fin}deg)`; a.forEach(x => x.cancel())
}

// Blackjack
let bj, apuesta = 50, cerrado = false
function naipe(c, i, nueva) { return c ? `<li class="nvx-naipe ${'CD'.includes(c.at(-1)) ? 'rj' : ''} ${nueva ? 'nueva' : ''}" style="--i:${i}" aria-label="${c.slice(0, -1)} de ${PALOS[c.at(-1)][1]}"><b>${c.slice(0, -1)}</b><i>${PALOS[c.at(-1)][0]}\uFE0E</i><em>${PALOS[c.at(-1)][0]}\uFE0E</em></li>` : `<li class="nvx-naipe tapa ${nueva ? 'nueva' : ''}" style="--i:${i}" aria-label="Carta tapada"><img src="${RAIZ}nv.webp" alt=""></li>` }
const FIN = { blackjack: '¡Blackjack!', gana: 'Ganas', empate: 'Empate', pierde: 'Gana la banca', pasado: 'Te has pasado' }
function pintaBlackjack() {
  $('#nvx-juego').innerHTML = `<section class="nvx-bj"><div class="nvx-mano"><p>Banca <b></b></p><ul></ul></div><p class="nvx-dicho" aria-live="polite"></p><div class="nvx-mano tuya"><ul></ul><p>Tú <b></b></p></div></section><div class="nvx-barra nvx-bj-barra"></div>
  <p class="nvx-nota">Blackjack paga 3 a 2. La banca se planta en 17. Puedes doblar con tus dos primeras cartas.</p>`
  pintaMano(null, bj)
  if (bj === undefined) pedir('blackjack', { p_accion: 'ver' }).then(r => { bj = r; if (juego === 'blackjack' && pagina === 'casino') pintaMano(null, r) }).catch(() => {})
}
function pintaMano(antes, m, tapada = false) {
  if (!$('.nvx-bj')) return
  const [ub, ut] = $$('.nvx-bj ul'), [pb, pt] = $$('.nvx-bj .nvx-mano b')
  const banca = m ? (m.fin && !tapada ? m.banca : [m.banca[0], null]) : [], vb = antes ? (antes.fin ? 0 : 1) : 0, vt = antes?.mano.length ?? 0
  ub.innerHTML = banca.map((c, i) => naipe(c, antes ? i - vb : i, !antes?.oculta && (antes === null ? false : i >= vb))).join('')
  ut.innerHTML = (m?.mano ?? []).map((c, i) => naipe(c, i - vt, antes !== null && i >= vt)).join('')
  pt.textContent = m ? m.puntos : ''; pb.textContent = m && !tapada ? m.puntosBanca : ''
  $('.nvx-dicho').className = 'nvx-dicho ' + (m?.fin && !tapada ? m.fin : '')
  $('.nvx-dicho').innerHTML = !m ? 'Elige tu apuesta y reparte.' : m.fin && !tapada ? `<b>${FIN[m.fin]}</b> ${m.premio > m.apuesta ? `+${num(m.premio - m.apuesta)} V` : m.fin === 'empate' ? `Te devolvemos ${num(m.apuesta)} V` : `-${num(m.apuesta)} V`}` : `Apuesta: ${num(m.apuesta)} V`
  botonesBJ()
}
function botonesBJ() {
  const e = $('.nvx-bj-barra'); if (!e) return
  const viva = bj && !bj.fin
  e.innerHTML = bolsa() + (viva ? `<div class="nvx-fila"><button class="nvx-b oro" data-a="bj" data-j="pedir">Pedir</button><button class="nvx-b oro" data-a="bj" data-j="plantar">Plantarse</button><button class="nvx-b" data-a="bj" data-j="doblar" ${bj.mano.length > 2 || T.saldo < bj.apuesta ? 'disabled' : ''}>Doblar</button></div>`
    : `${fichas()}<div class="nvx-fila"><button class="nvx-b" data-a="bj-cero">Borrar</button><output>${num(apuesta)} V</output><button class="nvx-b oro" data-a="bj" data-j="repartir" ${(apuesta < 10 || apuesta > T.saldo) ? 'disabled' : ''}>Repartir</button></div>`)
}
const jugarBJ = j => puede() ? hacer(async () => {
  const antes = j === 'repartir' ? { mano: [], fin: 'x' } : bj
  const r = await pedir('blackjack', { p_accion: j, ...(j === 'repartir' && { p_apuesta: apuesta }) })
  bj = r
  if (r.fin && !quieto.matches) { // primero tu carta; luego la banca enseña la suya
    if (T) T.saldo = r.saldo
    pintaMano(antes, r, true); $('.nvx-bj-barra').innerHTML = ''
    if (r.saldo - r.premio >= 0) $$('.nvx-saldo b').forEach(b => { b.textContent = num(r.saldo - r.premio) })
    await espera(j === 'repartir' ? 1300 : j === 'plantar' ? 250 : 800)
    pintaMano({ mano: r.mano, fin: '' }, r)
    await espera(300 * (r.banca.length - 1))
  } else pintaMano(antes, r)
  ponSaldo(r.saldo)
}) : entrar()

// Apuestas del draft: las mismas que salen en "En vivo"
let M = null, P = null, lado = null
async function pintaDraft() {
  const e = $('#nvx-juego')
  if (!M) e.innerHTML = '<section class="nvx-caja"><p>Mirando si hay draft…</p></section>'
  try { [M, P] = await Promise.all([pedir('mercado'), pedir('panel')]) } catch (x) { if (!M) e.innerHTML = `<section class="nvx-caja"><p>${h(x.message)}</p></section>`; return }
  if (juego !== 'draft' || pagina !== 'casino' || !$('#nvx-juego')) return
  const d = P?.draft
  if (!M?.totales || !d || d.equipos.length < 2) { $('#nvx-juego').innerHTML = '<section class="nvx-caja nvx-vacio"><h2>No hay ningún draft en marcha</h2><p>Cuando empiece uno podrás apostar aquí por el equipo que crees que va a ganar.</p></section>'; return }
  const s = M.totales.reduce((a, b) => a + b, 0), abierta = d.fase !== 'terminado', mio = M.mio; if (mio) lado = mio.lado
  $('#nvx-juego').innerHTML = `<section class="nvx-caja"><h2>¿Quién gana? <small>${num(s)} V en juego</small></h2><div class="nvx-equipos">${d.equipos.map((q, i) => `<button data-a="lado" data-l="${i}" aria-pressed="${lado === i}" ${!abierta || (mio && mio.lado !== i) ? 'disabled' : ''} class="${M.resuelto === i ? 'gano' : ''}"><b data-login>${h(q.capitan)}</b><span class="nvx-tira"><i style="width:${s ? M.totales[i] / s * 100 : 0}%"></i></span><small>${num(M.totales[i])} V${M.resuelto === i ? ' · Ganó' : M.totales[i] ? ` · Ahora paga x${(s / M.totales[i]).toLocaleString('es', { maximumFractionDigits: 1 })}` : ' · Sin apuestas'}</small></button>`).join('')}</div>
  ${mio ? `<p>${M.resuelto !== null ? (mio.premio ? `Has cobrado ${num(mio.premio)} V.` : 'Esta vez no has acertado.') : `Llevas ${num(mio.cuantos)} V por ${h(d.equipos[mio.lado].capitan)}.`}</p>` : ''}
  <p class="nvx-nota">Los que aciertan se reparten todo el bote según lo que puso cada uno. Una vez elegido el equipo no se puede cambiar.</p></section>
  ${abierta ? `<div class="nvx-barra">${bolsa()}${fichas()}<div class="nvx-fila"><button class="nvx-b oro" data-a="votar" ${lado === null ? 'disabled' : ''}>${lado === null ? 'Elige un equipo' : `Apostar ${num(ficha)} V por ${h(d.equipos[lado].capitan)}`}</button></div></div>` : ''}`
  vestir()
}
const votar = () => T.yo ? hacer(async () => { if (ficha > T.saldo) throw Error('No te quedan Voltios para esa ficha.'); await pedir('votar', { p_draft: M.draft, p_lado: lado, p_cuantos: ficha }); if (!VALORES.includes(ficha)) ficha = 25; await cargar(); await pintaDraft(); avisar('Apuesta hecha.') }) : entrar()

// Dar Voltios e intercambiar auras: en gente.js
const G = crearGente({ $, h, num, pedir, hacer, avisar, entrar, cargar, conAura, sesion, T: () => T, pinta: () => pinta(), enMercado: () => pagina === 'mercado' })

// Pulsaciones --------------------------------------------------------------------------
const ACCIONES = {
  'ir-enc': () => { location.hash = 'encargos'; scrollTo(0, 0) },
  ...J.acciones, ...ON.acciones, ...G.acciones, entrar, reiniciar: () => hacer(async () => { await pedir('reiniciar'); bj = undefined; J.olvidar(); mesa.clear(); pasos = []; await cargar(); pinta() }), abrir: b => abrirSobre(b.dataset.s), aura: b => ponerAura(b.dataset.id), cerrar: () => $('dialog.nvx-abrir').close(),
  hecha: b => hacer(async () => { await pedir('marcar_encargo', { p_vale: +b.dataset.v, p_hecho: b.dataset.h === '1' }); await traerEncargos(); pintaEncargos() }), 'ver-enc': b => { verHechos = b.dataset.h === '1'; pintaEncargos() },
  juego: b => { if (girando || ocupado) return; if (PRUEBA && b.dataset.j === 'draft') { location.hash = 'en-vivo'; return } allin = false; if (!VALORES.includes(ficha)) ficha = 25; juego = b.dataset.j; pintaCasino(); vestir(); scrollTo(0, 0) },
  allin: () => {
    if (!puede()) return entrar()
    if (juego !== 'draft' && T.saldo < 10 && juego !== 'ruleta' || T.saldo < 1) return avisar('No te quedan Voltios para apostar.')
    if (juego === 'online') return ON.ficha(TOPE)
    if (J.apuestas[juego] !== undefined) { J.apuestas[juego] = todo(); J.mandos[juego](); return }
    if (juego === 'blackjack') { apuesta = todo(); botonesBJ(); return }
    if (juego === 'draft') { ficha = todo(); $$('.nvx-ficha').forEach(x => x.setAttribute('aria-pressed', !x.dataset.n)); if (lado !== null && P?.draft) $('[data-a=votar]').textContent = `Apostar ${num(ficha)} V por ${P.draft.equipos[lado].capitan}`; return }
    allin = !allin; marcaFicha(); if (allin) avisar('Toca en la mesa dónde lo pones todo.')
  },
  ficha: b => { ficha = +b.dataset.n; allin = false; if (juego === 'online') return ON.ficha(ficha); if (J.apuestas[juego] !== undefined) { J.apuestas[juego] = Math.min(TOPE, J.apuestas[juego] + ficha); J.mandos[juego](); return } if (juego === 'blackjack') { apuesta = Math.min(TOPE, apuesta + ficha); botonesBJ(); return } $$('.nvx-ficha').forEach(x => x.setAttribute('aria-pressed', x === b)); if (juego === 'draft' && lado !== null && P?.draft) $('[data-a=votar]').textContent = `Apostar ${num(ficha)} V por ${P.draft.equipos[lado].capitan}` },
  poner: b => ponerFicha(b.dataset.t, b.dataset.v), girar,
  deshacer: () => { const [k, n] = pasos.pop() ?? []; if (!k) return; const q = mesa.get(k) - n; q > 0 ? mesa.set(k, q) : mesa.delete(k); pintaFichas() },
  limpiar: () => { mesa.clear(); pasos = []; pintaFichas() },
  repetir: () => { const s = [...anterior.values()].reduce((a, b) => a + b, 0); if (s > T.saldo) return avisar('No te quedan Voltios para repetir.'); mesa = new Map(anterior); pasos = [...mesa]; pintaFichas() },
  bj: b => jugarBJ(b.dataset.j), 'bj-cero': () => { apuesta = 0; botonesBJ() },
  lado: b => { lado = +b.dataset.l; pintaDraft() }, votar,
}
addEventListener('click', e => { const b = e.target.closest?.('#nvx [data-a], dialog.nvx-abrir [data-a]'); if (b && !b.disabled) ACCIONES[b.dataset.a]?.(b) })
addEventListener('submit', e => { const f = e.target.closest?.('.nvx-vale'); if (!f) return; e.preventDefault(); hacer(async () => { await pedir('pedir_carta', { p_vale: +f.dataset.v, p_idea: f.idea.value }); f.classList.remove('nvx-pide'); const d = $('dialog.nvx-abrir[open]'); if (d) d.close(); await cargar(); pinta(); avisar('Enviada a los administradores. La verás en Cartas cuando esté hecha.') }) })

// Panel de administradores: un encargo por carta, con el mensaje de cada jugador
let encargos = null, verHechos = false
const porHacer = () => encargos?.filter(e => e.estado === 'pedido').length ?? 0
async function traerEncargos() {
  const antes = encargos && new Set(encargos.filter(e => e.estado === 'pedido').map(e => e.id))
  encargos = await pedir('encargos')
  const nuevos = antes ? encargos.filter(e => e.estado === 'pedido' && !antes.has(e.id)) : []
  if (nuevos.length) avisar(nuevos.length === 1 ? `Nuevo encargo de ${nuevos[0].login}.` : `${nuevos.length} encargos nuevos.`)
  botones(); const b = $('.nvx-nav[data-p=encargos] em'); if (b) { b.textContent = porHacer(); b.hidden = !porHacer() }
  return nuevos.length
}
const cuando = t => new Date(t).toLocaleString('es', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
function pintaEncargos() {
  if (T && !T.admin) { main.innerHTML = '<section class="nvx-caja nvx-vacio"><h2>Solo para administradores</h2><p>Aquí llegan los mensajes de quien gana una carta.</p></section>'; return }
  if (!encargos) { main.innerHTML = '<p class="nvx-espera" role="status">Abriendo…</p>'; return }
  const lista = encargos.filter(e => (e.estado === 'hecho') === verHechos).sort((a, b) => (a.estado === 'nuevo') - (b.estado === 'nuevo')), hechos = encargos.filter(e => e.estado === 'hecho').length, gente = [...new Set(lista.map(e => e.login))]
  main.innerHTML = `<header class="nvx-cab"><h1>Encargos</h1></header>
  <div class="nvx-dos" role="group" aria-label="Qué encargos ver"><button data-a="ver-enc" data-h="0" aria-pressed="${!verHechos}">Por hacer <b>${porHacer()}</b></button><button data-a="ver-enc" data-h="1" aria-pressed="${verHechos}">Hechas <b>${hechos}</b></button></div>
  ${gente.length ? `<div class="nvx-enc">${gente.map(l => { const suyos = lista.filter(e => e.login === l), a = suyos[0].avatar; return `<section class="nvx-caja"><header>${a && /^https:/.test(a) ? `<img src="${h(a)}" alt="">` : `<i>${h(l[0])}</i>`}<h2><span>${h(l)}</span></h2><small>${suyos.length} ${suyos.length === 1 ? 'carta' : 'cartas'}</small></header>${suyos.map(e => `<article class="r-${e.con_fondo ? 'carta_fondo' : 'carta'}"><h3><i></i>${e.con_fondo ? 'Carta con fondo' : 'Solo carta'}</h3>${e.idea ? `<blockquote>${h(e.idea)}</blockquote>` : '<p class="nvx-falta">Todavía no ha escrito su mensaje.</p>'}<div class="nvx-pie"><small>${e.sobre ? `Sobre ${h(e.sobre)}, ` : ''}${cuando(e.pedido ?? e.creado)}${e.hecho ? `. Hecha por ${h(e.hecho_por)}` : ''}</small>${e.estado === 'nuevo' ? '' : `<button class="nvx-b ${verHechos ? '' : 'oro'}" data-a="hecha" data-v="${e.id}" data-h="${verHechos ? 0 : 1}">${verHechos ? 'Volver a por hacer' : 'Marcar como hecha'}</button>`}</div></article>`).join('')}</section>` }).join('')}</div>` : `<section class="nvx-caja nvx-vacio"><h2>${verHechos ? 'Aún no hay cartas hechas' : 'No hay encargos por hacer'}</h2><p>${verHechos ? 'Aquí quedarán las que marques como hechas.' : 'Cuando alguien gane una carta, su mensaje aparecerá aquí.'}</p></section>`}
  <p class="nvx-nota">Haz la carta en la sección Cartas y luego márcala aquí. El jugador puede cambiar su mensaje hasta que la marques.</p>`
  vestir()
}

// Páginas y menú -------------------------------------------------------------------------
const pinta = () => { if (!pagina || !main.isConnected) return; if (pagina === 'encargos') pintaEncargos(); else { pagina === 'mercado' ? pintaMercado() : pintaCasino(); if (juego !== 'online') obligar() } vestir() }
const ICONOS = { encargos: '<path d="M4 13h4l2 3h4l2-3h4M4 13v6h16v-6L17 5H7z"/>', mercado: '<path d="M4 9h16l-1.200 11H5.200zM8 9V7a4 4 0 0 1 8 0v2"/><path d="m12.500 11.500-2.500 3h4l-2.500 3"/>', casino: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><path d="M12 3v4.500M12 16.500V21M3 12h4.500M16.500 12H21"/>' }
function botones() {
  const m = $('nav.menu'); if (!m) return
  let tras = m.firstElementChild
  for (const [k, n] of [['mercado', 'Mercado'], ['casino', 'Casino'], ...(T?.admin ? [['encargos', 'Encargos']] : [])]) {
    let b = $(`.nvx-nav[data-p=${k}]`, m)
    if (!b) {
      b = document.createElement('button'); b.className = 'nvx-nav'; b.dataset.p = k
      b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[k]}</svg><span>${n}</span>${k === 'encargos' ? `<em ${porHacer() ? '' : 'hidden'}>${porHacer()}</em>` : ''}`
      b.onclick = () => { location.hash = k; scrollTo(0, 0) }
      tras.after(b); marcar()
    }
    tras = b
  }
  if (!T?.admin) $('.nvx-nav[data-p=encargos]', m)?.remove()
  G.marca()
}
const marcar = () => $$('.nvx-nav').forEach(b => b.dataset.p === pagina ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'))
async function ir() {
  const inv = location.hash.match(/^#sala-([A-Za-z0-9]{5})$/)?.[1]
  if (inv) { history.replaceState(null, '', '#casino'); juego = ''; setTimeout(async () => { if (!T) await cargar().catch(() => {}); ON.unirse(inv.toUpperCase()) }, 0) }
  const p = ['#mercado', '#casino', '#encargos'].includes(location.hash) ? location.hash.slice(1) : '', antes = pagina
  pagina = p; document.documentElement.classList.toggle('nvx-on', !!p); main.hidden = !p; marcar(); montar()
  // La web vuelve a leer el saldo al salir de aquí
  if (!p) { $('dialog.nvx-abrir[open]')?.close(); if (antes) document.dispatchEvent(new Event('visibilitychange')); return }
  if (!T) main.innerHTML = '<p class="nvx-espera" role="status">Abriendo…</p>'; else pinta()
  if (pagina === 'encargos' && T?.admin) traerEncargos().then(pinta).catch(() => {})
  try { await cargar(); if (!girando && !ocupado) pinta(); if (T.yo) G.entrarEnMercado() } catch (e) { console.error(e); if (!T) main.innerHTML = `<section class="nvx-caja nvx-vacio"><h2>No se ha podido abrir</h2><p>${h(e.message)}</p><button class="nvx-b oro" onclick="location.reload()">Volver a cargar</button></section>` }
}
function montar() { const c = $('.cabecera'); if (!c || main.previousElementSibling === c) return; const nueva = !main.isConnected; c.after(main); if (nueva && T) pinta() }

// Auras en toda la web: se busca cada nombre y se le pone la suya. Solo se añade un atributo, así no se molesta a React.
let quieroVestir = 0
function vestir() {
  const raiz = $('#root') ?? document.body
  $$('[data-aura]', raiz).forEach(e => { if (!e.closest('#nvx .nvx-auras, #nvx .nvx-ultimos') && e.dataset.nvx && auras[e.textContent] !== e.dataset.aura) { delete e.dataset.aura; delete e.dataset.nvx } })
  if (!Object.keys(auras).length) return
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT)
  for (let t; (t = w.nextNode());) {
    const a = Object.hasOwn(auras, t.data) && auras[t.data], e = t.parentElement
    if (a && !e.dataset.aura && e.childNodes.length === 1 && !e.closest('svg, textarea, option, code, button.nvx-b, .nvx-mini')) { e.dataset.aura = a; e.dataset.nvx = 1 }
  }
}
const pronto = () => { if (!quieroVestir) quieroVestir = setTimeout(() => { quieroVestir = 0; montar(); botones(); vestir() }, 60) }
const traerAuras = () => pedir('auras').then(a => { auras = a ?? {}; if (PRUEBA) { delete auras.ttl_mongraal; if (T?.puesta) auras.ttl_mongraal = T.puesta } vestir() }).catch(() => {})
new MutationObserver(pronto).observe($('#root') ?? document.body, { childList: true, subtree: true, characterData: true })
addEventListener('hashchange', ir)
addEventListener('storage', e => { if (e.key === SESION) { T = null; bj = undefined; J.olvidar(); ON.olvidar(); G.olvidar(); ir() } })
let quien = sesion()?.user?.id
setInterval(() => { if (document.hidden) return; const q = sesion()?.user?.id; if (q !== quien) { quien = q; T = null; encargos = null; botones(); if (q && !pagina) cargar().then(G.entrarEnMercado).catch(() => {}); bj = undefined; J.olvidar(); ON.olvidar(); G.olvidar(); mesa.clear(); pasos = []; if (pagina) ir() } }, 2000)
setInterval(() => { if (!document.hidden) { traerAuras(); if (pagina === 'casino' && juego === 'draft' && !ocupado) pintaDraft() } }, 15000)
setInterval(() => { if (!document.hidden && T?.admin) traerEncargos().then(n => { if (pagina === 'encargos' && (n || !$('.nvx-enc'))) pintaEncargos() }).catch(() => {}) }, 30000)
botones(); ir(); traerAuras(); if (sesion() && !pagina) cargar().then(G.entrarEnMercado).catch(() => {})
try { const c = sesion() && sessionStorage.getItem('nvx-sala'); if (c) { sessionStorage.removeItem('nvx-sala'); location.hash = 'sala-' + c } } catch { /* sin memoria */ }
setInterval(() => { if (!document.hidden && pagina === 'casino' && !juego && !ocupado) ON.mirar().catch(() => {}) }, 5000)
