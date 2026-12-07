import { useEffect, useState } from 'preact/hooks'
import { Icon } from './Icon.jsx'
import { vibrar } from './comunes.jsx'
import { cuando } from './formato.js'
import { armarCopia, enviarCopia, leerUltimaCopia } from './copia.js'

// Renglón al final del inicio. La copia se arma al abrir la hoja, para que el
// botón "Enviar" abra "Compartir" en el mismo toque (el iPhone lo exige).
export function GuardarCopia({ yo }) {
  const [ultima, setUltima] = useState(null)
  const [abierta, setAbierta] = useState(false)
  const [archivo, setArchivo] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => { leerUltimaCopia().then(setUltima).catch(() => {}) }, [])

  const abrir = () => {
    vibrar(8); setAbierta(true); setArchivo(null); setError(false)
    armarCopia(yo).then(setArchivo).catch(() => setError(true))
  }
  const cerrar = () => setAbierta(false)
  const enviar = async () => {
    vibrar(10)
    if (await enviarCopia(archivo)) { setUltima(new Date().toISOString()); setAbierta(false) }
  }

  return (
    <>
      <button type="button" class="copia" onClick={abrir}>
        <span class="cp-ic"><Icon name="floppy-disk-duotone" class="ic-s" /></span>
        <span class="rt"><b>Guardar copia</b><small>{ultima ? `La última fue ${cuando(ultima)}` : 'Todavía no hay ninguna'}</small></span>
        <Icon name="caret-right-bold" class="ic-xs flecha" />
      </button>
      {abierta && (
        <div class="velo" onClick={cerrar}>
          <div class="hoja" role="dialog" aria-modal="true" aria-label="Guardar copia" onClick={(e) => e.stopPropagation()}>
            <Icon name="floppy-disk-duotone" class="ic hoja-ic copia-ic" />
            <p>Mándele la copia a Santi por WhatsApp</p>
            <span class="hoja-nota">{error ? 'No se pudo armar la copia. Cierre y vuelva a intentar.' : 'Así lo anotado no se pierde si le pasa algo al celular.'}</span>
            <div class="hoja-botones">
              <button type="button" class="boton no-borrar" onClick={cerrar}>Ahora no</button>
              <button type="button" class="boton enviar-copia" disabled={!archivo} onClick={enviar}>{archivo ? 'Enviar' : 'Un momento…'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
