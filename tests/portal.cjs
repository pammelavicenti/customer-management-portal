const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const Papa = require('papaparse')
const axe = require('axe-core')

async function run() {
  const browser = await chromium.launch({
    channel: 'chrome',
    executablePath: process.env.CHROME_PATH,
    headless: true,
  })
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 900 },
    })
    const erros = []
    page.on('pageerror', (e) => erros.push(e.message))
    page.on('requestfailed', (r) =>
      console.log(
        'Requisição interrompida:',
        new URL(r.url()).hostname,
        r.failure()?.errorText,
      ),
    )
    const base = process.env.PORTAL_URL || 'http://127.0.0.1:5173'
    const abas = ['clientes', 'contas', 'agencias']
    const respostas = abas.map((aba) =>
      page.waitForResponse((r) => r.url().includes('sheet=' + aba), {
        timeout: 45000,
      }),
    )
    const [, csv] = await Promise.all([page.goto(base), Promise.all(respostas)])
    const tabelas = await Promise.all(
      csv.map(async (res) => {
        assert.equal(res.ok(), true)
        const [cab, ...linhas] = Papa.parse(await res.text(), {
          delimiter: ',',
          skipEmptyLines: 'greedy',
        }).data
        return linhas.map((r) =>
          Object.fromEntries(cab.map((key, i) => [key, r[i]])),
        )
      }),
    )
    const [clientes, contas, agencias] = tabelas
    const rows = page.locator('tbody tr')
    await rows.first().waitFor()
    console.log(
      'Indicadores:',
      await page.locator('.indicador strong').allTextContents(),
    )
    const clean = (v) => v.replace(/\D/g, '')
    assert.equal(await rows.count(), 10)
    const nome1 = await rows.first().locator('.nome').innerText()
    await page.getByRole('button', { name: 'Próxima página' }).click()
    assert.notEqual(await rows.first().locator('.nome').innerText(), nome1)
    const busca = page.getByRole('searchbox')
    const cliente = clientes.find(
      (c) =>
        contas.some((k) => clean(k.cpfCnpjCliente) === clean(c.cpfCnpj)) &&
        agencias.some((a) => a.codigo === c.codigoAgencia),
    )
    await busca.fill(
      cliente.nome
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase(),
    )
    await rows.filter({ hasText: cliente.nome }).first().waitFor()
    for (const doc of [clean(cliente.cpfCnpj), cliente.cpfCnpj]) {
      await busca.fill(doc)
      await rows.filter({ hasText: cliente.nome }).first().waitFor()
    }
    await rows
      .first()
      .getByRole('button', { name: /Ver detalhes/ })
      .click()
    const dialog = page.getByRole('dialog')
    const vinculadas = contas.filter(
      (c) => clean(c.cpfCnpjCliente) === clean(cliente.cpfCnpj),
    )
    const agencia = agencias.find((a) => a.codigo === cliente.codigoAgencia)
    assert.equal(await dialog.locator('dl').count(), 2 + vinculadas.length)
    assert.match(await dialog.innerText(), new RegExp(agencia.nome))
    assert.equal(await dialog.locator('dl').first().locator('dt').count(), 12)
    assert.equal(await dialog.locator('dl').nth(1).locator('dt').count(), 4)
    assert.equal(await dialog.locator('dl').last().locator('dt').count(), 6)
    await page.keyboard.press('Escape')
    assert.match(
      await page.locator(':focus').getAttribute('aria-label'),
      /Ver detalhes/,
    )
    await busca.fill('')
    await page.getByLabel('Filtrar por agência').selectOption(agencia.codigo)
    assert(
      (await rows.locator('.tag').allTextContents()).every(
        (n) => n === agencia.nome,
      ),
    )
    await busca.fill('zzzz-sem-correspondencia')
    await page.getByText('Nenhum cliente encontrado').waitFor()
    await page.getByRole('button', { name: 'Limpar filtros' }).click()
    await page.addScriptTag({ content: axe.source })
    const audit = async () => {
      const violations = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
          })
        ).violations.map((v) => v.id),
      )
      assert.deepEqual(violations, [])
    }
    await audit()
    await page.getByRole('button', { name: 'Novo cliente' }).click()
    const enviar = dialog.getByRole('button', { name: 'Cadastrar cliente' })
    await enviar.click()
    assert((await dialog.getByRole('alert').count()) >= 9)
    await audit()
    const documento = ['52998224725', '11144477735', '11222333000181'].find(
      (v) => !clientes.some((c) => clean(c.cpfCnpj) === v),
    )
    assert(documento)
    const nome = 'Cliente de verificação temporária'
    for (const [id, value] of Object.entries({
      nome,
      cpfCnpj: '11111111111',
      email: 'teste@example.org',
      endereco: 'Rua de teste, 10',
      rendaAnual: '85.000,00',
      patrimonio: '1000.50',
      dataNascimento: '2000-01-01',
    }))
      await dialog.locator('#' + id).fill(value)
    await dialog.locator('#estadoCivil').selectOption('Solteiro')
    await dialog.locator('#codigoAgencia').selectOption(agencia.codigo)
    await enviar.click()
    await dialog.getByText('Informe um CPF ou CNPJ válido.').waitFor()
    await dialog.locator('#cpfCnpj').fill(documento)
    await enviar.click()
    await rows
      .first()
      .getByRole('button', { name: new RegExp(nome) })
      .first()
      .waitFor()
    await rows.first().locator('.nome').click()
    await dialog.getByText('Nenhuma conta vinculada a este cliente.').waitFor()
    await dialog.getByRole('button', { name: 'Fechar painel' }).click()
    await page.getByRole('button', { name: 'Novo cliente' }).click()
    await dialog.locator('#cpfCnpj').fill(documento)
    await enviar.click()
    await dialog.getByText('Este CPF/CNPJ já está cadastrado.').waitFor()
    await page.keyboard.press('Escape')
    await page.reload()
    await rows.first().waitFor()
    await busca.fill(documento)
    await page.getByText('Nenhum cliente encontrado').waitFor()
    await page.getByRole('button', { name: 'Limpar filtros' }).click()
    for (const width of [768, 375]) {
      await page.setViewportSize({ width, height: 812 })
      const layout = await page.evaluate(() => ({
        documento: document.documentElement.scrollWidth,
        janela: innerWidth,
      }))
      assert(layout.documento <= layout.janela, JSON.stringify(layout))
      await page.getByRole('button', { name: 'Novo cliente' }).click()
      assert(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
      await page.keyboard.press('Escape')
    }
    await page.route('**/*gviz/tq*', (route) => route.abort('failed'))
    await page.reload()
    await page.getByRole('button', { name: 'Tentar novamente' }).waitFor()
    await page.unroute('**/*gviz/tq*')
    await page.getByRole('button', { name: 'Tentar novamente' }).click()
    await rows.first().waitFor()
    assert.deepEqual(erros, [])
    console.log(
      'OK: fontes reais, pesquisa, paginação, filtro, detalhes, teclado, cadastro, duplicidade, recarga, acessibilidade básica, responsividade e recuperação.',
    )
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
