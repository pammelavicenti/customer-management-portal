import type { Carteira, Cliente } from '../types/banco'
import { documento, moeda } from '../utils/format'
function Campos({ itens }: { itens: [string, string | number | undefined][] }) {
  return (
    <dl>
      {itens.map(([label, v]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{v || (v === 0 ? '0' : 'Não informado')}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Detalhes({ c, dados }: { c: Cliente; dados: Carteira }) {
  const a = dados.agencias.find((a) => a.codigo === c.codigoAgencia)
  const contas = dados.contas.filter(
    (conta) => c.cpfCnpj && conta.cpfCnpjCliente === c.cpfCnpj,
  )
  return (
    <div className="janela-corpo">
      <h3>Dados do cliente</h3>
      <Campos
        itens={[
          ['Nome', c.nome],
          ['Nome social', c.nomeSocial],
          ['CPF/CNPJ', documento(c.cpfCnpj)],
          ['RG', c.rg],
          ['Nascimento', c.dataNascimento.toLocaleDateString('pt-BR')],
          ['Estado civil', c.estadoCivil],
          ['E-mail', c.email],
          ['Endereço', c.endereco],
          ['Renda anual', moeda(c.rendaAnual)],
          ['Patrimônio', moeda(c.patrimonio)],
          [
            'Código da agência',
            Number.isFinite(c.codigoAgencia) ? c.codigoAgencia : undefined,
          ],
          ['ID do cliente', c.id],
        ]}
      />
      <h3>Agência vinculada</h3>
      {a ? (
        <Campos
          itens={[
            ['Nome', a.nome],
            ['Código', a.codigo],
            ['Endereço', a.endereco],
            ['ID da agência', a.id],
          ]}
        />
      ) : (
        <p>Agência não encontrada.</p>
      )}
      <h3>Contas bancárias ({contas.length})</h3>
      {contas.length ? (
        contas.map((k) => (
          <Campos
            key={k.id}
            itens={[
              ['Tipo', k.tipo === 'corrente' ? 'Corrente' : 'Poupança'],
              ['ID da conta', k.id],
              ['CPF/CNPJ do titular', documento(k.cpfCnpjCliente)],
              ['Saldo', moeda(k.saldo)],
              ['Limite de crédito', moeda(k.limiteCredito)],
              ['Crédito disponível', moeda(k.creditoDisponivel)],
            ]}
          />
        ))
      ) : (
        <p>Nenhuma conta vinculada a este cliente.</p>
      )}
    </div>
  )
}
