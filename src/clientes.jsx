import { useState } from 'preact/hooks'
import { Icon } from './Icon.jsx'
import { Encabezado, Avatar, ConfirmarBorrado, vibrar } from './comunes.jsx'
import { plata } from './formato.js'

const totalDeben = (deudas) => deudas.reduce((s, d) => s + Math.max(0, d.debe), 0)

// Renglón del inicio: las caras de los clientes y cuánto le deben al tractor.
export function ClientesRenglon({ deudas, onAbrir }) {
  const total = totalDeben(deudas)
  const deben = deudas.filter((d) => d.debe > 0).length
  const caras = [...deudas].sort((a, b) => b.debe - a.debe).slice(0, 3)
  return (
    <button type="button" class="clientes-r" onClick={() => { vibrar(8); onAbrir() }}>
      <span class="caras">
        {caras.length ? caras.map((d) => <Avatar cliente={d.cliente} tam="s" />)
          : <span class="cr-ic"><Icon name="users-three-duotone" class="ic-s" /></span>}
      </span>
      <span class="rt"><b>Clientes</b><small>{deudas.length === 0 ? 'todavía no hay' : deben ? `${deben} de ${deudas.length} deben` : `${deudas.length} · nadie debe`}</small></span>
      {total > 0 && <span class="mh-debe"><small>le deben</small><b class="rojo">{plata(total)}</b></span>}
      <Icon name="caret-right-bold" class="ic-xs flecha" />
    </button>
  )
}

function estadoCliente(d) {
  if (d.debe > 0) return <span class="amt debe">{plata(d.debe)}</span>
  if (d.debe < 0) return <span class="est a-favor">a favor {plata(-d.debe)}</span>
  if (d.trabajos.length) return <span class="est paz">paz y salvo</span>
  return null
}

// Todos los clientes: primero los que deben (de más a menos), después el resto.
export function Clientes({ deudas, onVolver, onCliente }) {
  const [buscar, setBuscar] = useState('')
  const q = buscar.trim().toLowerCase()
  const lista = deudas.filter((d) => d.cliente.nombre.toLowerCase().includes(q))
  const deben = lista.filter((d) => d.debe > 0).sort((a, b) => b.debe - a.debe)
  const resto = lista.filter((d) => d.debe <= 0)
  const total = totalDeben(deudas)
  const fila = (d) => (
    <button type="button" class="row" onClick={() => { vibrar(8); onCliente(d.cliente.id) }}>
      <Avatar cliente={d.cliente} tam="s" />
      <span class="rt"><b>{d.cliente.nombre}</b>
        <small>{[d.cliente.vereda, d.trabajos.length ? `${d.trabajos.length} ${d.trabajos.length === 1 ? 'trabajo' : 'trabajos'}` : 'sin trabajos'].filter(Boolean).join(' · ')}</small></span>
      {estadoCliente(d)}
      <Icon name="caret-right-bold" class="ic-xs flecha" />
    </button>
  )
  return (
    <main class="scr">
      <Encabezado titulo="Clientes" onVolver={onVolver} />
      <section class="hero-clientes">
        <span>Le deben al tractor</span>
        <b><span class="cur">$</span>{plata(total)}</b>
        <small>{deudas.length} {deudas.length === 1 ? 'cliente' : 'clientes'}</small>
      </section>
      {deudas.length > 6 && (
        <input class="campo buscar" type="search" value={buscar} placeholder="Buscar por nombre" onInput={(e) => setBuscar(e.currentTarget.value)} />
      )}
      {deudas.length === 0 && <p class="vacio separado">Los clientes aparecen aquí cuando se anota el primer trabajo o se aparta una cita.</p>}
      {deben.length > 0 && (
        <section class="bloque">
          <header class="bloque-h"><h2>Deben</h2></header>
          {deben.map(fila)}
        </section>
      )}
      {resto.length > 0 && (
        <section class="bloque">
          <header class="bloque-h"><h2>{deben.length ? 'Los demás' : 'Todos'}</h2></header>
          {resto.map(fila)}
        </section>
      )}
      {q && lista.length === 0 && <p class="vacio separado">Ningún cliente se llama así.</p>}
    </main>
  )
}

// Cambiar nombre y vereda, o borrar el cliente si no tiene nada anotado.
export function EditarCliente({ d, citas, otros, veredas, onVolver, onGuardar, onBorrar }) {
  const [nombre, setNombre] = useState(d.cliente.nombre)
  const [vereda, setVereda] = useState(d.cliente.vereda ?? '')
  const [confirmando, setConfirmando] = useState(false)
  const limpio = nombre.trim()
  const repetido = otros.some((c) => c.nombre.toLowerCase() === limpio.toLowerCase())
  const listo = limpio.length > 1 && !repetido
  const anotado = d.trabajos.length + d.pagos.length + citas
  return (
    <main class="scr">
      <Encabezado titulo="Editar cliente" onVolver={onVolver} />
      <label class="etiqueta" for="cli-nombre">Nombre</label>
      <input id="cli-nombre" class="campo c-foco-trabajo" type="text" value={nombre} autocapitalize="words"
        onInput={(e) => setNombre(e.currentTarget.value)} />
      {repetido && <p class="pista rojo">Ya hay otro cliente con ese nombre.</p>}
      <label class="etiqueta" for="cli-vereda">Vereda <small>(si quiere)</small></label>
      <input id="cli-vereda" class="campo c-foco-trabajo" type="text" value={vereda} autocapitalize="words" list="veredas"
        placeholder="Sin vereda" onInput={(e) => setVereda(e.currentTarget.value)} />
      <datalist id="veredas">{veredas.map((v) => <option value={v} />)}</datalist>
      {d.trabajos.length > 0 && <p class="pista">El nombre nuevo también se cambia en sus {d.trabajos.length === 1 ? 'trabajo' : 'trabajos'} y pagos.</p>}
      <div class="sp" />
      {anotado === 0
        ? <button type="button" class="ghost peligro-t" onClick={() => { vibrar(10); setConfirmando(true) }}><Icon name="trash-bold" class="ic-s" /> Borrar este cliente</button>
        : <p class="pista centro">No se puede borrar: tiene {anotado} {anotado === 1 ? 'cosa anotada' : 'cosas anotadas'} (trabajos, pagos o citas).</p>}
      <button type="button" class="primary" disabled={!listo} onClick={() => { vibrar(10); onGuardar(limpio, vereda.trim()) }}>Guardar</button>
      {confirmando && <ConfirmarBorrado que={`a ${d.cliente.nombre}`} onSi={onBorrar} onNo={() => setConfirmando(false)} />}
    </main>
  )
}
