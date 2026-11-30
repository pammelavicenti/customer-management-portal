import Papa from 'papaparse'
import type { Agencia, Carteira, Cliente, Conta } from '../types/banco'
import { data, digitos, texto, valor } from '../utils/format'

const origem =
  'https://docs.google.com/spreadsheets/d/1LkyaeCgiyaIN1IxXnbZQPmVMIcht3PIxMDUXHsvczK0/gviz/tq?tqx=out:csv&sheet='
type Linha = Record<string, string>
export const estados = ['Solteiro', 'Casado', 'Viúvo', 'Divorciado'] as const
const codigo = (s: string) =>
  /^\d+$/.test(s) && Number.isSafeInteger(Number(s)) ? Number(s) : NaN

async function ler<T>(
  aba: string,
  campos: string[],
  converter: (r: Linha) => T | undefined,
  signal: AbortSignal,
) {
  const res = await fetch(origem + aba, { signal, cache: 'no-store' })
  if (!res.ok) throw new Error('Falha ao consultar ' + aba)
  const parsed = Papa.parse<string[]>((await res.text()).trim(), {
    delimiter: ',',
    skipEmptyLines: 'greedy',
  })
  const [header = [], ...rows] = parsed.data
  const indices = campos.map((key) =>
    header.findIndex((h) => texto(h) === texto(key)),
  )
  if (indices.includes(-1) || parsed.errors.length)
    throw new Error('CSV inválido em ' + aba)
  const items: T[] = []
  let descartados = 0
  for (const row of rows) {
    const r = Object.fromEntries(
      campos.map((k, i) => [k, (row[indices[i]] ?? '').trim()]),
    )
    const item = converter(r)
    if (item) items.push(item)
    else descartados++
  }
  return { items, descartados }
}
export async function carregar(signal: AbortSignal): Promise<Carteira> {
  const [clientes, contas, agencias] = await Promise.all([
    ler<Cliente>(
      'clientes',
      'id cpfCnpj rg dataNascimento nome nomeSocial email endereco rendaAnual patrimonio estadoCivil codigoAgencia'.split(
        ' ',
      ),
      (r) => {
        const estadoCivil = estados.find(
          (e) => texto(e) === texto(r.estadoCivil),
        )
        const rendaAnual = valor(r.rendaAnual),
          patrimonio = valor(r.patrimonio),
          dataNascimento = data(r.dataNascimento)
        if (
          !r.id ||
          !r.nome ||
          !estadoCivil ||
          ![rendaAnual, patrimonio, +dataNascimento].every(Number.isFinite)
        )
          return
        return {
          id: r.id,
          nome: r.nome,
          nomeSocial: r.nomeSocial || undefined,
          rg: r.rg || undefined,
          cpfCnpj: digitos(r.cpfCnpj),
          endereco: r.endereco,
          email: r.email,
          estadoCivil,
          rendaAnual,
          patrimonio,
          dataNascimento,
          codigoAgencia: codigo(r.codigoAgencia),
        }
      },
      signal,
    ),
    ler<Conta>(
      'contas',
      'id cpfCnpjCliente tipo saldo limiteCredito creditoDisponivel'.split(' '),
      (r) => {
        const tipo = texto(r.tipo),
          saldo = valor(r.saldo),
          limiteCredito = valor(r.limiteCredito),
          creditoDisponivel = valor(r.creditoDisponivel)
        if (
          !r.id ||
          (tipo !== 'corrente' && tipo !== 'poupanca') ||
          ![saldo, limiteCredito, creditoDisponivel].every(Number.isFinite)
        )
          return
        return {
          id: r.id,
          cpfCnpjCliente: digitos(r.cpfCnpjCliente),
          tipo,
          saldo,
          limiteCredito,
          creditoDisponivel,
        }
      },
      signal,
    ),
    ler<Agencia>(
      'agencias',
      ['id', 'codigo', 'nome', 'endereco'],
      (r) => {
        const c = codigo(r.codigo)
        if (r.id && Number.isFinite(c))
          return { id: r.id, codigo: c, nome: r.nome, endereco: r.endereco }
      },
      signal,
    ),
  ])
  return {
    clientes: clientes.items,
    contas: contas.items,
    agencias: agencias.items,
    descartados:
      clientes.descartados + contas.descartados + agencias.descartados,
  }
}
