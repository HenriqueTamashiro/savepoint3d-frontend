import { Link, useParams } from "react-router-dom";
import { formatPrice } from "../../components/ProductCard/handler";
import { CardData } from "../../services/card-tokenizer";
import * as C from "../../style/pages/Checkout.styles";
import * as S from "../../style/pages/Payment.styles";
import { formatCep } from "../../utils/br-format";
import { describeCard, isCardExpired } from "../../utils/card-format";
import { usePayment } from "./handler";
import { MAX_INSTALLMENTS, METHOD_LABELS, NEW_CARD } from "./interface";

const CARD_FIELDS: {
  name: keyof CardData;
  label: string;
  autoComplete: string;
  inputMode?: "numeric";
  placeholder?: string;
}[] = [
  {
    name: "number",
    label: "Número do cartão",
    autoComplete: "cc-number",
    inputMode: "numeric",
    placeholder: "0000 0000 0000 0000",
  },
  {
    name: "holderName",
    label: "Nome impresso no cartão",
    autoComplete: "cc-name",
  },
  {
    name: "expiry",
    label: "Validade",
    autoComplete: "cc-exp",
    inputMode: "numeric",
    placeholder: "MM/AA",
  },
  {
    name: "cvv",
    label: "CVV",
    autoComplete: "cc-csc",
    inputMode: "numeric",
    placeholder: "123",
  },
];

export default function Payment() {
  // "/pedido/:orderId/pagamento" → o ":orderId" da URL chega aqui.
  const { orderId = "" } = useParams<{ orderId: string }>();
  return <PaymentForm key={orderId} orderId={orderId} />;
}

