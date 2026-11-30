import { UsersRound, WalletCards, Landmark } from 'lucide-react'
import type { Carteira } from '../types/banco'

export function Resumo({ dados }: { dados?: Carteira }) {
  return (
    <section className="resumo" aria-label="Indicadores da carteira">
      {[
        {
          label: 'Total de clientes',
          n: dados?.clientes.length,
          Icon: UsersRound,
          cor: 'azul',
        },
        {
          label: 'Contas bancárias',
          n: dados?.contas.length,
          Icon: WalletCards,
          cor: 'verde',
        },
        {
          label: 'Agências',
          n: dados?.agencias.length,
          Icon: Landmark,
          cor: 'lilas',
        },
      ].map(({ label, n, Icon, cor }) => (
        <div className={'indicador ' + cor} key={label}>
          <div>
            <span>{label}</span>
            <strong>{n?.toLocaleString('pt-BR') ?? '—'}</strong>
          </div>
          <i>
            <Icon size={22} strokeWidth={1.7} />
          </i>
        </div>
      ))}
    </section>
  )
}
