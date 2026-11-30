import { useEffect, useState } from 'react'
import { carregar } from '../services/planilhas'
import type { Carteira, Cliente } from '../types/banco'

export function useCarteira() {
  const [dados, setDados] = useState<Carteira>()
  const [erro, setErro] = useState(false)
  const [tentativa, setTentativa] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 30000)
    let ativo = true
    carregar(controller.signal)
      .then((result) => {
        if (ativo) setDados(result)
      })
      .catch(() => {
        if (ativo) setErro(true)
      })
      .finally(() => clearTimeout(timeout))
    return () => {
      ativo = false
      clearTimeout(timeout)
      controller.abort()
    }
  }, [tentativa])
  function adicionar(c: Cliente) {
    setDados((prev) => prev && { ...prev, clientes: [c, ...prev.clientes] })
  }
  return {
    dados,
    erro,
    adicionar,
    repetir: () => {
      setErro(false)
      setTentativa((v) => v + 1)
    },
  }
}