function PaymentForm({ orderId }: { orderId: string }) {
  const {
    order,
    loading,
    paid,
    method,
    pendingPix,
    remaining,
    card,
    cardErrors,
    installments,
    submitting,
    error,
    copied,
    chooseMethod,
    generatePix,
    uncertain,
    checked,
    checkOrder,
    clearWarning,
    copyPix,
    simulatePaid,
    setCardField,
    setInstallments,
    payWithCard,
    savedCards,
    selectedCard,
    setSelectedCard,
    saveCard,
    setSaveCard,
  } = usePayment(orderId);

  const total = order?.total ?? 0;
  const cancelled = order?.status === "CANCELLED";

  return (
    <C.StyleScope>
      <S.StyleScope>
        <C.Page>
          <C.Header>
            <C.Brand to="/">
              SAVE POINT<span>3D</span>
            </C.Brand>
            <span>Pagamento seguro</span>
          </C.Header>
          <C.Layout>
            <C.Content>
              <C.Eyebrow>
                Pedido {order ? `#${order.id.slice(0, 8).toUpperCase()}` : ""}
              </C.Eyebrow>
              <h1>{paid ? "Checkpoint salvo." : "Escolha como pagar."}</h1>

              {loading && <p>Carregando pedido…</p>}

              {!loading && !order && (
                <C.Empty>
                  <h2>Pedido não encontrado.</h2>
                  <Link to="/minha-conta">Ver meus pedidos</Link>
                </C.Empty>
              )}

              {order && cancelled && (
                <C.Empty>
                  <h2>Este pedido foi cancelado.</h2>
                  <Link to="/colecao">Voltar à coleção</Link>
                </C.Empty>
              )}

              {order && paid && !cancelled && (
                <S.Done role="status">
                  <strong>Pagamento confirmado</strong>
                  <h2>Seu pedido entrou na fila de produção.</h2>
                  <p>Você acompanha cada etapa em Minha conta.</p>
                  <Link to="/minha-conta" state={{ tab: "orders" }}>
                    Ver meus pedidos
                  </Link>
                </S.Done>
              )}

              {order && !paid && !cancelled && (
                <>
                  <S.Tabs aria-label="Forma de pagamento">
                    {(["PIX", "CARD"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        role="tab"
                        disabled={submitting || uncertain}
                        aria-selected={method === option}
                        onClick={() => chooseMethod(option)}
                      >
                        {METHOD_LABELS[option]}
                      </button>
                    ))}
                  </S.Tabs>

                  {method === "PIX" && (
                    <S.Panel>
                      {uncertain ? (
                        <>
                          <C.Error role="alert">
                            Não foi possível confirmar se o Pix foi gerado. Para
                            evitar cobrança em duplicidade, não gere outro Pix
                            nem pague com cartão por enquanto.
                          </C.Error>
                          <p>
                            Confira o extrato do banco e consulte o pedido. Se a
                            dúvida continuar,{" "}
                            <Link to="/contato">fale com a loja</Link> e informe
                            o número do pedido.
                          </p>
                          <S.Primary
                            type="button"
                            disabled={submitting}
                            onClick={checkOrder}
                          >
                            {submitting ? "Consultando…" : "Consultar pedido"}
                          </S.Primary>
                          {checked && (
                            <>
                              <p role="status">
                                O pedido ainda está pendente. Só retome o
                                pagamento se a loja confirmar que não há
                                cobrança.
                              </p>
                              <S.Secondary type="button" onClick={clearWarning}>
                                A loja confirmou que não há cobrança
                              </S.Secondary>
                            </>
                          )}
                        </>
                      ) : !pendingPix ? (
                        <>
                          <p>
                            Gere o código e pague pelo app do seu banco. A
                            confirmação chega em segundos e esta página atualiza
                            sozinha.
                          </p>
                          <S.Primary
                            type="button"
                            disabled={submitting}
                            onClick={generatePix}
                          >
                            {submitting
                              ? "Gerando…"
                              : `Gerar Pix de ${formatPrice(total)}`}
                          </S.Primary>
                        </>
                      ) : (
                        <S.Pix>
                          <S.Qr>
                            {pendingPix.pixQrCodeBase64 ? (
                              <img
                                src={`data:image/png;base64,${pendingPix.pixQrCodeBase64}`}
                                alt="QR Code do Pix"
                              />
                            ) : (
                              <span>QR Code de teste</span>
                            )}
                          </S.Qr>
                          <S.PixInfo>
                            <label htmlFor="pix-code">Pix copia e cola</label>
                            <textarea
                              id="pix-code"
                              readOnly
                              value={pendingPix.pixCopyPaste ?? ""}
                            />
                            <S.Primary type="button" onClick={copyPix}>
                              {copied ? "Copiado!" : "Copiar código"}
                            </S.Primary>
                            <S.Waiting aria-live="polite">
                              Aguardando pagamento · expira em {remaining}
                            </S.Waiting>
                            {pendingPix.provider === "fake" && (
                              <S.Secondary type="button" onClick={simulatePaid}>
                                Simular Pix pago (teste)
                              </S.Secondary>
                            )}
                          </S.PixInfo>
                        </S.Pix>
                      )}
                    </S.Panel>
                  )}

                  {method === "CARD" && (
                    <S.Panel>
                      {savedCards.length > 0 && (
                        <S.SavedCards
                          role="radiogroup"
                          aria-label="Cartões salvos"
                        >
                          {savedCards.map((saved) => {
                            const expired = isCardExpired(saved);
                            return (
                              <label
                                key={saved.id}
                                data-disabled={expired || undefined}
                              >
                                <input
                                  type="radio"
                                  name="saved-card"
                                  value={saved.id}
                                  checked={selectedCard === saved.id}
                                  disabled={expired}
                                  onChange={() => setSelectedCard(saved.id)}
                                />
                                {describeCard(saved)}
                                {expired && <small>Vencido</small>}
                              </label>
                            );
                          })}
                          <label>
                            <input
                              type="radio"
                              name="saved-card"
                              value={NEW_CARD}
                              checked={selectedCard === NEW_CARD}
                              onChange={() => setSelectedCard(NEW_CARD)}
                            />
                            Usar outro cartão
                          </label>
                        </S.SavedCards>
                      )}
                      <S.CardForm onSubmit={payWithCard} noValidate>
                        {selectedCard === NEW_CARD &&
                          CARD_FIELDS.map((field) => (
                            <C.Field key={field.name}>
                              <span>{field.label}</span>
                              <input
                                name={field.name}
                                value={card[field.name]}
                                onChange={(event) =>
                                  setCardField(field.name, event.target.value)
                                }
                                autoComplete={field.autoComplete}
                                inputMode={field.inputMode}
                                placeholder={field.placeholder}
                                aria-invalid={
                                  cardErrors[field.name] ? true : undefined
                                }
                              />
                              {cardErrors[field.name] && (
                                <small>{cardErrors[field.name]}</small>
                              )}
                            </C.Field>
                          ))}
                        <C.Field>
                          <span>Parcelas</span>
                          <select
                            value={installments}
                            onChange={(event) =>
                              setInstallments(Number(event.target.value))
                            }
                          >
                            {Array.from(
                              { length: MAX_INSTALLMENTS },
                              (_, index) => index + 1,
                            ).map((count) => (
                              <option key={count} value={count}>
                                {count}x de {formatPrice(total / count)} sem
                                juros
                              </option>
                            ))}
                          </select>
                        </C.Field>
                        {selectedCard === NEW_CARD && (
                          <S.SaveCard>
                            <input
                              type="checkbox"
                              checked={saveCard}
                              onChange={(event) =>
                                setSaveCard(event.target.checked)
                              }
                            />
                            <span>
                              Salvar este cartão para as próximas compras.
                              Guardamos só a bandeira, os 4 últimos dígitos e a
                              validade; o cartão fica com o gateway de
                              pagamento. Você pode remover quando quiser em
                              Minha conta → Meus dados.
                            </span>
                          </S.SaveCard>
                        )}
                        <S.Primary type="submit" disabled={submitting}>
                          {submitting
                            ? "Processando…"
                            : `Pagar ${formatPrice(total)}`}
                        </S.Primary>
                        <S.Note>
                          🔒 Os dados do cartão são convertidos em um código
                          (token) pelo gateway de pagamento. O número completo e
                          o CVV nunca ficam armazenados na Save Point3D.
                        </S.Note>
                      </S.CardForm>
                    </S.Panel>
                  )}

                  {error && <C.Error role="alert">{error}</C.Error>}
                </>
              )}
            </C.Content>

            <C.Summary>
              <span>Resumo</span>
              <h2>Seu pedido</h2>
              {order?.items.map((item) => (
                <div key={item.id}>
                  <span>
                    {item.quantity} × {item.name}
                  </span>
                  <strong>{formatPrice(item.lineTotal)}</strong>
                </div>
              ))}
              {order && order.discount > 0 && (
                <C.Discount>
                  <span>Desconto</span>
                  <strong>− {formatPrice(order.discount)}</strong>
                </C.Discount>
              )}
              {order?.shippingStreet && (
                <S.Address>
                  <b>Entrega</b>
                  {order.shippingStreet}, {order.shippingNumber}
                  {order.shippingComplement
                    ? ` — ${order.shippingComplement}`
                    : ""}
                  <br />
                  {order.shippingDistrict} · {order.shippingCity}/
                  {order.shippingState}
                  <br />
                  CEP {formatCep(order.shippingZip ?? "")}
                </S.Address>
              )}
              <C.Total>
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </C.Total>
              <Link to="/minha-conta" state={{ tab: "orders" }}>
                {uncertain ? "Ver meus pedidos" : "Pagar depois · Meus pedidos"}
              </Link>
            </C.Summary>
          </C.Layout>
        </C.Page>
      </S.StyleScope>
    </C.StyleScope>
  );
}
