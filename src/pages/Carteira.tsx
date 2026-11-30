import { useState } from 'react'
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  List,
  Eye,
  UserRoundSearch,
} from 'lucide-react'
import { texto, digitos, documento } from '../utils/format'
import type { Carteira as Dados, Cliente } from '../types/banco'

export function Lista({
  dados,
  abrir,
}: {
  dados: Dados
  abrir: (c: Cliente) => void
}) {
  const [busca, setBusca] = useState('')
  const [agencia, setAgencia] = useState('')
  const [pagina, setPagina] = useState(1)
  const termo = texto(busca)
  const doc = /^[\d./\s-]+$/.test(termo) ? digitos(termo) : ''
  const itens = dados.clientes.filter(
    (c) =>
      (!agencia || String(c.codigoAgencia) === agencia) &&
      (texto(c.nome).includes(termo) ||
        (c.nomeSocial && texto(c.nomeSocial).includes(termo)) ||
        (doc && c.cpfCnpj.includes(doc))),
  )
  const total = Math.ceil(itens.length / 10)
  const inicio = (pagina - 1) * 10
  function limpar() {
    setBusca('')
    setAgencia('')
    setPagina(1)
  }
  return (
    <section className="painel" aria-labelledby="titulo-lista">
      <div className="lista-topo">
        <h2 id="titulo-lista">
          <List size={21} /> Lista de clientes
        </h2>
        <span className="contagem" role="status">
          {itens.length} {itens.length === 1 ? 'resultado' : 'resultados'}
        </span>
      </div>
      <div className="filtros">
        <label className="pesquisa">
          <span className="sr">Pesquisar por nome ou CPF/CNPJ</span>
          <Search size={18} />
          <input
            type="search"
            placeholder="Pesquisar por nome ou CPF/CNPJ"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPagina(1)
            }}
          />
        </label>
        <label className="agencia">
          <SlidersHorizontal size={16} />
          <span className="sr">Filtrar por agência</span>
          <select
            value={agencia}
            onChange={(e) => {
              setAgencia(e.target.value)
              setPagina(1)
            }}
          >
            <option value="">Todas as agências</option>
            {dados.agencias.map((a) => (
              <option key={a.id} value={a.codigo}>
                {a.codigo} · {a.nome}
              </option>
            ))}
          </select>
        </label>
      </div>
      {itens.length > 0 ? (
        <div
          className="rolagem"
          role="region"
          aria-label="Tabela de clientes"
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                {['Cliente', 'CPF / CNPJ', 'E-mail', 'Agência', ''].map(
                  (t, i) => (
                    <th scope="col" key={i}>
                      {t || <span className="sr">Detalhes</span>}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {itens.slice(inicio, inicio + 10).map((c, i) => {
                const partes = c.nome.split(/\s+/)
                const iniciais =
                  partes[0][0] + (partes.length > 1 ? partes.at(-1)![0] : '')
                const a = dados.agencias.find(
                  (a) => a.codigo === c.codigoAgencia,
                )
                return (
                  <tr key={c.id}>
                    <th scope="row">
                      <button className="nome" onClick={() => abrir(c)}>
                        <span
                          aria-hidden="true"
                          className={'avatar tom' + (i % 5)}
                        >
                          {iniciais}
                        </span>
                        {c.nome}
                      </button>
                    </th>
                    <td className="numerico">{documento(c.cpfCnpj) || '—'}</td>
                    <td>{c.email || '—'}</td>
                    <td>
                      {a ? (
                        <span className="tag">{a.nome || a.codigo}</span>
                      ) : (
                        'Sem vínculo'
                      )}
                    </td>
                    <td>
                      <button
                        className="icone"
                        aria-label={'Ver detalhes de ' + c.nome}
                        onClick={() => abrir(c)}
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="aviso">
          <UserRoundSearch />
          <h3>Nenhum cliente encontrado</h3>
          {(busca || agencia) && (
            <button onClick={limpar}>Limpar filtros</button>
          )}
        </div>
      )}
      {!!total && (
        <div className="paginacao">
          <span>
            Exibindo {inicio + 1}–{Math.min(inicio + 10, itens.length)} de{' '}
            {itens.length}
          </span>
          <nav aria-label="Paginação">
            <button
              className="icone"
              disabled={pagina === 1}
              aria-label="Página anterior"
              onClick={() => setPagina((p) => p - 1)}
            >
              <ChevronLeft size={17} />
            </button>
            <span>
              Página <b>{pagina}</b> de {total}
            </span>
            <button
              className="icone"
              disabled={pagina === total}
              aria-label="Próxima página"
              onClick={() => setPagina((p) => p + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </nav>
        </div>
      )}
    </section>
  )
}
