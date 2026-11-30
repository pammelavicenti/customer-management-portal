import { useState } from 'react'
import {
  Activity,
  CircleAlert,
  Layers3,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useCarteira } from './hooks/useCarteira'
import { Resumo } from './components/Resumo'
import { Janela } from './components/Janela'
import { Lista } from './pages/Carteira'
import { Cadastro } from './pages/Cadastro'
import { Detalhes } from './pages/Detalhes'
import type { Cliente } from './types/banco'

export default function App() {
  const { dados, erro, repetir, adicionar } = useCarteira()
  const [janela, setJanela] = useState<Cliente | 'novo' | null>(null)
  const [sucesso, setSucesso] = useState('')
  function salvar(c: Cliente) {
    adicionar(c)
    setJanela(null)
    setSucesso(c.nome + ' cadastrado com sucesso.')
  }
  return (
    <>
      <a className="pular" href="#principal">
        Ir para o conteúdo
      </a>
      <header className="topo">
        <div className="container barra">
          <div className="marca">
            <span className="simbolo" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Banco <b>Orla</b>
          </div>
          <span className="divisor" />
          <span className="area">Portal de gestão</span>
          <span className="interno">
            <ShieldCheck size={16} /> Ambiente interno
          </span>
        </div>
      </header>
      <main id="principal" className="container">
        <section className="hero">
          <div className="ondas" aria-hidden="true">
            {Array.from({ length: 15 }, (_, i) => (
              <i
                key={i}
                style={{ width: 180 + i * 26, height: 180 + i * 26 }}
              />
            ))}
          </div>
          <div className="hero-conteudo">
            <span className="secao">
              <Layers3 size={15} /> RELACIONAMENTO
            </span>
            <h1>Portal de Gestão de Clientes</h1>
            <p>Consulte sua carteira de clientes, contas e agências.</p>
          </div>
          <button
            className="novo"
            disabled={!dados}
            onClick={() => setJanela('novo')}
          >
            <Plus size={19} /> Novo cliente
          </button>
        </section>
        <Resumo dados={dados} />
        {sucesso && (
          <p className="mensagem" role="status">
            {sucesso}
          </p>
        )}
        {!!dados?.descartados && (
          <p className="nota" role="status">
            {dados.descartados} registro(s) com dados inconsistentes foram
            omitidos.
          </p>
        )}
        {dados ? (
          <Lista key={dados.clientes.length} dados={dados} abrir={setJanela} />
        ) : (
          <section className="painel aviso" aria-live="polite">
            {erro ? (
              <>
                <CircleAlert />
                <h2>Não foi possível carregar a carteira</h2>
                <p>
                  Verifique sua conexão e tente consultar as planilhas
                  novamente.
                </p>
                <button onClick={repetir}>
                  <RefreshCw size={16} /> Tentar novamente
                </button>
              </>
            ) : (
              <>
                <Activity />
                <p>Carregando clientes, contas e agências…</p>
              </>
            )}
          </section>
        )}
      </main>
      <footer className="container rodape">
        <span>Banco Orla</span> Portal de Gestão de Clientes
      </footer>
      {dados && janela && (
        <Janela
          titulo={janela === 'novo' ? 'Novo cliente' : janela.nome}
          fechar={() => setJanela(null)}
        >
          {janela === 'novo' ? (
            <Cadastro
              dados={dados}
              salvar={salvar}
              fechar={() => setJanela(null)}
            />
          ) : (
            <Detalhes dados={dados} c={janela} />
          )}
        </Janela>
      )}
    </>
  )
}
