import type { InputHTMLAttributes } from "react";
import type { CepStatus } from "../../hooks/useBuyerForm";
import * as C from "../../style/pages/Checkout.styles";
import {
  BRAZILIAN_STATES,
  BuyerErrors,
  BuyerForm,
} from "../../utils/buyer-form";

interface FieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "name" | "onChange" | "value" | "form"
> {
  name: keyof BuyerForm;
  label: string;
  values: BuyerForm;
  errors: BuyerErrors;
  onField: (field: keyof BuyerForm, value: string) => void;
  wide?: boolean;
}

// Um campo com rótulo e mensagem de erro. aria-invalid e aria-describedby
// fazem o leitor de tela anunciar o erro junto com o campo.
function Field({
  name,
  label,
  values,
  errors,
  onField,
  wide,
  ...input
}: FieldProps) {
  const error = errors[name];
  return (
    <C.Field data-wide={wide || undefined}>
      <span>{label}</span>
      <input
        {...input}
        name={name}
        value={values[name]}
        onChange={(event) => onField(name, event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
      />
      {error && <small id={`${name}-error`}>{error}</small>}
    </C.Field>
  );
}

interface BuyerFieldsProps {
  form: BuyerForm;
  errors: BuyerErrors;
  cepStatus: CepStatus;
  onField: (field: keyof BuyerForm, value: string) => void;
}

// Os dois grupos de campos (comprador e endereço). Fica dentro de um
// <C.BuyerForm> (classe checkout__form), que dá o grid dos fieldsets.
export default function BuyerFields({
  form,
  errors,
  cepStatus,
  onField,
}: BuyerFieldsProps) {
  const field = { values: form, errors, onField };
  return (
    <>
      <fieldset>
        <legend>Seus dados</legend>
        <Field
          {...field}
          name="name"
          label="Nome completo"
          autoComplete="name"
          wide
        />
        <Field
          {...field}
          name="cpf"
          label="CPF"
          inputMode="numeric"
          placeholder="000.000.000-00"
        />
        <Field
          {...field}
          name="phone"
          label="Celular"
          type="tel"
          autoComplete="tel-national"
          placeholder="(11) 98765-4321"
        />
      </fieldset>

      <fieldset>
        <legend>Endereço de entrega</legend>
        <Field
          {...field}
          name="zip"
          label="CEP"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="00000-000"
        />
        <C.CepHint aria-live="polite">
          {cepStatus === "loading" && "Buscando endereço…"}
          {cepStatus === "notFound" &&
            "CEP não encontrado. Preencha o endereço manualmente."}
        </C.CepHint>
        <Field
          {...field}
          name="street"
          label="Rua"
          autoComplete="address-line1"
          wide
        />
        <Field {...field} name="number" label="Número" />
        <Field
          {...field}
          name="complement"
          label="Complemento (opcional)"
          autoComplete="address-line2"
        />
        <Field {...field} name="district" label="Bairro" />
        <Field
          {...field}
          name="city"
          label="Cidade"
          autoComplete="address-level2"
        />
        <C.Field>
          <span>UF</span>
          <select
            name="state"
            value={form.state}
            onChange={(event) => onField("state", event.target.value)}
            aria-invalid={errors.state ? true : undefined}
            autoComplete="address-level1"
          >
            <option value="">—</option>
            {BRAZILIAN_STATES.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
          {errors.state && <small>{errors.state}</small>}
        </C.Field>
      </fieldset>
    </>
  );
}
