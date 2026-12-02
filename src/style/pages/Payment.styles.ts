import styled from "styled-components";

// Estilos só da página de pagamento. A "moldura" (cabeçalho, coluna escura de
// resumo) vem de Checkout.styles para as duas etapas parecerem uma só.
export const StyleScope = styled.div`
  display: contents;

.payment__tabs { margin-top: 40px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border: 1px solid #111; }
.payment__tabs button { min-height: 58px; border: 0; background: transparent; color: #111; font: inherit; font-size: 11px; font-weight: 900; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; }
.payment__tabs button + button { border-left: 1px solid #111; }
.payment__tabs button[aria-selected="true"] { background: #111; color: #b6ff1a; }
.payment__tabs button:focus-visible { outline: 2px solid #83c900; outline-offset: -4px; }

.payment__panel { padding: 32px 0; display: grid; gap: 20px; max-width: 640px; }
.payment__panel > p { margin: 0; color: #55554f; font-size: 13px; line-height: 1.6; }
.payment__primary { justify-self: start; padding: 17px 26px; border: 0; background: #111; color: #b6ff1a; font-size: 10px; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
.payment__primary:disabled { opacity: .45; cursor: not-allowed; }
.payment__secondary { justify-self: start; padding: 12px 16px; border: 1px dashed #111; background: transparent; color: #111; font-size: 10px; font-weight: 800; text-transform: uppercase; cursor: pointer; }

.payment__pix { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 24px; align-items: start; }
.payment__qr { width: 200px; aspect-ratio: 1; display: grid; place-items: center; border: 1px solid #c9c9c3; background: #fff; color: #85857f; font-size: 10px; font-weight: 800; letter-spacing: .1em; text-align: center; text-transform: uppercase; }
.payment__qr img { width: 100%; height: 100%; image-rendering: pixelated; }
.payment__pixInfo { display: grid; gap: 12px; }
.payment__pixInfo textarea { width: 100%; min-height: 88px; padding: 12px; border: 1px solid #c9c9c3; background: #fff; font: 12px/1.4 ui-monospace, monospace; resize: none; }
.payment__waiting { display: flex; align-items: center; gap: 10px; color: #111; font-size: 12px; font-weight: 700; }
.payment__waiting::before { content: ""; width: 10px; height: 10px; border-radius: 50%; background: #83c900; animation: payment-pulse 1.2s ease-in-out infinite; }
@keyframes payment-pulse { 50% { opacity: .25; } }
@media (prefers-reduced-motion: reduce) { .payment__waiting::before { animation: none; } }

.payment__card { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px 18px; }
.payment__card .checkout__field:nth-child(-n + 2) { grid-column: 1 / -1; }
.payment__card .checkout__field:nth-child(5) { grid-column: span 2; }
.payment__card .payment__primary { grid-column: 1 / -1; }
.payment__savedCards { margin: 0 0 22px; display: grid; gap: 8px; }
.payment__savedCards label { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid #c9c9c3; background: #fff; font-size: 13px; font-weight: 700; cursor: pointer; }
.payment__savedCards label:has(input:checked) { border-color: #111; box-shadow: inset 3px 0 0 #83c900; }
.payment__savedCards label[data-disabled] { color: #999; cursor: not-allowed; }
.payment__savedCards small { margin-left: auto; color: #c0392b; font-size: 10px; text-transform: uppercase; }
.payment__savedCards input, .payment__saveCard input { accent-color: #111; }
.payment__saveCard { grid-column: 1 / -1; display: flex; gap: 10px; align-items: flex-start; color: #55554f; font-size: 11px; line-height: 1.5; cursor: pointer; }
.payment__saveCard input { margin-top: 2px; }
.payment__note { grid-column: 1 / -1; margin: 0; color: #75756f; font-size: 11px; line-height: 1.5; }

.payment__done { margin-top: 40px; padding: 40px; background: #111; color: #fff; display: grid; gap: 14px; justify-items: start; }
.payment__done strong { color: #b6ff1a; font-size: 10px; letter-spacing: .14em; text-transform: uppercase; }
.payment__done h2 { margin: 0; font-size: clamp(28px, 4vw, 44px); line-height: .95; text-transform: uppercase; }
.payment__done p { margin: 0; color: #aaa; font-size: 13px; }
.payment__done a { margin-top: 10px; padding: 14px 18px; background: #b6ff1a; color: #111; font-size: 10px; font-weight: 900; text-transform: uppercase; }

/* Erro na coluna clara (o estilo de Checkout.styles só vale no resumo escuro) */
.checkout__content .checkout__error { max-width: 640px; margin: 0; padding: 12px 14px; border-left: 3px solid #c0392b; background: #fbe9e7; color: #8e2418; font-size: 12px; }

.payment__address { margin: 0; padding: 14px 0; border-bottom: 1px solid #33332f; color: #ccc; font-size: 11px; font-style: normal; line-height: 1.6; }
.payment__address b { display: block; margin-bottom: 4px; color: #85857f; font-size: 9px; letter-spacing: .12em; text-transform: uppercase; }

@media (max-width: 700px) {
  .payment__pix { grid-template-columns: 1fr; }
  .payment__qr { width: 180px; }
  .payment__card { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .payment__card .checkout__field:nth-child(5) { grid-column: 1 / -1; }
}
`;

export const Tabs = styled.div.attrs({ className: "payment__tabs", role: "tablist" })``;
export const Panel = styled.section.attrs({ className: "payment__panel", role: "tabpanel" })``;
export const Primary = styled.button.attrs({ className: "payment__primary" })``;
export const Secondary = styled.button.attrs({ className: "payment__secondary" })``;
export const Pix = styled.div.attrs({ className: "payment__pix" })``;
export const Qr = styled.div.attrs({ className: "payment__qr" })``;
export const PixInfo = styled.div.attrs({ className: "payment__pixInfo" })``;
export const Waiting = styled.p.attrs({ className: "payment__waiting" })``;
export const CardForm = styled.form.attrs({ className: "payment__card" })``;
export const Note = styled.p.attrs({ className: "payment__note" })``;
export const SavedCards = styled.div.attrs({ className: "payment__savedCards" })``;
export const SaveCard = styled.label.attrs({ className: "payment__saveCard" })``;
export const Done = styled.div.attrs({ className: "payment__done" })``;
export const Address = styled.address.attrs({ className: "payment__address" })``;
