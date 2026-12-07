import { get, set, keys, getMany } from 'idb-keyval'
import { LISTAS } from './store.js'

const VERSION = 1

const aTexto = (blob) => new Promise((ok, mal) => {
  const r = new FileReader()
  r.onload = () => ok(r.result)
  r.onerror = () => mal(r.error)
  r.readAsDataURL(blob)
})

// Todo lo guardado en este celular, fotos incluidas, en un solo archivo.
export async function armarCopia(yo) {
  const valores = await getMany(LISTAS)
  const listas = {}
  LISTAS.forEach((k, i) => { listas[k] = valores[i] ?? [] })
  const claves = (await keys()).filter((k) => typeof k === 'string' && k.startsWith('foto:'))
  const fotos = {}
  for (const k of claves) {
    const blob = await get(k)
    if (blob) fotos[k.slice('foto:'.length)] = await aTexto(blob)
  }
  const ahora = new Date()
  const contenido = { app: 'tractor', version: VERSION, de: yo, fecha: ahora.toISOString(), ...listas, fotos }
  const dia = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`
  const nombre = `tractor-copia-${(yo ?? 'sin-nombre').normalize('NFD').replace(/[̀-ͯ]/g, '')}-${dia}.json`
  return new File([JSON.stringify(contenido)], nombre, { type: 'application/json' })
}

// Abre "Compartir" del celular (WhatsApp, correo…); si no se puede, la descarga.
// Devuelve false solo si la persona cerró "Compartir" sin enviarla.
export async function enviarCopia(archivo) {
  if (navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo], title: 'Copia del tractor' })
      await set('ultimaCopia', new Date().toISOString())
      return true
    } catch (e) {
      if (e?.name === 'AbortError') return false
    }
  }
  const url = URL.createObjectURL(archivo)
  const a = document.createElement('a')
  a.href = url
  a.download = archivo.name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
  await set('ultimaCopia', new Date().toISOString())
  return true
}

export const leerUltimaCopia = () => get('ultimaCopia')
