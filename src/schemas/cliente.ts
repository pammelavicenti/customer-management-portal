import { z } from 'zod'
import { estados } from '../services/planilhas'
import { data, digitos, documentoValido, valor } from '../utils/format'
import type { Carteira } from '../types/banco'

const obrigatorio = z.string().trim().min(1, 'Preencha este campo.')
const dinheiro = z
  .string()
  .transform(valor)
  .refine(
    (n) => Number.isFinite(n) && n >= 0,
    'Informe um valor válido igual ou maior que zero.',
  )
export function schemaCliente(dados: Carteira) {
  return z.object({
    nome: obrigatorio,
    nomeSocial: z.string().trim().optional(),
    rg: z.string().trim().optional(),
    cpfCnpj: obrigatorio
      .refine(documentoValido, 'Informe um CPF ou CNPJ válido.')
      .transform(digitos)
      .refine(
        (v) => !dados.clientes.some((c) => c.cpfCnpj === v),
        'Este CPF/CNPJ já está cadastrado.',
      ),
    dataNascimento: z
      .string()
      .transform(data)
      .refine(
        (d) => Number.isFinite(+d) && d <= new Date(),
        'Informe uma data de nascimento válida até hoje.',
      ),
    email: z.string().trim().pipe(z.email('Informe um e-mail válido.')),
    endereco: obrigatorio,
    rendaAnual: dinheiro,
    patrimonio: dinheiro,
    estadoCivil: z.enum(estados, { error: 'Selecione o estado civil.' }),
    codigoAgencia: obrigatorio
      .transform(Number)
      .refine(
        (n) => dados.agencias.some((a) => a.codigo === n),
        'Selecione uma agência existente.',
      ),
  })
}
export type Entrada = z.input<ReturnType<typeof schemaCliente>>
export type CadastroValidado = z.output<ReturnType<typeof schemaCliente>>
