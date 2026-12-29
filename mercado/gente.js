// Dar Voltios, intercambiar auras y regalos de los administradores. La base comprueba saldo y dueños; aquí se pregunta y se pinta.
export function crearGente({ $, h, num, pedir, hacer, avisar, entrar, cargar, pinta, conAura, T, enMercado, sesion }) {
  let d = null, para = '', cuantos = '', con = '', otra = null, doy = '', pido = '', porVoltios = false, precio = '', regaloA = '', regaloN = '', seguro = '', vistos = null
  const nom = id => T().auras.find(a => a.id === id)?.nombre ?? id, mia = id => !!T().auras.find(a => a.id === id)?.tengo
  const limpio = t => String(t ?? '').replace(/[@\s]/g, '').toLowerCase()
  const caja = (c, t) => `<span class="nvx-aura-suelta">${conAura(c, t ?? nom(c))}</span>`
  const pide = c => c.pido ? `el aura ${caja(c.pido)}` : `<b>${num(c.voltios)} V</b>`
  const nombre = (campo, valor, texto) => `<label>${texto}<input name="${campo}" value="${h(valor)}" list="nvx-nombres" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="26" placeholder="Nombre de Twitch"></label>`
  const cifra = (campo, valor, texto) => `<label>${texto}<input name="${campo}" value="${h(valor)}" type="number" inputmode="numeric" min="1" max="1000000" step="1" placeholder="100"></label>`

  function html() {
    if (!T().yo) return `<section class="nvx-caja nvx-trato"><h2>Dar e intercambiar</h2><p>Entra con Twitch para dar Voltios a otra persona o cambiar auras con ella.</p><button class="nvx-b oro" data-a="entrar">Entrar con Twitch</button></section>`
    const mias = T().auras.filter(a => a.tengo && !otra?.auras.includes(a.id)), suyas = (otra?.auras ?? []).filter(a => !mia(a))
    const lista = d ? `${d.recibidos.length ? `<h3>Te proponen</h3><ul class="nvx-cambios">${d.recibidos.map(c => `<li><p><b>${h(c.de)}</b> te da el aura ${caja(c.doy)} y te pide ${pide(c)}</p><div class="nvx-fila"><button class="nvx-b oro" data-a="g-si" data-id="${c.id}">${seguro === 'si' + c.id ? 'Seguro: aceptar' : 'Aceptar'}</button><button class="nvx-b" data-a="g-no" data-id="${c.id}">No, gracias</button></div></li>`).join('')}</ul>` : ''}
      ${d.enviados.length ? `<h3>Esperando respuesta</h3><ul class="nvx-cambios">${d.enviados.map(c => `<li><p>Das a <b>${h(c.para)}</b> el aura ${caja(c.doy)} por ${pide(c)}</p><button class="nvx-b" data-a="g-quitar" data-id="${c.id}">Cancelar</button></li>`).join('')}</ul>` : ''}` : ''
    const yo = T().yo, hechos = d ? [...d.hechos.map(c => c.de === yo ? `Cambiaste el aura ${caja(c.doy)} por ${pide(c)} con <b>${h(c.para)}</b>` : `Cambiaste ${pide(c)} por el aura ${caja(c.doy)} con <b>${h(c.de)}</b>`),
      ...d.envios.map(e => e.para === yo ? `<b class="nvx-mas">+${num(e.cuantos)} V</b> ${e.regalo ? 'de regalo de los administradores' : `de <b>${h(e.de)}</b>`}` : `<b class="nvx-menos">−${num(e.cuantos)} V</b> para <b>${h(e.para)}</b>`)] : []
    return `<section class="nvx-caja nvx-trato" id="nvx-trato"><h2>Dar e intercambiar</h2><datalist id="nvx-nombres">${(d?.gente ?? []).map(g => `<option value="${h(g)}">`).join('')}</datalist>${lista}
      <div class="nvx-dos-col"><form data-g="dar"><h3>Dar Voltios</h3>${nombre('para', para, '¿A quién?')}${cifra('cuantos', cuantos, '¿Cuántos?')}<button class="nvx-b oro">${seguro === 'dar' ? `Seguro: dar ${num(+cuantos)} V a ${h(limpio(para))}` : 'Dar Voltios'}</button></form>
      <form data-g="${otra ? 'cambio' : 'buscar'}"><h3>Cambiar un aura</h3>${otra ? `<p class="nvx-con">Con <b>${h(otra.login)}</b> <button type="button" class="nvx-b" data-a="g-otra">Elegir a otra persona</button></p>
        <h4>Tú das</h4>${mias.length ? `<div class="nvx-auras">${mias.map(a => `<button type="button" data-a="g-doy" data-id="${a.id}" aria-pressed="${doy === a.id}">${conAura(a.id)}<small>${h(a.nombre)}</small></button>`).join('')}</div>` : '<p>No tienes ninguna aura que le falte.</p>'}
        ${mias.length ? `<h4>Tú pides</h4><div class="nvx-dos" role="group" aria-label="Qué pides"><button type="button" data-a="g-por" data-v="0" aria-pressed="${!porVoltios}">Un aura</button><button type="button" data-a="g-por" data-v="1" aria-pressed="${porVoltios}">Voltios</button></div>
        ${porVoltios ? cifra('precio', precio, '¿Cuántos Voltios?') : suyas.length ? `<div class="nvx-auras">${suyas.map(a => `<button type="button" data-a="g-pido" data-id="${a}" aria-pressed="${pido === a}">${conAura(a, otra.login)}<small>${h(nom(a))}</small></button>`).join('')}</div>` : `<p>${h(otra.login)} no tiene ninguna aura que te falte. Puedes pedirle Voltios.</p>`}
        <button class="nvx-b oro" ${doy && (porVoltios || pido) ? '' : 'disabled'}>Proponer cambio</button>` : ''}` : `${nombre('con', con, '¿Con quién?')}<button class="nvx-b oro">Ver sus auras</button>`}</form>
      ${T().admin ? `<form data-g="regalar" class="nvx-regalar"><h3>Regalar Voltios <small>Solo administradores</small></h3>${nombre('regaloA', regaloA, '¿A quién?')}${cifra('regaloN', regaloN, '¿Cuántos?')}<button class="nvx-b oro">${seguro === 'regalar' ? `Seguro: regalar ${num(+regaloN)} V a ${h(limpio(regaloA))}` : 'Regalar'}</button><p>Salen de la web, no de tu saldo. Queda apuntado en Ajustes.</p></form>` : ''}</div>
      ${hechos.length ? `<h3>Lo último</h3><ul class="nvx-ultimos nvx-movs">${hechos.slice(0, 8).map(x => `<li><span>${x}</span></li>`).join('')}</ul>` : ''}
      <p class="nvx-pie-trato">Al cambiar un aura, deja de ser tuya. Las propuestas caducan a los 7 días.</p></section>`
  }
  // Se repinta solo este trozo, para no mover el resto de la página
  function repintar(foco) { const e = $('.nvx-trato'); if (!enMercado() || !e) return; e.outerHTML = html(); if (foco) $(foco)?.focus({ preventScroll: true }) }
  function marca() {
    const n = d?.recibidos.length ?? 0, b = $('.nvx-nav[data-p=mercado]'); if (!b) return
    let e = $('em', b); if (!e) { if (!n) return; e = document.createElement('em'); b.append(e) }
    if (e.textContent !== String(n)) e.textContent = n
    if (e.hidden !== !n) e.hidden = !n
  }
  async function traer() {
    if (!sesion() || !T()?.yo) { d = null; vistos = null; return marca() }
    const n = await pedir('mis_cambios'), antes = vistos; d = n
    vistos = { c: Math.max(0, ...n.recibidos.map(x => x.id)), e: Math.max(0, ...n.envios.map(x => x.id)), h: Math.max(0, ...n.hechos.map(x => x.id)) }
    marca()
    if (!antes) return true
    const yo = T().yo, env = n.envios.filter(x => x.id > antes.e && x.para === yo), prop = n.recibidos.filter(x => x.id > antes.c)
    if (env.length) avisar(env[0].regalo ? `Te han regalado ${num(env[0].cuantos)} V.` : `${env[0].de} te ha dado ${num(env[0].cuantos)} V.`)
    else if (prop.length) avisar(`${prop[0].de} te propone un cambio. Míralo en el Mercado.`)
    return env.length || prop.length || n.hechos.length && vistos.h !== antes.h
  }
  const escribiendo = () => $('.nvx-trato')?.contains(document.activeElement) && /INPUT/.test(document.activeElement.tagName)
  async function mirar() { const algo = await traer(); if (algo && !escribiendo()) { await cargar(); if (enMercado()) repintar() } }
  const listo = async t => { seguro = ''; await cargar(); await traer(); pinta(); avisar(t) }
  const leer = f => { for (const x of f.elements) { if (x.name === 'para') para = x.value; if (x.name === 'cuantos') cuantos = x.value; if (x.name === 'con') con = x.value; if (x.name === 'precio') precio = x.value; if (x.name === 'regaloA') regaloA = x.value; if (x.name === 'regaloN') regaloN = x.value } }
  const cantidad = v => { const n = Number(v); if (!Number.isInteger(n) || n < 1 || n > 1000000) throw Error('Pon una cantidad válida.'); return n }
  // Lo que no tiene vuelta atrás pide una segunda pulsación
  const segunda = k => { if (seguro === k) return true; seguro = k; repintar(`.nvx-trato [data-g="${k}"] .nvx-b.oro`); return false }
  const FORMAS = {
    dar: async () => { const n = cantidad(cuantos), q = limpio(para); if (!q) throw Error('Escribe a quién se los das.'); if (n > T().saldo) throw Error('No tienes suficientes Voltios.'); if (!segunda('dar')) return; seguro = ''; const r = await pedir('dar_voltios', { p_para: q, p_cuantos: n }); para = cuantos = ''; await listo(`Le has dado ${num(n)} V a ${r.para}.`) },
    regalar: async () => { const n = cantidad(regaloN), q = limpio(regaloA); if (!q) throw Error('Escribe a quién se los regalas.'); if (!segunda('regalar')) return; seguro = ''; const r = await pedir('regalar_voltios', { p_para: q, p_cuantos: n }); regaloA = regaloN = ''; await listo(`Regalados ${num(n)} V a ${r.para}. Ahora tiene ${num(r.saldo)}.`) },
    buscar: async () => { const q = limpio(con); if (q === T().yo) throw Error('Elige a otra persona.'); otra = await pedir('auras_de_alguien', { p_login: q }); doy = pido = ''; porVoltios = !otra.auras.some(a => !mia(a)); repintar() },
    cambio: async () => { const v = porVoltios ? cantidad(precio) : null; await pedir('proponer_cambio', { p_para: otra.login, p_doy: doy, p_pido: porVoltios ? null : pido, p_voltios: v }); const q = otra.login; otra = null; doy = pido = con = precio = ''; await listo(`Propuesta enviada a ${q}.`) },
  }
  addEventListener('submit', e => { const f = e.target.closest?.('.nvx-trato form'); if (!f) return; e.preventDefault(); leer(f); hacer(() => FORMAS[f.dataset.g]()) })
  addEventListener('input', e => { const f = e.target.closest?.('.nvx-trato form'); if (!f) return; leer(f); if (seguro) { seguro = ''; const b = $('.nvx-b.oro:not([type=button])', f); if (f.dataset.g === 'dar') b.textContent = 'Dar Voltios'; if (f.dataset.g === 'regalar') b.textContent = 'Regalar' } })
  const acciones = {
    'g-otra': () => { otra = null; repintar('.nvx-trato [name=con]') },
    'g-doy': b => { doy = doy === b.dataset.id ? '' : b.dataset.id; repintar(`[data-a="g-doy"][data-id="${b.dataset.id}"]`) }, 'g-pido': b => { pido = pido === b.dataset.id ? '' : b.dataset.id; repintar(`[data-a="g-pido"][data-id="${b.dataset.id}"]`) },
    'g-por': b => { porVoltios = b.dataset.v === '1'; repintar(`[data-a="g-por"][data-v="${b.dataset.v}"]`) },
    'g-si': b => { const k = 'si' + b.dataset.id; if (seguro !== k) { seguro = k; return repintar(`[data-a="g-si"][data-id="${b.dataset.id}"]`) } hacer(async () => { seguro = ''; try { await pedir('responder_cambio', { p_id: +b.dataset.id, p_aceptar: true }) } catch (x) { await traer().catch(() => {}); repintar(); throw x } await listo('Cambio hecho. El aura ya es tuya.') }) },
    'g-no': b => hacer(async () => { await pedir('responder_cambio', { p_id: +b.dataset.id, p_aceptar: false }); await listo('Propuesta rechazada.') }),
    'g-quitar': b => hacer(async () => { await pedir('cancelar_cambio', { p_id: +b.dataset.id }); await listo('Propuesta cancelada.') }),
  }
  setInterval(() => { if (!document.hidden && T()?.yo) mirar().catch(() => {}) }, 30000)
  return { html, acciones, marca, entrarEnMercado: () => traer().then(() => { if (!escribiendo()) repintar() }).catch(() => {}), olvidar: () => { d = vistos = otra = null; para = cuantos = con = doy = pido = precio = regaloA = regaloN = seguro = ''; marca() } }
}
