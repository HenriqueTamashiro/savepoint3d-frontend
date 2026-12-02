import type { InputHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../components/ProductCard/handler";
import * as S from "../../style/pages/Checkout.styles";
import { useCheckout } from "./handler";
import {
  BRAZILIAN_STATES,
  BuyerErrors,
  BuyerForm,
  CheckoutProps,
} from "./interface";

interface FieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "name" | "onChange" | "value" | "form"> {
  name: keyof BuyerForm;
  label: string;
  values: BuyerForm;
  errors: BuyerErrors;
  onField: (field: keyof BuyerForm, value: string) => void;
  wide?: boolean;
}

// Um campo com rótulo e mensagem de erro. aria-invalid e aria-describedby
// fazem o leitor de tela anunciar o erro junto com o campo.
function Field({ name, label, values, errors, onField, wide, ...input }: FieldProps) {
  const error = errors[name];
  return (
    <S.Field data-wide={wide || undefined}>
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
    </S.Field>
  );
}

export default function Checkout(props: CheckoutProps) {
  const {
    lines,
    subtotal,
    discount,
    total,
    form,
    errors,
    cepStatus,
    loading,
    error,
    setField,
    submit,
  } = useCheckout(props);
  const field = { values: form, errors, onField: setField };

  return (
    <S.StyleScope>
      <S.Page>
        <S.Header>
          <S.Brand to="/">
            SAVE POINT<span>3D</span>
          </S.Brand>
          <span>Checkout seguro</span>
        </S.Header>
        <S.Layout>
          <S.Content>
            <S.Eyebrow>Seu pedido</S.Eyebrow>
            <h1>Confirme seu próximo checkpoint.</h1>
            {lines.length === 0 ? (
              <S.Empty>
                <h2>Seu carrinho está vazio.</h2>
                <Link to="/colecao">Explorar coleção</Link>
              </S.Empty>
            ) : (
              <>
                <S.Items>
                  {lines.map((line) => (
                    <article key={line.id}>
                      <img src={line.product.imageUrl} alt={line.product.alt} />
                      <div>
                        <span>{line.product.categoryLabel}</span>
                        <h2>{line.product.name}</h2>
                        <p>
                          {line.qty} × {formatPrice(line.product.price)}
                        </p>
                      </div>
                      <strong>{formatPrice(line.lineTotal)}</strong>
                    </article>
                  ))}
                </S.Items>

                {/* id="buyer-form": o botão do resumo (fora do <form>) envia
                    este formulário pelo atributo form="buyer-form". */}
                <S.BuyerForm id="buyer-form" onSubmit={submit} noValidate>
                  <fieldset>
                    <legend>Seus dados</legend>
                    <Field {...field} name="name" label="Nome completo" autoComplete="name" wide />
                    <Field {...field} name="cpf" label="CPF" inputMode="numeric" placeholder="000.000.000-00" />
                    <Field {...field} name="phone" label="Celular" type="tel" autoComplete="tel-national" placeholder="(11) 98765-4321" />
                  </fieldset>

                  <fieldset>
                    <legend>Endereço de entrega</legend>
                    <Field {...field} name="zip" label="CEP" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" />
                    <S.CepHint aria-live="polite">
                      {cepStatus === "loading" && "Buscando endereço…"}
                      {cepStatus === "notFound" && "CEP não encontrado. Preencha o endereço manualmente."}
                    </S.CepHint>
                    <Field {...field} name="street" label="Rua" autoComplete="address-line1" wide />
                    <Field {...field} name="number" label="Número" />
                    <Field {...field} name="complement" label="Complemento (opcional)" autoComplete="address-line2" />
                    <Field {...field} name="district" label="Bairro" />
                    <Field {...field} name="city" label="Cidade" autoComplete="address-level2" />
                    <S.Field>
                      <span>UF</span>
                      <select
                        name="state"
                        value={form.state}
                        onChange={(event) => setField("state", event.target.value)}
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
                    </S.Field>
                  </fieldset>

                  {/* LGPD art. 9º: informar a finalidade no momento da coleta. */}
                  <S.Privacy>
                    Usamos seu nome, CPF, celular e endereço somente para
                    processar o pagamento, emitir a nota fiscal e entregar o
                    pedido. Os dados de pagamento são tratados pelo gateway de
                    pagamento. Saiba mais na{" "}
                    <a href="/privacidade">Política de privacidade</a>.
                  </S.Privacy>
                </S.BuyerForm>
              </>
            )}
          </S.Content>
          <S.Summary>
            <span>Resumo</span>
            <h2>Total do pedido</h2>
            <div>
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            {discount > 0 && (
              <S.Discount>
                <span>Cupom SAVE10</span>
                <strong>− {formatPrice(discount)}</strong>
              </S.Discount>
            )}
            <S.Total>
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </S.Total>
            <p>
              Na próxima etapa você escolhe entre Pix e cartão. O estoque fica
              reservado para o seu pedido.
            </p>
            {error && <S.Error role="alert">{error}</S.Error>}
            <button
              type="submit"
              form="buyer-form"
              disabled={loading || lines.length === 0}
            >
              {loading ? "Criando pedido…" : "Ir para o pagamento"}
            </button>
            <Link to="/colecao">← Continuar comprando</Link>
          </S.Summary>
        </S.Layout>
      </S.Page>
    </S.StyleScope>
  );
}
