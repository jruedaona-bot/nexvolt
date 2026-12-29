// Juegos de fútbol del casino: penaltis, regates, tragaperras y plinko. mercado.js le pasa sus herramientas.
export function crearJuegos({ $, $$, num, pedir, hacer, espera, quieto, ponSaldo, pintarSaldo, fichas, bolsa, entrar, T, RAIZ, actual }) {
  const apuestas = { penaltis: 50, regates: 50, tragaperras: 25, plinko: 25 }
  const caja = () => $('#nvx-juego'), puede = () => T() && (T().yo || T().invitado)
  const veces = x => 'x' + x.toLocaleString('es', { maximumFractionDigits: 1 })
  const res = (r, extra = '') => r.premio > r.apuesta ? `<b class="bien">Ganas ${num(r.premio - r.apuesta)} V</b>${extra}` : r.premio === r.apuesta ? 'Recuperas lo apostado' : r.premio ? `Recuperas ${num(r.premio)} V de ${num(r.apuesta)}` : `Pierdes ${num(r.apuesta)} V`
  const barra = (j, verbo, accion, medio = '') => `${bolsa()}${medio}${fichas()}<div class="nvx-fila"><button class="nvx-b" data-a="ap-cero">Borrar</button><output>${num(apuestas[j])} V</output><button class="nvx-b oro" data-a="${accion}" ${puede() && (apuestas[j] < 10 || apuestas[j] > T().saldo) ? 'disabled' : ''}>${verbo}</button></div>`
  const pon = (j, html) => { const b = $('.nvx-barra'); if (b && actual() === j) b.innerHTML = html }
  const dicho = t => { const d = $('.nvx-voz'); if (d) d.innerHTML = t }

  // PENALTIS ---------------------------------------------------------------------------
  let pen, ultLado = 1
  const LADOS = ['Izquierda', 'Centro', 'Derecha']
  const balon = `<circle r="15" fill="#fff"/><path d="M0-6.500 6.200-2 3.800 5.300H-3.800L-6.200-2z" fill="#14172a"/><path d="M0-6.500V-15M6.200-2 14.200-4.600M3.800 5.300 8.800 12.100M-3.800 5.300-8.800 12.100M-6.200-2-14.200-4.600" stroke="#14172a" stroke-width="2"/><path d="M-5-14.200 0-11 5-14.200M14.900-1.500 11.500 4 13 8M-14.900-1.500-11.500 4-13 8M-4 14.400 0 12 4 14.400" fill="none" stroke="#14172a" stroke-width="2.500"/>`
  const portero = `<g class="nvx-port"><ellipse class="nvx-som" cy="98" rx="36" ry="6" fill="#000" opacity=".4"/><g class="nvx-cuerpo"><path d="M-10 50-17 94M10 50 17 94" stroke="#0d1430" stroke-width="13" stroke-linecap="round"/><path d="M-15 76-17 92M15 76 17 92" stroke="#e9bf62" stroke-width="12" stroke-linecap="round"/><path d="M-19 7-47-24M19 7 47-24" stroke="#2f7dff" stroke-width="13" stroke-linecap="round"/><circle cx="-51" cy="-29" r="9.500" fill="#fff" stroke="#e9bf62" stroke-width="3"/><circle cx="51" cy="-29" r="9.500" fill="#fff" stroke="#e9bf62" stroke-width="3"/><path d="M-22 0Q0-8 22 0L18 54H-18z" fill="#2f7dff"/><path d="M-20 10 20 10" stroke="#e9bf62" stroke-width="4"/><text y="42" text-anchor="middle" font-size="24" font-weight="700" fill="#fff" font-family="Saira">1</text><path d="M-7-14h14v12H-7z" fill="#a8714c"/><circle cy="-26" r="14.500" fill="#c08458"/><path d="M-14.500-26a14.500 14.500 0 0 1 29 0Q0-36-14.500-26z" fill="#1a120e"/></g></g>`
  const red = (() => { let s = ''; for (let x = 60; x <= 540; x += 20) s += `M${x} 62V250`; for (let y = 82; y < 250; y += 20) s += `M52 ${y}H548`; return s })()
  const campo = `<svg viewBox="0 0 600 400" class="nvx-porteria" role="img" aria-label="Portería"><defs><linearGradient id="nvx-noche" x2="0" y2="1"><stop stop-color="#050a1e"/><stop offset="1" stop-color="#12357f"/></linearGradient><linearGradient id="nvx-hierba" x2="0" y2="1"><stop stop-color="#0c5a31"/><stop offset="1" stop-color="#0f7a41"/></linearGradient><radialGradient id="nvx-foco"><stop stop-color="#cfe4ff" stop-opacity=".8"/><stop offset="1" stop-color="#cfe4ff" stop-opacity="0"/></radialGradient></defs>
    <path fill="url(#nvx-noche)" d="M0 0h600v252H0z"/>${Array.from({ length: 5 }, (_, f) => Array.from({ length: 41 }, (_, i) => `<circle cx="${i * 15 + f % 2 * 7}" cy="${150 + f * 20}" r="6" fill="${['#1c3f8f', '#0c1f55', '#28549f', '#0f2a6b', '#b98a37'][(i * 7 + f * 3) % 5]}" opacity=".5"/>`).join('')).join('')}
    <circle cx="70" cy="24" r="90" fill="url(#nvx-foco)"/><circle cx="530" cy="24" r="90" fill="url(#nvx-foco)"/>
    <path fill="url(#nvx-hierba)" d="M0 250h600v150H0z"/><path d="M0 250h600v24H0zM0 304h600v36H0z" fill="#fff" opacity=".05"/><path d="M0 251H600M20 400 90 292H510L580 400" fill="none" stroke="#fff" stroke-width="3" opacity=".75"/>
    <path d="M52 62h496v188H52z" fill="#02071a" opacity=".45"/><path class="nvx-red" d="${red}" stroke="#dfe8ff" stroke-width="1.300" opacity=".5" fill="none"/>
    ${[0, 1, 2].map(i => `<path class="nvx-zona z${i}" data-a="tirar" data-l="${i}" d="M${52 + i * 165.300} 62h165.300v188H${52 + i * 165.300}z"/>`).join('')}
    <path d="M52 252V60H548V252" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>
    <g transform="translate(300 152)">${portero}</g><ellipse cx="300" cy="360" rx="6" ry="3" fill="#fff"/><g transform="translate(300 346)"><g class="nvx-balon">${balon}</g></g></svg>`
  function pintaPenaltis() {
    caja().innerHTML = `<section class="nvx-penal"><p class="nvx-voz" aria-live="polite"></p>${campo}<ol class="nvx-escalera" aria-label="Premios por racha"></ol></section><div class="nvx-barra"></div><p class="nvx-nota">El portero se tira al azar a un lado. Cada gol sube el premio, pero si te la para pierdes la apuesta. Puedes cobrar después de cualquier gol y a los 10 cobras solo.</p>`
    mandosPen()
    if (puede() && pen === undefined) pedir('penaltis', { p_accion: 'ver' }).then(r => { pen = r; if (actual() === 'penaltis') mandosPen() }).catch(() => {})
  }
  function mandosPen() {
    if (!$('.nvx-penal')) return
    const viva = pen && !pen.fin, a = viva ? pen.apuesta : apuestas.penaltis, g = pen?.goles ?? 0
    $('.nvx-penal').classList.toggle('viva', !!viva)
    const desde = Math.max(1, Math.min(6, g))
    $('.nvx-escalera').innerHTML = [0, 1, 2, 3, 4].map(i => desde + i).map(n => `<li class="${n <= g ? 'hecho' : ''} ${viva && n === g + 1 ? 'toca' : ''}"><small>${n} ${n === 1 ? 'gol' : 'goles'}</small><b>${num(Math.min(Math.max(50000, a * 50), Math.floor(a * .97 * 1.5 ** n + 1e-6)))}</b></li>`).join('')
    if (viva) { dicho(g ? `<b>${g} ${g === 1 ? 'gol' : 'goles'}</b> Llevas ${num(pen.vale)} V` : '¿A qué lado la tiras?'); pon('penaltis', `${bolsa()}<div class="nvx-fila tres">${LADOS.map((l, i) => `<button class="nvx-b oro" data-a="tirar" data-l="${i}">${l}</button>`).join('')}</div>${g ? `<button class="nvx-b nvx-cobrar" data-a="pen-cobrar">Cobrar ${num(pen.vale)} V</button>` : ''}`) }
    else { if (!pen) dicho('Elige tu apuesta y empieza la tanda.'); pon('penaltis', barra('penaltis', pen ? 'Otra tanda' : 'Empezar', 'pen-empezar')) }
  }
  const anim = (e, k, o) => e?.animate(k, { fill: 'forwards', ...o }).finished.catch(() => {})
  const recolocar = () => $$('.nvx-balon,.nvx-cuerpo,.nvx-port,.nvx-som').forEach(e => e.getAnimations().forEach(a => a.cancel()))
  // El balón y el portero de un penalti; se usa también en las salas online
  async function tiro(a, po, gol) {
    if (quieto.matches || !$('.nvx-balon')) return
    const x = [-165, 0, 165][a], arriba = Math.random() < .5 ? -78 : -20, dur = 620, lado = po - 1
    anim($('.nvx-cuerpo'), [{ transform: 'none' }, { transform: 'translateY(9px)', offset: .3 }, lado ? { transform: `translate(${lado * 128}px,${gol ? 14 : 2}px) rotate(${lado * 68}deg)` } : { transform: 'translateY(-20px)' }], { duration: dur, easing: 'ease-out' })
    anim($('.nvx-som'), [{ transform: 'none' }, { transform: `translateX(${lado * 120}px)` }], { duration: dur })
    const bx = gol ? x + (a - 1) * 28 : x * .95, by = gol ? -200 + arriba * .6 : -202
    await Promise.race([anim($('.nvx-balon'), [{ transform: 'none' }, { transform: `translate(${bx}px,${by}px) scale(.62) rotate(540deg)` }], { duration: dur - 90, easing: 'cubic-bezier(.2,.6,.5,1)' }), espera(900)])
    if (gol) { anim($('.nvx-red'), [{ transform: 'none' }, { transform: 'translateY(-4px) scale(1.012)' }, { transform: 'none' }], { duration: 300, fill: 'none' }); anim($('.nvx-balon'), [{ transform: `translate(${bx}px,${by}px) scale(.62) rotate(540deg)` }, { transform: `translate(${bx}px,-112px) scale(.62) rotate(600deg)` }], { duration: 420, easing: 'ease-in' }) }
    else anim($('.nvx-balon'), [{ transform: `translate(${bx}px,${by}px) scale(.62) rotate(540deg)` }, { transform: `translate(${bx * 1.25}px,-40px) scale(.85) rotate(200deg)` }], { duration: 520, easing: 'ease-out' })
  }
  const penalti = (accion, extra = {}) => puede() ? hacer(async () => {
    if (accion === 'tirar' && (!pen || pen.fin)) return
    const r = await pedir('penaltis', { p_accion: accion, ...extra })
    if (accion === 'tirar') {
      ultLado = extra.p_lado; pon('penaltis', ''); dicho('Tira…'); $('.nvx-penal')?.classList.remove('viva')
      const gol = r.fin !== 'parado'
      await tiro(ultLado, r.portero, gol)
      dicho(gol ? '<b class="bien">¡Gol!</b>' : '<b>¡Parado!</b>'); await espera(quieto.matches ? 300 : 950)
    }
    pen = r; ponSaldo(r.saldo)
    if (r.fin) dicho(r.fin === 'parado' ? `<b>¡Parado!</b> Pierdes ${num(r.apuesta)} V` : `${res(r)} con ${r.goles} ${r.goles === 1 ? 'gol' : 'goles'}`)
    if (!r.fin || accion !== 'tirar') recolocar()
    mandosPen()
  }) : entrar()

  // REGATES ----------------------------------------------------------------------------
  let reg, defensas = 3
  const cono = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="10" r="6.500" fill="#c08458"/><path d="M13.500 10a6.500 6.500 0 0 1 13 0Q20 5 13.500 10z" fill="#1a120e"/><path d="M10 19q10-5 20 0l-2 12H12z" fill="#d3182f"/><path d="M15 31v7M25 31v7" stroke="#fff" stroke-width="5"/></svg>', bola = `<svg viewBox="-17 -17 34 34" aria-hidden="true">${balon}</svg>`
  function pintaRegates() {
    caja().innerHTML = `<section class="nvx-reg"><p class="nvx-voz" aria-live="polite"></p><div class="nvx-casillas">${Array.from({ length: 25 }, (_, i) => `<button data-a="pisar" data-c="${i}" aria-label="Casilla ${i + 1}"></button>`).join('')}</div></section><div class="nvx-barra"></div><p class="nvx-nota">Hay defensas escondidos. Cada casilla libre sube el premio; si pisas un defensa pierdes la apuesta. Cuantos más defensas, más sube. Premio máximo: 50.000 V, o 50 veces tu apuesta si pones más de 1.000 V.</p>`
    mandosReg()
    if (puede() && reg === undefined) pedir('regates', { p_accion: 'ver' }).then(r => { reg = r; if (actual() === 'regates') mandosReg() }).catch(() => {})
  }
  function mandosReg() {
    if (!$('.nvx-reg')) return
    const viva = reg && !reg.fin
    $$('.nvx-casillas button').forEach((b, i) => {
      const ab = reg?.abiertas.includes(i), ri = reg?.rivales?.includes(i); b.className = ab ? 'libre' : ri ? 'rival' + (reg.casilla === i && reg.fin === 'quitado' ? ' pisada' : '') : ''
      const h = ab ? bola : ri ? cono : ''; if (b.innerHTML.length !== h.length && (h || b.innerHTML)) b.innerHTML = h
      b.disabled = !viva || ab; b.setAttribute('aria-label', `Casilla ${i + 1}${ab ? ', libre' : ri ? ', defensa' : ''}`)
    })
    if (viva) { const n = reg.abiertas.length; dicho(n ? `<b>${num(reg.vale)} V</b> La siguiente: ${num(reg.siguiente)} V` : `Toca una casilla. La primera: ${num(reg.siguiente)} V`); pon('regates', `${bolsa()}<div class="nvx-fila"><button class="nvx-b oro" data-a="reg-cobrar" ${n ? '' : 'disabled'}>${n ? `Cobrar ${num(reg.vale)} V` : 'Haz el primer regate'}</button></div>`) }
    else { dicho(!reg ? 'Regatea hacia la portería sin pisar un defensa.' : reg.fin === 'quitado' ? `<b>¡Te la han quitado!</b> Pierdes ${num(reg.apuesta)} V` : res(reg)); pon('regates', barra('regates', reg ? 'Otra vez' : 'Empezar', 'reg-empezar', `<div class="nvx-fila nvx-def" role="group" aria-label="Defensas">${[3, 5, 8].map(n => `<button class="nvx-b" data-a="defensas" data-n="${n}" aria-pressed="${defensas === n}">${n} defensas</button>`).join('')}</div>`)) }
  }
  const regate = (accion, extra = {}) => puede() ? hacer(async () => { const r = await pedir('regates', { p_accion: accion, ...extra }); reg = r; ponSaldo(r.saldo); mandosReg() }) : entrar()

  // TRAGAPERRAS -------------------------------------------------------------------------
  const oro = 'fill="#f0c25a" stroke="#6b430f" stroke-width="2" stroke-linejoin="round"'
  const SIM = {
    balon: ['Balón', 5, `<g transform="translate(32 32) scale(1.600)">${balon}</g>`],
    bota: ['Bota', 10, '<path d="M8 18 24 14 34 28Q46 32 56 36 60 42 56 46H12Q6 44 8 34z" fill="#2f7dff" stroke="#bcd6ff" stroke-width="2" stroke-linejoin="round"/><path d="M26 22 34 18M30 28 38 23" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M12 40H57" stroke="#fff" stroke-width="3"/><path d="M16 46v7M26 46v7M42 46v7M52 46v7" stroke="#bcd6ff" stroke-width="4"/>'],
    guante: ['Guante', 20, '<path d="M18 58V36L10 28Q8 22 14 22L20 28V12Q20 7 24 7T28 12V8Q28 4 32 4T36 8V12Q36 8 40 8T44 12V18Q44 14 48 14T52 18V38Q52 46 46 50V58z" fill="#22b573" stroke="#d6ffe9" stroke-width="2" stroke-linejoin="round"/><path d="M28 12V28M36 12V28M44 18V30M18 50H46" stroke="#d6ffe9" stroke-width="2.500"/>'],
    copa: ['Copa', 50, `<path d="M16 8H48V20Q48 36 36 40V48H44V56H20V48H28V40Q16 36 16 20z" ${oro}/><path d="M16 12H8Q8 28 20 30M48 12H56Q56 28 44 30" fill="none" stroke="#f0c25a" stroke-width="4"/><path d="M24 14V26" stroke="#fff6d6" stroke-width="4" stroke-linecap="round"/>`],
    corona: ['Corona', 100, `<path d="M8 50 5 18 20 32 32 10 44 32 59 18 56 50z" ${oro}/><circle cx="32" cy="42" r="4.500" fill="#d3182f"/><circle cx="18" cy="43" r="3.500" fill="#2f7dff"/><circle cx="46" cy="43" r="3.500" fill="#2f7dff"/>`],
    rayo: ['Rayo', 1000, '<path d="M38 3 12 36H28L22 61 52 25H35z" fill="#8fd0ff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>'],
  }, NS = Object.keys(SIM), dib = k => `<svg viewBox="0 0 64 64" role="img" aria-label="${SIM[k][0]}">${SIM[k][2]}</svg>`
  let sale = ['copa', 'rayo', 'corona']
  function pintaTragaperras() {
    caja().innerHTML = `<section class="nvx-slot"><p class="nvx-voz" aria-live="polite">Tres iguales y ganas.</p><div class="nvx-rodillos">${sale.map(k => `<div><span class="nvx-tira2">${dib(k)}</span></div>`).join('')}</div><ul class="nvx-pagos">${NS.slice().reverse().map(k => `<li>${dib(k)}${dib(k)}${dib(k)}<b>x${num(SIM[k][1])}</b></li>`).join('')}<li class="dos">Dos balones, donde sea<b>x1,5</b></li></ul></section><div class="nvx-barra">${barra('tragaperras', 'Jugar', 'slot')}</div>`
  }
  const slot = () => puede() ? hacer(async () => {
    const ap = apuestas.tragaperras, r = await pedir('tragaperras', { p_apuesta: ap }); pintarSaldo(r.saldo - r.premio)
    const antes = sale; sale = r.rodillos; const e = $$('.nvx-rodillos>div'); e.forEach(x => x.classList.remove('gana'))
    if (e.length && !quieto.matches) {
      dicho('…'); $('[data-a=slot]').disabled = true
      await Promise.all(e.map((x, i) => { const n = 14 + i * 7; x.innerHTML = `<span class="nvx-tira2">${[r.rodillos[i], ...Array.from({ length: n - 1 }, () => NS[Math.floor(Math.random() * 6)]), antes[i]].map(dib).join('')}</span>`; return Promise.race([anim(x.firstChild, [{ transform: `translateY(${-100 * n / (n + 1)}%)` }, { transform: 'translateY(1.200%)', offset: .92 }, { transform: 'none' }], { duration: 1000 + i * 550, easing: 'cubic-bezier(.2,.5,.3,1)' }), espera(1400 + i * 550)]) }))
    } else e.forEach((x, i) => { x.innerHTML = `<span class="nvx-tira2">${dib(r.rodillos[i])}</span>` })
    if (r.premio) e.forEach((x, i) => { if (r.por > 2 || r.rodillos[i] === 'balon') x.classList.add('gana') })
    dicho(res(r, ` (${veces(r.por)})`)); ponSaldo(r.saldo); pon('tragaperras', barra('tragaperras', 'Jugar', 'slot'))
  }) : entrar()

  // PLINKO ------------------------------------------------------------------------------
  const PREMIOS = [13, 3, 1.3, .7, .3, .7, 1.3, 3, 13], PX = 44, PY = 38
  function pintaPlinko() {
    caja().innerHTML = `<section class="nvx-plk"><p class="nvx-voz" aria-live="polite">Suelta el balón y mira dónde cae.</p><svg viewBox="0 0 400 400" role="img" aria-label="Tablero de plinko">${Array.from({ length: 8 }, (_, f) => Array.from({ length: f + 3 }, (_, i) => `<circle cx="${200 + (i - (f + 2) / 2) * PX}" cy="${44 + f * PY}" r="5" fill="#ffe9ad"/>`).join('')).join('')}${PREMIOS.map((x, i) => `<g class="nvx-hueco h${i} ${x >= 3 ? 'alto' : x > 1 ? 'medio' : ''}" transform="translate(${200 + (i - 4) * PX} 362)"><rect x="-20" y="-18" width="40" height="36" rx="5"/><text y="6" text-anchor="middle">${x.toLocaleString('es')}</text></g>`).join('')}<g class="nvx-bolaplk" transform="translate(200 14)"><g><g transform="scale(.720)">${balon}</g></g></g></svg></section><div class="nvx-barra">${barra('plinko', 'Soltar', 'plinko')}</div><p class="nvx-nota">El número de abajo multiplica tu apuesta. En los bordes hay más premio, pero es más difícil llegar.</p>`
  }
  const soltar = () => puede() ? hacer(async () => {
    const r = await pedir('plinko', { p_apuesta: apuestas.plinko }); pintarSaldo(r.saldo - r.premio)
    $$('.nvx-hueco.cae').forEach(e => e.classList.remove('cae')); const b = $('.nvx-bolaplk>g'); b?.getAnimations().forEach(a => a.cancel())
    let x = 0; const k = [{ transform: 'translate(0,0)', easing: 'ease-in' }]
    r.camino.forEach((d, f) => { k.push({ transform: `translate(${x}px,${16 + f * PY}px)`, easing: 'cubic-bezier(.2,.7,.6,1)' }); const nx = x + (d ? PX : -PX) / 2; k.push({ transform: `translate(${(x + nx) / 2}px,${8 + f * PY}px)`, easing: 'ease-in' }); x = nx })
    k.push({ transform: `translate(${x}px,324px)` })
    if (b) { dicho('Cae…'); $('[data-a=plinko]').disabled = true; await Promise.race([anim(b, k, { duration: quieto.matches ? 1 : 2300 }), espera(2600)]) }
    $(`.nvx-hueco.h${r.hueco}`)?.classList.add('cae'); dicho(res(r, ` (${veces(r.por)})`)); ponSaldo(r.saldo); pon('plinko', barra('plinko', 'Soltar', 'plinko'))
  }) : entrar()

  const mandos = { penaltis: mandosPen, regates: mandosReg, tragaperras: () => pon('tragaperras', barra('tragaperras', 'Jugar', 'slot')), plinko: () => pon('plinko', barra('plinko', 'Soltar', 'plinko')) }
  const hierba = '<rect y="92" width="200" height="38" fill="#0f7a41"/>', porte = '<path d="M30 94V22H170V94" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M44 25V92M58 25V92M72 25V92M86 25V92M100 25V92M114 25V92M128 25V92M142 25V92M156 25V92M33 38H167M33 52H167M33 66H167M33 80H167" stroke="#dfe8ff" opacity=".4"/>'
  const muñeco = (x, y, c, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})"><circle cy="-30" r="8" fill="#c08458"/><path d="M-8-30a8 8 0 0 1 16 0Q0-36-8-30z" fill="#1a120e"/><path d="M-12-19Q0-25 12-19L10 8H-10z" fill="${c}"/><path d="M-6 8-8 26M6 8 8 26" stroke="#0d1430" stroke-width="7" stroke-linecap="round"/></g>`
  const lam = x => `<svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${x}</svg>`
  const arte = {
    penaltis: lam(`${hierba}${porte}<g transform="translate(100 62) scale(.480)">${portero}</g><g transform="translate(100 114) scale(.700)">${balon}</g>`),
    duelo: lam(`${hierba}${porte}${muñeco(62, 90, '#2f7dff', 1.250)}${muñeco(138, 90, '#d3182f', 1.250)}<g transform="translate(100 110) scale(.750)">${balon}</g>`),
    equipo: lam(`${hierba}${porte}${muñeco(48, 90, '#e9bf62', 1.050)}${muñeco(82, 94, '#e9bf62', 1.200)}${muñeco(118, 94, '#e9bf62', 1.200)}${muñeco(152, 90, '#e9bf62', 1.050)}<g transform="translate(100 118) scale(.550)">${balon}</g>`),
    regates: lam(Array.from({ length: 12 }, (_, i) => { const x = 34 + i % 4 * 34, y = 12 + Math.floor(i / 4) * 36; return `<rect x="${x}" y="${y}" width="30" height="32" rx="4" fill="${[1, 6].includes(i) ? '#0c5a31' : i === 9 ? '#5a0d18' : '#2456c4'}" stroke="#ffffff66"/>${[1, 6].includes(i) ? `<g transform="translate(${x + 15} ${y + 16}) scale(.700)">${balon}</g>` : i === 9 ? muñeco(x + 15, y + 19, '#d3182f', .45) : ''}` }).join('')),
    tragaperras: lam(['copa', 'rayo', 'corona'].map((k, i) => `<rect x="${22 + i * 54}" y="34" width="48" height="60" rx="6" fill="#eef1fb"/><svg x="${26 + i * 54}" y="44" width="40" height="40" viewBox="0 0 64 64">${SIM[k][2]}</svg>`).join('') + '<rect x="14" y="26" width="172" height="76" rx="10" fill="none" stroke="#e2b04f" stroke-width="5"/>'),
    plinko: lam(Array.from({ length: 5 }, (_, f) => Array.from({ length: f + 3 }, (_, i) => `<circle cx="${100 + (i - (f + 2) / 2) * 22}" cy="${20 + f * 20}" r="3.500" fill="#ffe9ad"/>`).join('')).join('') + `<g transform="translate(111 50) scale(.600)">${balon}</g><path d="M22 118h26v-8H22zM152 118h26v-8h-26z" fill="#b3121f"/><path d="M54 118h26v-8H54zM120 118h26v-8h-26z" fill="#8a5a10"/><path d="M86 118h28v-8H86z" fill="#22305c"/>`),
    draft: lam('<path d="M72 26 40 44l12 26 12-5v50h72V65l12 5 12-26-32-18a28 20 0 0 1-56 0z" fill="#2f7dff" stroke="#e9bf62" stroke-width="4" stroke-linejoin="round"/><path d="M106 60 88 86h11l-5 20 20-28h-12z" fill="#ffe9ad"/>'),
  }
  return {
    campo, tiro, recolocar, arte,
    pinta: { penaltis: pintaPenaltis, regates: pintaRegates, tragaperras: pintaTragaperras, plinko: pintaPlinko }, apuestas, mandos,
    olvidar() { pen = undefined; reg = undefined },
    acciones: {
      'ap-cero': () => { apuestas[actual()] = 0; mandos[actual()]() },
      'pen-empezar': () => penalti('empezar', { p_apuesta: apuestas.penaltis }), 'pen-cobrar': () => penalti('cobrar'), tirar: b => penalti('tirar', { p_lado: +b.dataset.l }),
      'reg-empezar': () => regate('empezar', { p_apuesta: apuestas.regates, p_rivales: defensas }), 'reg-cobrar': () => regate('cobrar'), pisar: b => regate('pisar', { p_casilla: +b.dataset.c }),
      defensas: b => { defensas = +b.dataset.n; mandosReg() }, slot, plinko: soltar,
    },
  }
}
