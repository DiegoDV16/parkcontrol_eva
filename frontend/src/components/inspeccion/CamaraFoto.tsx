import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCamera } from '@fortawesome/free-solid-svg-icons'
import { Modal } from '../Modal'

interface Props {
  abierto: boolean
  onCerrar: () => void
  onCapturar: (archivo: File) => void
}

export function CamaraFoto({ abierto, onCerrar, onCapturar }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const entradaNativa = useRef<HTMLInputElement>(null)
  const flujo = useRef<MediaStream | null>(null)
  const [lista, setLista] = useState(false)
  const [modoNativo, setModoNativo] = useState(false)
  const [capturando, setCapturando] = useState(false)

  useEffect(() => {
    if (!abierto) return

    let cancelado = false
    setLista(false)
    setModoNativo(false)

    async function iniciar() {
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setModoNativo(true)
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        })

        if (cancelado) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        flujo.current = stream
        if (video.current) {
          video.current.srcObject = stream
          await video.current.play()
          setLista(true)
        }
      } catch {
        // Si el navegador bloquea la webcam, usamos la cámara nativa.
        setModoNativo(true)
      }
    }

    void iniciar()

    return () => {
      cancelado = true
      flujo.current?.getTracks().forEach((track) => track.stop())
      flujo.current = null
    }
  }, [abierto])

  function cerrar() {
    flujo.current?.getTracks().forEach((track) => track.stop())
    flujo.current = null
    onCerrar()
  }

  function capturar() {
    const elemento = video.current
    if (!elemento || !lista) return

    setCapturando(true)

    const lienzo = document.createElement('canvas')
    lienzo.width = elemento.videoWidth
    lienzo.height = elemento.videoHeight
    const contexto = lienzo.getContext('2d')

    if (!contexto || lienzo.width === 0 || lienzo.height === 0) {
      setModoNativo(true)
      setCapturando(false)
      return
    }

    contexto.drawImage(elemento, 0, 0, lienzo.width, lienzo.height)

    lienzo.toBlob((blob) => {
      if (blob) {
        onCapturar(new File([blob], `foto-${Date.now()}.jpg`, { type: 'image/jpeg' }))
      } else {
        setModoNativo(true)
      }
      setCapturando(false)
    }, 'image/jpeg', 0.9)
  }

  function capturarNativa(evento: ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0]
    if (archivo) {
      onCapturar(archivo)
    }
    evento.target.value = ''
  }

  if (!abierto) return null

  return (
    <Modal abierto titulo="Tomar fotografía" onCerrar={cerrar} ancho="max-w-2xl">
      <div className="space-y-3">
        {modoNativo ? (
          <div className="rounded-xl border border-pc-border bg-pc-panel2/40 px-5 py-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-pc-mint/10 text-pc-mint">
              <FontAwesomeIcon icon={faCamera} className="h-5 w-5" />
            </span>
            <h3 className="mt-3 font-heading text-base font-bold text-pc-text">
              Usar cámara del dispositivo
            </h3>
            <p className="mx-auto mt-1 max-w-sm text-sm text-pc-muted">
              Se abrirá la cámara nativa del teléfono o el selector de imágenes del equipo.
            </p>
            <button
              type="button"
              className="pc-btn-primary mt-5"
              onClick={() => entradaNativa.current?.click()}
            >
              <FontAwesomeIcon icon={faCamera} className="h-4 w-4" />
              Abrir cámara
            </button>
            <input
              ref={entradaNativa}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={capturarNativa}
            />
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-xl border border-pc-border bg-black">
            <video
              ref={video}
              autoPlay
              playsInline
              muted
              className="mx-auto max-h-[65vh] w-full object-contain"
            />
            {!lista && (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-white">
                Iniciando cámara…
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-pc-border pt-4">
          <button type="button" className="pc-btn-ghost" onClick={cerrar}>
            Cancelar
          </button>
          {!modoNativo && (
            <button type="button" className="pc-btn-primary" disabled={!lista || capturando} onClick={capturar}>
              {capturando ? 'Capturando…' : 'Capturar foto'}
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}
