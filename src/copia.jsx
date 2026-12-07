import { useEffect, useRef, useState } from 'preact/hooks'
import { Icon } from './Icon.jsx'
import { vibrar } from './comunes.jsx'
import { cuando } from './formato.js'
import { armarCopia, enviarCopia, leerUltimaCopia, leerCopia } from './copia.js'

const NOMBRES = {
  trabajos: ['trabajo', 'trabajos'], gastos: ['gasto', 'gastos'], cobros: ['pago de cliente', 'pagos de clientes'],
  pagos: ['pago al conductor', 'pagos al conductor'], citas: ['cita', 'citas']
}

const deCuando = (iso) => { const c = cuando(iso); return c === 'hoy' || c === 'ayer' ? `de ${c}` : `del ${c}` }

function queTrae(r) {
  return Object.entries(NOMBRES)
    .map(([k, [uno, varios]]) => {
      const n = (r.cambios[k]?.length ?? 0) - (r.antes[k] ?? 0)
      return n > 0 ? `${n} ${n === 1 ? uno : varios}` : null
    })
    .filter(Boolean).join(', ')
}

// Renglón al final del inicio. La copia se arma al abrir la hoja, para que el
// botón "Enviar" abra "Compartir" en el mismo toque (el iPhone lo exige).
export function GuardarCopia({ yo, datos, onCargar }) {
  const [ultima, setUltima] = useState(null)
  const [abierta, setAbierta] = useState(false)
  const [archivo, setArchivo] = useState(null)
  const [error, setError] = useState('')
  const [previa, setPrevia] = useState(null)
  const entrada = useRef()

  useEffect(() => { leerUltimaCopia().then(setUltima).catch(() => {}) }, [])

  const abrir = () => {
    vibrar(8); setAbierta(true); setArchivo(null); setError(''); setPrevia(null)
    armarCopia(yo).then(setArchivo).catch(() => setError('No se pudo armar la copia. Cierre y vuelva a intentar.'))
  }
  const cerrar = () => setAbierta(false)
  const enviar = async () => {
    vibrar(10)
    if (await enviarCopia(archivo)) { setUltima(new Date().toISOString()); setAbierta(false) }
  }
  const elegido = async (e) => {
    const f = e.currentTarget.files?.[0]
    e.currentTarget.value = ''
    if (!f) return
    const r = await leerCopia(f, datos)
    if (r.error) return setError(r.error)
    r.antes = Object.fromEntries(Object.keys(NOMBRES).map((k) => [k, datos[k]?.length ?? 0]))
    setPrevia(r)
  }
  const cargar = async () => {
    vibrar(10)
    await onCargar(previa)
    setAbierta(false)
  }

  return (
    <>
      <button type="button" class="copia" onClick={abrir}>
        <span class="cp-ic"><Icon name="floppy-disk-duotone" class="ic-s" /></span>
        <span class="rt"><b>Guardar copia</b><small>{ultima ? `La última fue ${cuando(ultima)}` : 'Todavía no hay ninguna'}</small></span>
        <Icon name="caret-right-bold" class="ic-xs flecha" />
      </button>
      <input ref={entrada} type="file" accept=".json,application/json" hidden onChange={elegido} />
      {abierta && (
        <div class="velo" onClick={cerrar}>
          {previa ? (
            <div class="hoja" role="dialog" aria-modal="true" aria-label="Cargar copia" onClick={(e) => e.stopPropagation()}>
              <Icon name="download-simple-duotone" class="ic hoja-ic copia-ic" />
              {previa.nuevos === 0 ? (
                <>
                  <p>Todo lo de esa copia ya está en este celular</p>
                  <button type="button" class="boton no-borrar ancho" onClick={cerrar}>Listo</button>
                </>
              ) : (
                <>
                  <p>¿Cargar la copia de {previa.de ?? 'otro celular'}?</p>
                  <span class="hoja-nota">Es {deCuando(previa.fecha)} y trae {queTrae(previa)}. No se borra nada de lo que ya hay.</span>
                  <div class="hoja-botones">
                    <button type="button" class="boton no-borrar" onClick={cerrar}>No</button>
                    <button type="button" class="boton enviar-copia" onClick={cargar}>Sí, cargar</button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div class="hoja" role="dialog" aria-modal="true" aria-label="Guardar copia" onClick={(e) => e.stopPropagation()}>
              <Icon name="floppy-disk-duotone" class="ic hoja-ic copia-ic" />
              <p>Mándele la copia a Santi por WhatsApp</p>
              <span class={`hoja-nota${error ? ' mal' : ''}`}>{error || 'Así lo anotado no se pierde si le pasa algo al celular.'}</span>
              <div class="hoja-botones">
                <button type="button" class="boton no-borrar" onClick={cerrar}>Ahora no</button>
                <button type="button" class="boton enviar-copia" disabled={!archivo} onClick={enviar}>{archivo ? 'Enviar' : 'Un momento…'}</button>
              </div>
              <button type="button" class="boton cargar-copia" onClick={() => { vibrar(8); setError(''); entrada.current.click() }}>
                <Icon name="download-simple-duotone" class="ic-s" /> Cargar una copia
              </button>
            </div>
          )}
        </div>
      )}
    </>
  )
}
