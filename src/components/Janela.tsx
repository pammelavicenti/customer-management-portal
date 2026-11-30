import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function Janela({
  titulo,
  fechar,
  children,
}: {
  titulo: string
  fechar: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    const anterior = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (anterior instanceof HTMLElement) anterior.focus()
    }
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="janela-titulo" onCancel={fechar}>
      <div className="janela-topo">
        <h2 id="janela-titulo">{titulo}</h2>
        <button
          className="icone"
          onClick={fechar}
          aria-label="Fechar painel"
          autoFocus
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
