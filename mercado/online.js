// Salas online: blackjack en grupo, duelo de penaltis y tanda en equipo. La base decide todo; aquí se pregunta por la sala y se pinta.
export function crearOnline({ $, $$, h, num, pedir, hacer, avisar, espera, quieto, ponSaldo, pintarSaldo, fichas, entrar, T, J, RAIZ, naipe, conNombre, activo, abrir, volver }) {
  const MODOS = {
    blackjack: ['Mesa de blackjack', 'Hasta 5 contra la banca', 'Todos en la misma mesa. Cada uno apuesta lo que quiera en cada mano.'],
    duelo: ['Duelo de penaltis', '1 contra 1', 'Uno tira y el otro para. Cinco penaltis cada uno y el que gana se lleva lo de los dos.'],
    equipo: ['Tanda en equipo', 'Cooperativo, de 2 a 5', 'Tiráis por turnos. Con cada gol votáis: seguir o cobrar. Si uno falla, perdéis todos.'],
  }
  const GESTOS = ['¡Vamos!', '¡Qué suerte!', 'Uff…', '¡Golazo!', 'Jajaja', 'GG', '¡Otra!', 'Tranquilo']
  const LADOS = ['Izquierda', 'Centro', 'Derecha'], vale = (a, g) => g < 1 ? 0 : Math.min(50000, Math.floor(a * .97 * 1.5 ** g + 1e-6))
  let sala = null, lista = null, modo = '', apuesta = 50, privada = false, reloj = 0, animando = false, visto = -1, miApuesta = 50, nMano = 0
  const yo = () => sala?.gente.find(g => g.login === sala.yo), otros = () => sala.gente.filter(g => g.login !== sala.yo), dentro = () => activo() && !!sala && !!$('.nvx-sala')

  // Portada -----------------------------------------------------------------------------
  function portada() {
    return `<section class="nvx-online"><h2>Juega con gente</h2>
      ${sala ? `<button class="nvx-b oro nvx-ancho" data-a="on-abrir">Volver a tu sala ${sala.codigo}</button>` : ''}
      <div class="nvx-modos">${Object.entries(MODOS).map(([k, [n, s]]) => `<button class="nvx-modo m-${k}" data-a="on-modo" data-m="${k}" aria-expanded="${modo === k}">${artes[k]}<b>${n}</b><small>${s}</small></button>`).join('')}</div>
      ${modo ? crear() : ''}
      <div class="nvx-caja nvx-abiertas">${mesas()}</div></section>`
  }
  const crear = () => `<form class="nvx-caja nvx-crear"><h2>${MODOS[modo][0]}</h2><p>${MODOS[modo][2]}</p>
    ${modo === 'blackjack' ? '' : `<div><p>Cada uno pone <b>${num(apuesta)} V</b></p><div class="nvx-fila nvx-def">${[25, 50, 100, 250, 500, 1000].map(n => `<button type="button" class="nvx-b" data-a="on-cuanto" data-n="${n}" aria-pressed="${apuesta === n}">${num(n)}</button>`).join('')}</div></div>`}
    <div class="nvx-fila nvx-def"><button type="button" class="nvx-b" data-a="on-priv" data-p="0" aria-pressed="${!privada}">Pública</button><button type="button" class="nvx-b" data-a="on-priv" data-p="1" aria-pressed="${privada}">Con código</button></div>
    <p class="nvx-nota">${privada ? 'Solo entra quien tenga el código o el enlace.' : 'Saldrá en la lista para que entre cualquiera.'}</p><button class="nvx-b oro">Crear sala</button></form>`
  const mesas = () => `<h2>Salas abiertas</h2>${!T()?.yo ? '<p>Entra con Twitch para crear una sala o unirte a la de un amigo.</p><button class="nvx-b oro" data-a="entrar">Entrar con Twitch</button>' : `${lista?.length ? `<ul>${lista.map(s => `<li><div><b>${h(MODOS[s.juego][0])}</b><small>De ${h(s.anfitrion)}, ${s.cuantos} dentro${s.juego === 'blackjack' ? '' : `, ${num(s.apuesta)} V cada uno`}</small></div><button class="nvx-b oro" data-a="on-entrar" data-c="${s.codigo}">Entrar</button></li>`).join('')}</ul>` : `<p>${lista ? 'Ahora no hay ninguna. Crea la primera y pasa el enlace.' : 'Mirando…'}</p>`}
    <form class="nvx-codigo"><label for="nvx-cod">¿Tienes un código?</label><div><input id="nvx-cod" name="codigo" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE" required><button class="nvx-b">Unirme</button></div></form>`}`
  async function mirar() {
    if (!T()?.yo) return
    const r = await pedir('salas'); lista = r.salas
    if (r.mia && !sala) { sala = await pedir('sala', { p_version: 0 }); if ($('.nvx-online')) volver(); return }
    const e = $('.nvx-abiertas'); if (e && !e.contains(document.activeElement)) e.innerHTML = mesas()
  }
  const artes = {
    blackjack: `<span class="nvx-arte cartas">${naipe('AP', 0)}${naipe('KC', 1)}${naipe('9D', 2)}</span>`,
    duelo: `<span class="nvx-arte">${J.arte.duelo}</span>`, equipo: `<span class="nvx-arte">${J.arte.equipo}</span>`,
  }

  // Dentro de la sala -------------------------------------------------------------------
  const cara = g => `<span class="nvx-cara">${g.avatar && /^https:/.test(g.avatar) ? `<img src="${h(g.avatar)}" alt="">` : h(g.login[0])}</span>`
  function pintaSala() {
    if (!sala) return volver()
    const [n] = MODOS[sala.juego]
    $('#nvx-juego').innerHTML = `<section class="nvx-sala j-${sala.juego}" data-c="${sala.codigo}"><header><h2>${n}</h2><p>Sala <b>${sala.codigo}</b></p><div class="nvx-fila"><button class="nvx-b" data-a="on-invitar">Invitar</button><button class="nvx-b" data-a="on-salir">Salir</button></div></header>
      <div class="nvx-tiempo"><i></i></div><div class="nvx-gente"></div>
      ${sala.juego === 'blackjack' ? '<div class="nvx-mesa"><div class="nvx-mano"><p>Banca <b></b></p><ul></ul></div><p class="nvx-voz" aria-live="polite"></p><div class="nvx-asientos"></div></div>' : `<p class="nvx-voz" aria-live="polite"></p>${J.campo.replaceAll('data-a="tirar"', 'data-a="on-elegir"')}`}
      </section><div class="nvx-barra nvx-on-barra"></div><div class="nvx-gestos" role="group" aria-label="Frases">${GESTOS.map((t, i) => `<button data-a="on-gesto" data-n="${i}">${t}</button>`).join('')}</div>`
    visto = sala.datos.n ?? -1; nMano = 0; refrescar(null)
  }
  const invitarTxt = () => `${RAIZ}#sala-${sala.codigo}`
  const barra = html => { const b = $('.nvx-on-barra'); if (b && b.dataset.h !== html) { b.dataset.h = html; b.innerHTML = html } }
  const dice = t => { const v = $('.nvx-voz'); if (v) v.innerHTML = t }
  const bolsa = () => `<p class="nvx-saldo nvx-bolsa"><small>Tienes</small><b>${num(T().saldo)}</b> V</p>`
  function refrescar(antes) {
    if (!dentro()) return
    const s = sala, t = $('.nvx-tiempo'), m = yo()
    t.innerHTML = s.queda ? `<i style="animation-duration:${s.queda}s"></i>` : ''
    if (s.juego === 'blackjack') mesa(antes); else penal()
    // Frases
    for (const g of s.gente) { const a = antes?.gente.find(x => x.login === g.login); if (antes && g.gesto_n > (a?.gesto_n ?? 0)) { const e = $(`[data-de="${CSS.escape(g.login)}"]`); if (e) { $('.nvx-globo', e)?.remove(); const b = document.createElement('span'); b.className = 'nvx-globo'; b.textContent = GESTOS[g.gesto]; e.append(b); setTimeout(() => b.remove(), 3500) } } }
    if (!m) return
  }
  const persona = (g, pie, clase = '') => `<div class="nvx-per ${clase} ${g.ausente ? 'ausente' : ''}" data-de="${h(g.login)}">${cara(g)}<div><b><span>${h(g.login)}</span></b><small>${pie}</small></div></div>`

  function mesa(antes) {
    const s = sala, d = s.datos, m = yo(), fin = s.fase === 'fin', ban = Array.isArray(d.banca) ? d.banca : [], b0 = Array.isArray(antes?.datos.banca) ? antes.datos.banca.length : 0, nueva = !antes || !b0
    $('.nvx-gente').hidden = true
    $('.nvx-mesa>.nvx-mano ul').innerHTML = (s.fase === 'turnos' ? [ban[0], null] : ban).map((c, i) => naipe(c, nueva ? i : i - 1, antes && (nueva || fin && antes.fase === 'turnos' && i > 0))).join('')
    $('.nvx-mesa>.nvx-mano p b').textContent = ban.length ? d.puntosBanca : ''
    const FIN = { blackjack: '¡Blackjack!', gana: 'Gana', empate: 'Empate', pierde: 'Pierde', pasado: 'Se pasa' }
    $('.nvx-asientos').innerHTML = s.gente.map(g => { const c = g.mano ?? [], a = antes?.gente.find(x => x.login === g.login)?.mano?.length ?? 0; return `<div class="nvx-asi ${s.fase === 'turnos' && d.turno === g.login ? 'toca' : ''} ${fin && g.estado ? 'e-' + g.estado : ''} ${g.login === s.yo ? 'mio' : ''}"><ul>${c.map((x, i) => naipe(x, i - a, antes && i >= a)).join('')}</ul>${persona(g, fin && g.estado ? `${FIN[g.estado]} ${g.premio > g.puso ? '+' + num(g.premio - g.puso) : g.estado === 'empate' ? '' : '-' + num(g.puso)}${g.estado === 'empate' ? '' : ' V'}` : g.apuesta ? `${num(g.apuesta)} V${g.puntos ? `, tiene ${g.puntos}` : ''}` : s.fase === 'apuestas' ? 'Pensando la apuesta' : 'Espera la siguiente')}</div>` }).join('')
    if (s.fase === 'apuestas') { dice(m.apuesta ? s.gente.length > 1 ? 'Apostado. Faltan los demás.' : 'Repartiendo…' : s.gente.length > 1 ? 'Haz tu apuesta.' : 'Haz tu apuesta o invita a alguien.'); barra(m.apuesta ? `${bolsa()}<p>Has puesto ${num(m.apuesta)} V. Se reparte cuando estén todos o se acabe el tiempo.</p>` : `${bolsa()}${fichas()}<div class="nvx-fila"><button class="nvx-b" data-a="on-cero">Borrar</button><output>${num(miApuesta)} V</output><button class="nvx-b oro" data-a="on-apostar" ${miApuesta < 10 || miApuesta > T().saldo ? 'disabled' : ''}>Apostar</button></div>`) }
    else if (s.fase === 'turnos') {
      const mio = d.turno === s.yo; dice(mio ? '<b>Tu turno</b>' : `Juega ${h(d.turno)}`)
      barra(mio ? `${bolsa()}<div class="nvx-fila"><button class="nvx-b oro" data-a="on-j" data-j="pedir">Pedir</button><button class="nvx-b oro" data-a="on-j" data-j="plantar">Plantarse</button><button class="nvx-b" data-a="on-j" data-j="doblar" ${m.mano.length > 2 || T().saldo < m.apuesta ? 'disabled' : ''}>Doblar</button></div>` : `${bolsa()}<p>${m.mano ? 'Espera tu turno.' : 'Entras en la siguiente mano.'}</p>`)
    } else { dice(m.estado ? `<b class="${m.premio > m.puso ? 'bien' : ''}">${{ blackjack: '¡Blackjack!', gana: '¡Ganas!', empate: 'Empate', pierde: 'Gana la banca', pasado: 'Te has pasado' }[m.estado]}</b>` : 'Fin de la mano'); barra(`${bolsa()}<p>La siguiente mano empieza enseguida.</p>`) }
  }

  function penal() {
    const s = sala, d = s.datos, m = yo(), duelo = s.juego === 'duelo', o = otros()[0], g = d.goles ?? 0, zonas = $('.nvx-sala')
    const jugando = ['tiro', 'resultado', 'voto'].includes(s.fase), marcas = i => { const x = d.marcas?.[i] ?? []; return `<span class="nvx-marcas" aria-label="${x.filter(Boolean).length} goles de ${x.length}">${Array.from({ length: Math.max(5, x.length) }, (_, k) => `<i class="${k >= x.length ? '' : x[k] ? 'gol' : 'no'}"></i>`).join('')}</span>` }
    $('.nvx-gente').innerHTML = s.gente.map(p => persona(p, s.fase === 'espera' ? p.sinsaldo ? 'No tiene Voltios' : p.listo ? 'Listo' : 'Aún no está listo' : duelo ? marcas(p.asiento) : s.fase === 'voto' ? p.voto === 1 ? 'Quiere seguir' : p.voto === 0 ? 'Quiere cobrar' : 'Pensando' : s.fase === 'fin' ? p.premio > p.puso ? `+${num(p.premio - p.puso)} V` : `-${num(p.puso ?? 0)} V` : d.turno === p.login ? 'Le toca tirar' : `Puso ${num(p.apuesta)} V`, `${p.listo || p.voto !== undefined ? 'ok' : ''} ${jugando && (duelo ? d.tirador === p.asiento : d.turno === p.login) ? 'toca' : ''}`)).join('') + (s.fase === 'espera' && s.gente.length < (duelo ? 2 : 5) ? '<button class="nvx-per hueco" data-a="on-invitar"><span class="nvx-cara">+</span><div><b>Invitar</b><small>Pasa el enlace</small></div></button>' : '')
    zonas.classList.toggle('viva', false)
    if (s.fase === 'espera') {
      J.recolocar(); dice(s.gente.length < 2 ? 'Esperando a que entre alguien.' : m.listo ? 'Esperando a los demás.' : `Cada uno pone ${num(s.apuesta)} V.`)
      barra(`${bolsa()}<div class="nvx-fila">${s.gente.length < 2 ? '<button class="nvx-b oro" data-a="on-invitar">Invitar con el enlace</button>' : m.listo ? '<button class="nvx-b" data-a="on-listo" data-n="0">Espera, aún no</button>' : `<button class="nvx-b oro" data-a="on-listo" data-n="1">Estoy listo, pongo ${num(s.apuesta)} V</button>`}</div>`)
    } else if (s.fase === 'tiro') {
      J.recolocar(); const tiro = duelo ? d.tirador === m.asiento : d.turno === s.yo, puedo = duelo ? !m.elegido : tiro
      zonas.classList.toggle('viva', puedo)
      dice(duelo ? m.elegido ? `Esperando a ${h(o?.login)}…` : tiro ? '<b>Tú tiras</b> ¿A qué lado?' : '<b>Tú paras</b> ¿A dónde te lanzas?' : `${g ? `<b>${g} ${g === 1 ? 'gol' : 'goles'}</b>` : ''} ${tiro ? 'Te toca. ¿A qué lado?' : `Tira ${h(d.turno)}`}`)
      barra(puedo ? `${bolsa()}<div class="nvx-fila tres">${LADOS.map((l, i) => `<button class="nvx-b oro" data-a="on-elegir" data-l="${i}">${l}</button>`).join('')}</div>` : `${bolsa()}<p>${duelo ? 'Ya has elegido.' : `Lleváis ${num(vale(s.apuesta, g))} V cada uno.`}</p>`)
    } else if (s.fase === 'resultado') barra(`${bolsa()}<p>${duelo ? 'Ahora cambiáis.' : g ? `Lleváis ${num(vale(s.apuesta, g))} V cada uno.` : 'Aún no hay goles.'}</p>`)
    else if (s.fase === 'voto') {
      dice(`<b>${g} ${g === 1 ? 'gol' : 'goles'}</b> ¿Seguimos o cobramos?`)
      barra(`${bolsa()}<div class="nvx-fila"><button class="nvx-b oro" data-a="on-votar" data-n="1" aria-pressed="${m.voto === 1}">Seguir a por ${num(vale(s.apuesta, g + 1))} V</button><button class="nvx-b nvx-cobrar" data-a="on-votar" data-n="0" aria-pressed="${m.voto === 0}">Cobrar ${num(vale(s.apuesta, g))} V</button></div><p>${m.voto === undefined ? 'Si hay empate a votos, se cobra.' : 'Votado. Puedes cambiarlo mientras falte alguien.'}</p>`)
    } else {
      const gano = m.premio > m.puso
      dice(m.puso === undefined ? 'Partida terminada.' : duelo ? d.abandono && d.abandono !== s.yo ? `<b class="bien">Ganas ${num(m.premio - m.puso)} V</b> ${h(d.abandono)} se ha ido.` : d.ganador === -1 ? '<b>Empate</b> Cada uno recupera lo suyo.' : gano ? `<b class="bien">¡Ganas ${num(m.premio - m.puso)} V!</b>` : `<b>Has perdido</b> ${num(m.puso)} V` : gano ? `<b class="bien">¡Ganáis ${num(m.premio - m.puso)} V cada uno!</b>` : `<b>¡Fallo!</b> Perdéis ${num(m.puso)} V cada uno`)
      barra(`${bolsa()}<div class="nvx-fila"><button class="nvx-b" data-a="on-salir">Salir</button><button class="nvx-b oro" data-a="on-listo" data-n="1">Otra por ${num(s.apuesta)} V</button></div>`)
    }
  }

  // Sincronizar ---------------------------------------------------------------------------
  async function aplicar(r) {
    if (r?.igual) return
    if (!r) { const habia = sala; sala = null; clearTimeout(reloj); if (habia && activo()) { avisar('Ya no estás en la sala.'); volver() } return }
    const antes = sala; sala = r
    const nuevo = r.juego !== 'blackjack' && r.datos.ultimo && r.datos.n !== visto && r.fase !== 'espera' && antes?.codigo === r.codigo && (r.datos.n ?? 0) > 0
    if (r.juego !== 'blackjack') visto = r.datos.n ?? -1
    if (dentro() && nuevo) {
      animando = true; const u = r.datos.ultimo
      try { $('.nvx-sala').classList.remove('viva'); barra(''); dice('Tira…'); J.recolocar(); await J.tiro(u.tiro, u.portero, u.gol); dice(u.gol ? '<b class="bien">¡Gol!</b>' : '<b>¡Parado!</b>'); await espera(900) } finally { animando = false }
      if (sala !== r) return
    }
    ponSaldo(r.saldo); refrescar(antes)
  }
  function programar(ms) { clearTimeout(reloj); reloj = setTimeout(latir, ms) }
  async function latir() {
    if (!sala) return
    let sig = activo() ? 1300 : 12000
    if (!document.hidden && !animando) {
      try { const c = sala.codigo, r = await pedir('sala', { p_version: sala.version }); if (sala?.codigo === c) { if (!(r && !r.igual && r.version < sala.version)) await aplicar(r) } } catch { sig = 4000 }
    }
    if (sala) programar(sig)
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && sala) programar(50) })
  const accion = (a, n) => hacer(async () => { const r = await pedir('sala_accion', { p_accion: a, ...(n !== undefined && { p_n: n }) }); await aplicar(r); if (sala) programar(1000) })
  const dentroDe = r => { sala = r; visto = r.datos.n ?? -1; modo = ''; ponSaldo(r.saldo); abrir(); programar(1000) }
  const unirse = c => T()?.yo ? hacer(async () => dentroDe(await pedir('entrar_sala', { p_codigo: c }))) : (() => { try { sessionStorage.setItem('nvx-sala', c) } catch { /* sin memoria */ } entrar() })()
  addEventListener('submit', e => {
    const f = e.target.closest?.('.nvx-crear, .nvx-codigo'); if (!f) return; e.preventDefault()
    if (f.matches('.nvx-codigo')) return unirse(f.codigo.value.trim().toUpperCase())
    if (!T()?.yo) return entrar()
    hacer(async () => dentroDe(await pedir('crear_sala', { p_juego: modo, p_apuesta: apuesta, p_publica: !privada })))
  })
  const repinta = () => { const y = scrollY; volver(); scrollTo(0, y) }
  return {
    portada, mirar, pintaSala, unirse, hay: () => !!sala,
    ajusta: n => { if (miApuesta > n) miApuesta = Math.min(50, n) }, ficha: n => { miApuesta = Math.min(1000000, T().saldo, miApuesta + n); if (dentro()) mesa(sala) },
    olvidar() { sala = null; lista = null; clearTimeout(reloj) },
    acciones: {
      'on-abrir': () => { abrir(); programar(50) }, 'on-modo': b => { modo = modo === b.dataset.m ? '' : b.dataset.m; repinta(); $('.nvx-crear')?.scrollIntoView({ block: 'nearest', behavior: quieto.matches ? 'auto' : 'smooth' }) },
      'on-cuanto': b => { apuesta = +b.dataset.n; repinta() }, 'on-priv': b => { privada = b.dataset.p === '1'; repinta() }, 'on-entrar': b => unirse(b.dataset.c),
      'on-invitar': async () => { const u = invitarTxt(); try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'NexVolt', text: `Entra en mi sala de NexVolt: ${sala.codigo}`, url: u }); else { await navigator.clipboard.writeText(u); avisar('Enlace copiado. Pásaselo a quien quieras.') } } catch (e) { if (e?.name !== 'AbortError') avisar(`Código de la sala: ${sala.codigo}`) } },
      'on-salir': () => { const m = yo(), enJuego = m?.apuesta && !(sala.juego === 'blackjack' && sala.fase === 'apuestas'), b = $('.nvx-sala [data-a=on-salir]'); if (enJuego && b && !b.dataset.ok) { b.dataset.ok = 1; b.textContent = sala.juego === 'duelo' ? 'Salir y perder' : '¿Seguro?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Salir' } }, 3500); return } hacer(async () => { await pedir('sala_accion', { p_accion: 'salir' }); sala = null; clearTimeout(reloj); const t = await pedir('tienda'); ponSaldo(t.saldo); volver(); mirar().catch(() => {}) }) },
      'on-cero': () => { miApuesta = 0; mesa(sala) }, 'on-apostar': () => accion('apostar', miApuesta), 'on-j': b => accion(b.dataset.j), 'on-listo': b => accion('listo', +b.dataset.n), 'on-elegir': b => accion('elegir', +b.dataset.l), 'on-votar': b => accion('votar', +b.dataset.n), 'on-gesto': b => accion('gesto', +b.dataset.n),
    },
  }
}
