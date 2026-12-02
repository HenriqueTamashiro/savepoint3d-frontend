import { Link } from "react-router-dom";
import BuyerFields from "../../components/BuyerFields";
import { formatPrice } from "../../components/ProductCard/handler";
import * as S from "../../style/pages/Checkout.styles";
import { maskCpf } from "../../utils/br-format";
import { useCheckout } from "./handler";
import { CheckoutProps } from "./interface";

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
    usingSaved,
    setField,
    editSaved,
    clearSaved,
    submit,
  } = useCheckout(props);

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
                  {usingSaved ? (
                    <S.SavedBuyer>
                      <span>Seus dados salvos</span>
                      <div>
                        <b>Comprador</b>
                        <p>
                          {form.name}
                          <br />
                          CPF {maskCpf(form.cpf)} · {form.phone}
                        </p>
                      </div>
                      <div>
                        <b>Entrega</b>
                        <p>
                          {form.street}, {form.number}
                          {form.complement ? ` — ${form.complement}` : ""}
                          <br />
                          {form.district} · {form.city}/{form.state} · CEP{" "}
                          {form.zip}
                        </p>
                      </div>
                      <footer>
                        <button type="button" onClick={editSaved}>
                          Alterar dados
                        </button>
                        <button type="button" onClick={clearSaved}>
                          Usar outros dados
                        </button>
                      </footer>
                    </S.SavedBuyer>
                  ) : (
                    <BuyerFields
                      form={form}
                      errors={errors}
                      cepStatus={cepStatus}
                      onField={setField}
                    />
                  )}

                  {/* LGPD art. 9º: informar a finalidade no momento da coleta. */}
                  <S.Privacy>
                    Usamos seu nome, CPF, celular e endereço somente para
                    processar o pagamento, emitir a nota fiscal e entregar o
                    pedido. Eles ficam guardados junto ao pedido e na sua conta
                    (Minha conta → Meus dados), onde você pode consultá-los e
                    corrigi-los; na próxima compra aparecem preenchidos. Os
                    dados de pagamento são tratados pelo gateway de pagamento.
                    Saiba mais na{" "}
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
