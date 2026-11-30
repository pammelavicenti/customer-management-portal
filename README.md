# Portal de Gestão de Clientes

Aplicação frontend do Banco Orla, instituição fictícia criada para o Teste Prático de Estágio Banestes 2027. O portal permite consultar uma carteira de clientes, identificar as contas e a agência de cada titular e experimentar o cadastro de clientes durante a visita.

## Executar localmente

O projeto foi verificado com Node.js 24.15 e npm 11. Na raiz do repositório, execute:

```sh
npm ci
npm run dev
```

Abra o endereço exibido pelo Vite. Para compilar e conferir a versão de produção:

```sh
npm run lint
npm run build
npm run preview
```

## Uso do portal

Os três indicadores mostram quantos clientes, contas e agências foram carregados. A lista combina a pesquisa por nome, nome social ou documento com a seleção de agência. A contagem acompanha os filtros e cada página exibe até dez registros. A busca por nome ignora acentos e caixa. Documentos aceitam pesquisa parcial, com ou sem máscara.

Selecione o nome ou o botão de detalhes para consultar identificação, contato, renda, patrimônio, agência e contas do titular. O painel mostra cada conta separadamente, inclusive seu limite e crédito disponível. Escape fecha o painel e devolve o foco ao controle que o abriu. Em telas estreitas, a tabela permite rolagem horizontal.

Em **Novo cliente**, informe os campos solicitados. Nome social e RG são opcionais. React Hook Form conecta os controles ao esquema Zod, que verifica documento e dígitos verificadores, duplicidade, e-mail, data real até o dia atual, valores monetários não negativos e agência presente na carteira. Após o envio, o novo cliente recebe um identificador de `crypto.randomUUID()` e aparece no início da primeira página com os filtros limpos.

## Integração e decisões de dados

A cada abertura, o navegador solicita as abas **clientes**, **contas** e **agencias** em paralelo com a Fetch API. Cada resposta passa por `response.text()` e pelo Papa Parse. A leitura por nome de coluna suporta reordenação, colunas extras, campos entre aspas e vírgulas em endereços. Os endereços das consultas estão centralizados em `src/services/planilhas.ts`. [Planilha de origem](https://docs.google.com/spreadsheets/d/1LkyaeCgiyaIN1IxXnbZQPmVMIcht3PIxMDUXHsvczK0/edit)

- Os textos têm os espaços externos removidos. RG e nome social vazios tornam-se opcionais. Campos textuais ausentes nos detalhes recebem a indicação “Não informado”.
- Documentos permanecem strings para preservar zeros iniciais. As contas são associadas comparando os dígitos de `cpfCnpjCliente` com os de `cpfCnpj`. Um documento vazio nunca associa dois registros. A checagem dos dígitos verificadores é aplicada no cadastro.
- O vínculo de agência compara `Cliente.codigoAgencia` com `Agencia.codigo` como números. O cliente continua consultável quando o código está ausente ou não corresponde a uma agência.
- Valores monetários aceitam ponto decimal da fonte e notação brasileira, como `85000.00` e `85.000,00`. Datas em `AAAA-MM-DD` e `DD/MM/AAAA` são conferidas no calendário e exibidas no fuso local.
- Linhas sem identidade ou com tipos essenciais impossíveis de converter são omitidas, e o portal informa a quantidade. Uma falha de rede, cabeçalho obrigatório ausente ou CSV estruturalmente inválido aciona a tela de erro com nova tentativa. As três abas são exibidas juntas para manter a consulta consistente.
- O estado React reúne dados carregados e novos clientes. Cadastros atualizam apenas essa instância da página. Recarregar a página ou abrir outra aba inicia uma nova consulta à origem. A aplicação não escreve na planilha e não usa armazenamento persistente.

## Organização

| Local | Responsabilidade |
| --- | --- |
| `src/services/` | Busca HTTP e conversão dos CSVs nas interfaces de domínio |
| `src/types/` | Contratos TypeScript de cliente, conta, agência e carteira |
| `src/utils/` | Documentos, datas, moeda e texto de pesquisa |
| `src/hooks/` | Carregamento, cancelamento, nova tentativa e inclusão em memória |
| `src/pages/` | Lista paginada, detalhes e formulário |
| `src/schemas/` | Regras e transformações do cadastro |
| `src/components/` | Indicadores e diálogo nativo acessível |
| `src/styles/` | CSS responsivo e estados de interação |
| `src/App.tsx` | Composição do portal e abertura dos painéis |
| `tests/portal.cjs` | Verificação de ponta a ponta com Chrome, Playwright Core e axe-core |

O Vite gera arquivos estáticos para hospedagem. React e TypeScript implementam a interface. Lucide React fornece os ícones. O projeto utiliza npm e Git e dispensa backend, banco de dados e autenticação.

## Reproduzir o teste de interface

Com Chrome instalado e `npm run dev` ativo em um terminal, execute em outro:

```sh
npm run test:ui
```

O teste usa por padrão `http://127.0.0.1:5173`. A variável `PORTAL_URL` permite testar outra porta ou a prévia de produção. `CHROME_PATH` aceita um caminho alternativo para o executável do navegador.

O roteiro consulta as três abas reais, percorre a paginação, pesquisa e filtra clientes, verifica campos e vínculos nos detalhes, exercita o cadastro e a recarga, verifica foco e executa regras automáticas de acessibilidade na lista e no formulário com erros. Também verifica dimensões de tablet e celular e interrompe requisições no navegador para testar a recuperação. O teste exige internet e uma carteira com mais de dez clientes, pelo menos um vínculo de conta e uma agência correspondente. Os dados inseridos durante o teste existem apenas em memória.

## Publicação no GitHub e na Vercel

1. Crie um repositório público vazio no GitHub.
2. Na raiz deste projeto, execute os comandos abaixo substituindo a URL pelo endereço do seu repositório.
3. Na Vercel, importe o repositório, selecione **Vite**, use a raiz do projeto e mantenha `npm run build` como comando de compilação e `dist` como diretório de saída. Selecione Node 24.x.
4. Abra o endereço de produção, confira o carregamento da carteira e informe o endereço público do repositório e o endereço do sistema no formulário oficial.

```sh
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin HEAD
```

## Limitações

A consulta depende da disponibilidade e do acesso público às planilhas do Google. Alterações na origem são lidas no próximo carregamento. O filtro e a paginação são feitos no navegador após baixar a carteira inteira. O cadastro aceita CPF e CNPJ numéricos. Os testes automáticos de acessibilidade cobrem os estados exercitados e não substituem uma avaliação com leitores de tela.
