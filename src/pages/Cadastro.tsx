import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  schemaCliente,
  type CadastroValidado,
  type Entrada,
} from '../schemas/cliente'
import type { Carteira, Cliente } from '../types/banco'
import { estados } from '../services/planilhas'

export function Cadastro({
  dados,
  salvar,
  fechar,
}: {
  dados: Carteira
  salvar: (c: Cliente) => void
  fechar: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Entrada, unknown, CadastroValidado>({
    resolver: zodResolver(schemaCliente(dados)),
  })
  function campo(
    key: keyof Entrada,
    label: string,
    type = 'text',
    options?: readonly { value: string; label: string }[],
  ) {
    const props = {
      ...register(key),
      id: key,
      'aria-invalid': !!errors[key],
      'aria-describedby': errors[key] ? key + '-erro' : undefined,
      'aria-required': key !== 'rg' && key !== 'nomeSocial',
    }
    return (
      <div className="campo">
        <label htmlFor={key}>{label}</label>
        {options ? (
          <select {...props}>
            <option value="">Selecione</option>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            {...props}
            type={type}
            inputMode={
              key === 'rendaAnual' || key === 'patrimonio'
                ? 'decimal'
                : undefined
            }
          />
        )}
        {errors[key] && (
          <small id={key + '-erro'} role="alert">
            {errors[key].message}
          </small>
        )}
      </div>
    )
  }
  return (
    <form
      className="janela-corpo"
      noValidate
      onSubmit={handleSubmit((v) => salvar({ ...v, id: crypto.randomUUID() }))}
    >
      <p className="nota">
        O cadastro fica disponível até você recarregar a página.
      </p>
      <fieldset>
        <legend>Identificação</legend>
        <div className="grade">
          {campo('nome', 'Nome completo')}
          {campo('nomeSocial', 'Nome social (opcional)')}
          {campo('cpfCnpj', 'CPF/CNPJ')}
          {campo('rg', 'RG (opcional)')}
          {campo('dataNascimento', 'Data de nascimento', 'date')}
          {campo(
            'estadoCivil',
            'Estado civil',
            'text',
            estados.map((v) => ({ label: v, value: v })),
          )}
        </div>
      </fieldset>
      <fieldset>
        <legend>Contato</legend>
        <div className="grade">
          {campo('email', 'E-mail', 'email')}
          {campo('endereco', 'Endereço')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Dados bancários</legend>
        <div className="grade">
          {campo('rendaAnual', 'Renda anual (R$)')}
          {campo('patrimonio', 'Patrimônio (R$)')}
          {campo(
            'codigoAgencia',
            'Agência',
            'text',
            dados.agencias.map((a) => ({
              label: a.codigo + ' · ' + a.nome,
              value: String(a.codigo),
            })),
          )}
        </div>
      </fieldset>
      <div className="acoes">
        <button type="button" onClick={fechar}>
          Cancelar
        </button>
        <button className="primario" type="submit">
          Cadastrar cliente
        </button>
      </div>
    </form>
  )
}
