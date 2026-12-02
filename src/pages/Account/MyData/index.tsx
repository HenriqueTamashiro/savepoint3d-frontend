import BuyerFields from "../../../components/BuyerFields";
import * as S from "../../../style/pages/Account.styles";
import * as C from "../../../style/pages/Checkout.styles";
import { Order } from "../../../types/order";
import {
  formatCep,
  formatCpf,
  formatPhone,
  maskCpf,
} from "../../../utils/br-format";
import { describeCard, isCardExpired } from "../../../utils/card-format";
import { downloadMyData, useMyData } from "./handler";

const PRIVACY_CONTACT = "contato@savepoint3d.com.br";

interface MyDataProps {
  orders: Order[];
}

// Aba "Meus dados": acesso (LGPD art. 18, II e art. 19, I), correção
// (art. 18, III) e revogação do consentimento dos cartões (art. 8º, § 5º).
export default function MyData({ orders }: MyDataProps) {
  const {
    profile,
    loading,
    error,
    showCpf,
    toggleCpf,
    buyer,
    editing,
    saving,
    saveError,
    notice,
    startEdit,
    cancelEdit,
    saveProfile,
    cards,
    cardsError,
    confirmingCard,
    setConfirmingCard,
    removingCard,
    removeCard,
  } = useMyData();

  if (loading)
    return <S.OrdersFeedback>Carregando seus dados…</S.OrdersFeedback>;
  if (error) return <S.OrdersError>{error}</S.OrdersError>;

  return (
    <S.MyData>
      <header>
        <span>Meus dados</span>
        <h2>Dados usados nas suas compras.</h2>
        <p>Confira, corrija e gerencie o que fica guardado na sua conta.</p>
      </header>

      {notice && <S.OrderSuccess role="status">{notice}</S.OrderSuccess>}

      {editing ? (
        // C.StyleScope e C.BuyerForm trazem o mesmo visual do checkout.
        <C.StyleScope>
          <S.DataEdit>
            <C.BuyerForm onSubmit={saveProfile} noValidate>
              <BuyerFields
                form={buyer.form}
                errors={buyer.errors}
                cepStatus={buyer.cepStatus}
                onField={buyer.setField}
              />
              <p>
                A alteração vale para as próximas compras. Pedidos já feitos
                mantêm os dados usados neles (são o registro da entrega e da
                nota fiscal).
              </p>
              {saveError && (
                <S.OrdersError role="alert">{saveError}</S.OrdersError>
              )}
              <S.DataActions>
                <button type="submit" disabled={saving}>
                  {saving ? "Salvando…" : "Salvar dados"}
                </button>
                <button type="button" onClick={cancelEdit} disabled={saving}>
                  Cancelar
                </button>
              </S.DataActions>
            </C.BuyerForm>
          </S.DataEdit>
        </C.StyleScope>
      ) : profile ? (
        <S.DataGrid>
          <section>
            <h3>Comprador</h3>
            <dl>
              <dt>Nome</dt>
              <dd>{profile.customer.name}</dd>
              <dt>CPF</dt>
              <dd>
                {showCpf
                  ? formatCpf(profile.customer.cpf)
                  : maskCpf(profile.customer.cpf)}
                <button
                  type="button"
                  aria-pressed={showCpf}
                  onClick={toggleCpf}
                >
                  {showCpf ? "Ocultar" : "Mostrar"}
                </button>
              </dd>
              <dt>Celular</dt>
              <dd>{formatPhone(profile.customer.phone)}</dd>
            </dl>
          </section>

          <section>
            <h3>Endereço de entrega</h3>
            <address>
              {profile.shipping.street}, {profile.shipping.number}
              {profile.shipping.complement
                ? ` — ${profile.shipping.complement}`
                : ""}
              <br />
              {profile.shipping.district}
              <br />
              {profile.shipping.city}/{profile.shipping.state}
              <br />
              CEP {formatCep(profile.shipping.zip)}
            </address>
          </section>

          <S.DataActions>
            <button type="button" onClick={startEdit}>
              Editar dados
            </button>
          </S.DataActions>
        </S.DataGrid>
      ) : (
        <S.DataEmpty>
          <p>
            Nenhum dado cadastrado ainda. Eles são pedidos no checkout, ou você
            pode cadastrá-los agora para a primeira compra vir preenchida.
          </p>
          <S.DataActions>
            <button type="button" onClick={startEdit}>
              Cadastrar dados
            </button>
          </S.DataActions>
        </S.DataEmpty>
      )}

      <S.DataCards aria-labelledby="saved-cards-title">
        <h3 id="saved-cards-title">Meios de pagamento</h3>
        {cards.length === 0 ? (
          <p>
            Nenhum cartão salvo. Ao pagar com cartão, marque “Salvar este
            cartão” para usá-lo nas próximas compras.
          </p>
        ) : (
          <ul>
            {cards.map((card) => (
              <li key={card.id}>
                <span>
                  {describeCard(card)}
                  {isCardExpired(card) && <small>Vencido</small>}
                </span>
                {confirmingCard === card.id ? (
                  <S.DataActions>
                    <button
                      type="button"
                      onClick={() => void removeCard(card.id)}
                      disabled={removingCard === card.id}
                    >
                      {removingCard === card.id ? "Removendo…" : "Sim, remover"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingCard(null)}
                    >
                      Cancelar
                    </button>
                  </S.DataActions>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingCard(card.id)}
                  >
                    Remover
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {cardsError && <S.OrdersError role="alert">{cardsError}</S.OrdersError>}
        <p>
          🔒 Guardamos só a bandeira, os 4 últimos dígitos e a validade. O
          cartão fica no cofre do gateway de pagamento; o número completo e o
          CVV nunca passam pela Save Point3D. Ao remover, ele é apagado também
          no gateway.
        </p>
      </S.DataCards>

      <S.DataInfo>
        <h3>Como usamos estes dados</h3>
        <ul>
          <li>
            <b>Para quê:</b> processar o pagamento, emitir a nota fiscal e
            entregar seus pedidos. Na próxima compra eles aparecem preenchidos
            no checkout.
          </li>
          <li>
            <b>Onde ficam:</b> na sua conta e em cada pedido. O CPF aparece
            mascarado nas telas.
          </li>
          <li>
            <b>Cartões:</b> só são salvos quando você marca essa opção ao pagar,
            e você pode removê-los aqui a qualquer momento.
          </li>
          <li>
            <b>Por quanto tempo:</b> enquanto forem necessários para os seus
            pedidos e pelo prazo exigido pela legislação fiscal.
          </li>
          <li>
            <b>Outros pedidos</b> (correção de pedidos já feitos, eliminação ou
            informação sobre compartilhamento): escreva para{" "}
            <a href={`mailto:${PRIVACY_CONTACT}`}>{PRIVACY_CONTACT}</a>. Veja
            também a <a href="/privacidade">Política de privacidade</a>.
          </li>
        </ul>
        <button
          type="button"
          onClick={() => downloadMyData(profile, cards, orders)}
        >
          Baixar cópia dos meus dados (JSON)
        </button>
      </S.DataInfo>
    </S.MyData>
  );
}
