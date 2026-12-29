// Modo sin cuenta: se juega con Voltios de prueba que solo viven en este navegador. Mismas reglas que la base de datos.
const az = n => { const t = 4294967296 - 4294967296 % n, u = new Uint32Array(1); do crypto.getRandomValues(u); while (u[0] >= t); return u[0] % n }
const DEV = { casual: 25, especial: 60, super: 150, legendario: 375, mitico: 1000 }, ROJ = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36])
const LLAVE = /\/prueba\/(index\.html)?$/.test(location.pathname) ? 'nvx-prueba-draft' : 'nvx-prueba' // la página de prueba no mezcla sus cosas con las de la web
let E = { saldo: 1000, mias: [], puesta: null, bj: null, pen: null, reg: null }, base = null
try { E = { ...E, ...JSON.parse(localStorage.getItem(LLAVE)) } } catch { /* sin memoria: se empieza de cero */ }
const guardar = () => { try { localStorage.setItem(LLAVE, JSON.stringify(E)) } catch { /* igual */ } }
const cobrar = n => { if (E.saldo < n) throw Error('No tienes suficientes Voltios.'); E.saldo -= n }
const apostar = n => { if (!(n >= 10 && n <= 1000000)) throw Error('Apuesta 10 Voltios como mínimo.'); cobrar(n) }
const pts = m => { let s = 0, a = 0; for (const c of m) { const v = c.slice(0, -1); if (v === 'A') { a = 1; s++ } else s += /^(10|J|Q|K)$/.test(v) ? 10 : +v } return a && s + 10 <= 21 ? s + 10 : s }
const tope = a => Math.max(50000, a * 50), suelo = (x, a) => Math.min(tope(a), Math.floor(x + 1e-6))
const valePen = (a, g) => g < 1 ? 0 : suelo(a * .97 * 1.5 ** g, a)
const valeReg = (a, m, k) => { if (k < 1) return 0; let v = a * .97; for (let i = 0; i < k; i++) v *= (25 - i) / (25 - m - i); return suelo(v, a) }
const mezclar = z => { for (let i = z.length - 1; i; i--) { const j = az(i + 1); [z[i], z[j]] = [z[j], z[i]] } return z }
const F = {
  tienda: () => ({ ...base, invitado: true, saldo: E.saldo, puesta: E.puesta, vales: [], auras: base.auras.map(a => ({ ...a, tengo: E.mias.includes(a.id) })) }),
  reiniciar() { E = { saldo: 1000, mias: [], puesta: null, bj: null, pen: null, reg: null } },
  abrir_sobre({ p_sobre }) {
    const s = base.sobres.find(x => x.id === p_sobre); cobrar(s.precio); let r = az(Object.values(s.prob).reduce((a, b) => a + b, 0)), k; for (k in s.prob) { if (r < s.prob[k]) break; r -= s.prob[k] }
    if (k.startsWith('carta')) return { tipo: k, vale: 0, saldo: E.saldo }
    const g = base.auras.filter(a => a.rareza === k), a = g[az(g.length)], repetida = E.mias.includes(a.id), devuelto = repetida ? DEV[k] : 0; E.saldo += devuelto; if (!repetida) E.mias.push(a.id)
    return { tipo: 'aura', aura: a.id, nombre: a.nombre, rareza: k, repetida, devuelto, saldo: E.saldo }
  },
  poner_aura({ p_aura }) { E.puesta = p_aura },
  ruleta({ p_apuestas }) {
    const t = p_apuestas.reduce((s, b) => s + b.n, 0); cobrar(t); const n = az(37)
    const g = { numero: v => n === v, docena: v => n && Math.ceil(n / 12) === v, columna: v => n && (n - 1) % 3 + 1 === v, rojo: () => ROJ.has(n), negro: () => n && !ROJ.has(n), par: () => n && n % 2 === 0, impar: () => n % 2, baja: () => n && n < 19, alta: () => n > 18 }
    const premio = p_apuestas.reduce((s, b) => s + (g[b.t](b.v) ? b.n * ({ numero: 36, docena: 3, columna: 3 }[b.t] ?? 2) : 0), 0); E.saldo += premio; return { n, apuesta: t, premio, saldo: E.saldo }
  },
  blackjack({ p_accion: a, p_apuesta }) {
    let b = E.bj, fin = false, nat = false, r = null, premio = 0
    if (a === 'repartir') { apostar(p_apuesta); const z = mezclar(['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'].flatMap(v => ['P', 'C', 'D', 'T'].map(p => v + p))); b = E.bj = { apuesta: p_apuesta, mano: [z[0], z[2]], banca: [z[1], z[3]], mazo: z.slice(4) }; fin = nat = pts(b.mano) === 21 || pts(b.banca) === 21 }
    else if (!b) { if (a === 'ver') return null; throw Error('No tienes ninguna mano empezada.') }
    else if (a !== 'ver') { if (a === 'doblar') { cobrar(b.apuesta); b.apuesta *= 2 } if (a !== 'plantar') b.mano.push(b.mazo.shift()); fin = a !== 'pedir' || pts(b.mano) >= 21; if (fin && pts(b.mano) <= 21) while (pts(b.banca) < 17) b.banca.push(b.mazo.shift()) }
    const j = pts(b.mano), k = pts(b.banca)
    if (fin) { r = j > 21 ? 'pasado' : nat && j === 21 && k < 21 ? 'blackjack' : k > 21 || j > k ? 'gana' : j === k ? 'empate' : 'pierde'; premio = Math.floor(b.apuesta * { blackjack: 2.5, gana: 2, empate: 1, pierde: 0, pasado: 0 }[r]); E.saldo += premio; E.bj = null }
    const v = fin ? b.banca : [b.banca[0]]; return { mano: b.mano, puntos: j, apuesta: b.apuesta, fin: r, premio, saldo: E.saldo, banca: v, puntosBanca: pts(v) }
  },
  penaltis({ p_accion: a, p_apuesta, p_lado }) {
    let r = E.pen, portero = null, fin = null, premio = 0
    if (a === 'empezar') { apostar(p_apuesta); r = E.pen = { apuesta: p_apuesta, goles: 0 } } else if (!r) return null
    else if (a === 'tirar') { portero = az(3); if (portero === p_lado) fin = 'parado'; else if (++r.goles === 10) fin = 'cobrado' } else if (a === 'cobrar') { if (!r.goles) throw Error('Marca al menos un gol para cobrar.'); fin = 'cobrado' }
    if (fin) { premio = fin === 'cobrado' ? valePen(r.apuesta, r.goles) : 0; E.saldo += premio; E.pen = null }
    return { ...r, portero, fin, premio, saldo: E.saldo, vale: valePen(r.apuesta, r.goles), siguiente: valePen(r.apuesta, r.goles + 1) }
  },
  regates({ p_accion: a, p_apuesta, p_rivales, p_casilla }) {
    let r = E.reg, fin = null, premio = 0
    if (a === 'empezar') { apostar(p_apuesta); r = E.reg = { apuesta: p_apuesta, abiertas: [], rivales: mezclar([...Array(25).keys()]).slice(0, p_rivales) } } else if (!r) return null
    else if (a === 'pisar') { if (r.rivales.includes(p_casilla)) fin = 'quitado'; else r.abiertas.push(p_casilla) } else if (a === 'cobrar') { if (!r.abiertas.length) throw Error('Regatea al menos una vez para cobrar.'); fin = 'cobrado' }
    const m = r.rivales.length, k = r.abiertas.length, vale = valeReg(r.apuesta, m, k); if (!fin && (k === 25 - m || vale === tope(r.apuesta))) fin = 'cobrado'
    if (fin) { premio = fin === 'cobrado' ? vale : 0; E.saldo += premio; E.reg = null }
    return { apuesta: r.apuesta, cuantos: m, abiertas: r.abiertas, rivales: fin && r.rivales, casilla: p_casilla, fin, premio, saldo: E.saldo, vale, siguiente: k < 25 - m ? valeReg(r.apuesta, m, k + 1) : null }
  },
  tragaperras({ p_apuesta }) {
    apostar(p_apuesta); const s = [0, 0, 0].map(() => { const k = az(32); return k < 10 ? 'balon' : k < 18 ? 'bota' : k < 24 ? 'guante' : k < 28 ? 'copa' : k < 31 ? 'corona' : 'rayo' })
    const por = s[0] === s[1] && s[1] === s[2] ? { balon: 5, bota: 10, guante: 20, copa: 50, corona: 100, rayo: 1000 }[s[0]] : s.filter(x => x === 'balon').length === 2 ? 1.5 : 0, premio = suelo(p_apuesta * por, p_apuesta)
    E.saldo += premio; return { rodillos: s, apuesta: p_apuesta, premio, por, saldo: E.saldo }
  },
  plinko({ p_apuesta }) { apostar(p_apuesta); const camino = Array.from({ length: 8 }, () => az(2)), hueco = camino.reduce((a, b) => a + b), por = [13, 3, 1.3, .7, .3, .7, 1.3, 3, 13][hueco], premio = suelo(p_apuesta * por, p_apuesta); E.saldo += premio; return { camino, hueco, apuesta: p_apuesta, premio, por, saldo: E.saldo } },
}
/** Devuelve la respuesta de prueba, o undefined si esa consulta es de la base de verdad. */
export async function probar(f, a, real) {
  if (!F[f]) return undefined
  base ??= await real('tienda')
  const nx = window.nvxPrueba; if (nx) E.saldo = nx.saldo() // mismo saldo que en el draft de prueba
  let r; try { r = F[f](a) } finally { if (nx) nx.poner(E.saldo) }
  guardar(); return structuredClone(r) ?? null // undefined haría la consulta de verdad
}
