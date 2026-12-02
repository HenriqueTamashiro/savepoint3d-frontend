import styled from "styled-components";
import { Link } from "react-router-dom";

export const StyleScope = styled.div`
  display: contents;

.checkout__page { min-height: 100vh; background: #f2f2f0; color: #111; }
.checkout__header { height: 86px; padding: 0 48px; border-bottom: 1px solid #d2d2cd; display: flex; align-items: center; justify-content: space-between; }
.checkout__header > span { color: #777771; font-size: 9px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
.checkout__brand { color: #111; font-size: 19px; font-weight: 900; letter-spacing: -.05em; }
.checkout__brand span { color: #83c900; }
.checkout__layout { min-height: calc(100vh - 86px); display: grid; grid-template-columns: minmax(0, 1fr) 410px; }
.checkout__content { padding: 60px clamp(30px, 7vw, 100px); }
.checkout__eyebrow, .checkout__summary > span { color: #75756f; font-size: 9px; font-weight: 800; letter-spacing: .13em; text-transform: uppercase; }
.checkout__content > h1 { max-width: 820px; margin: 14px 0 48px; font-size: clamp(48px, 7vw, 92px); line-height: .86; letter-spacing: -.055em; text-transform: uppercase; }
.checkout__items { border-top: 1px solid #d2d2cd; }
.checkout__items article { display: grid; grid-template-columns: 92px 1fr auto; gap: 20px; align-items: center; padding: 20px 0; border-bottom: 1px solid #d2d2cd; }
.checkout__items img { width: 92px; height: 108px; background: #171715; object-fit: contain; }
.checkout__items article div > span { color: #777; font-size: 9px; text-transform: uppercase; }
.checkout__items h2 { margin: 5px 0; font-size: 18px; text-transform: uppercase; }
.checkout__items p { margin: 0; color: #777; font-size: 11px; }
.checkout__items strong { font-size: 14px; }
.checkout__summary { padding: 58px 38px; background: #111; color: #fff; }
.checkout__summary > h2 { margin: 10px 0 38px; font-size: 34px; line-height: .95; text-transform: uppercase; }
.checkout__summary > div { display: flex; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid #33332f; font-size: 12px; }
.checkout__summary .checkout__discount { color: #b6ff1a; }
.checkout__summary .checkout__total { margin-top: 13px; border: 0; font-size: 18px; }
.checkout__summary .checkout__total strong { font-size: 26px; }
.checkout__summary > p { color: #85857f; font-size: 10px; line-height: 1.5; }
.checkout__summary .checkout__error { padding: 11px; background: #421b17; color: #ffb3a9; }
.checkout__summary button { width: 100%; margin-top: 22px; padding: 17px; border: 0; background: #b6ff1a; color: #111; font-size: 10px; font-weight: 900; text-transform: uppercase; cursor: pointer; }
.checkout__summary button:disabled { opacity: .4; cursor: not-allowed; }
.checkout__summary > a { display: block; margin-top: 18px; color: #aaa; font-size: 10px; text-align: center; text-transform: uppercase; }
.checkout__empty { padding: 40px 0; border-top: 1px solid #ccc; }
.checkout__empty h2 { font-size: 26px; text-transform: uppercase; }
.checkout__empty a { display: inline-block; padding: 13px 16px; background: #111; color: #fff; font-size: 10px; text-transform: uppercase; }
@media (max-width: 850px) { .checkout__layout { grid-template-columns: 1fr; } .checkout__summary { min-height: 480px; } }
@media (max-width: 560px) { .checkout__header { padding: 0 22px; } .checkout__content { padding: 44px 22px; } .checkout__items article { grid-template-columns: 72px 1fr; } .checkout__items img { width: 72px; height: 90px; } .checkout__items article > strong { grid-column: 2; } .checkout__summary { padding: 42px 24px; } }


/* Formulário do comprador */
.checkout__form { margin-top: 48px; display: grid; gap: 36px; }
.checkout__form fieldset { margin: 0; padding: 0; border: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 18px; }
.checkout__form legend { grid-column: 1 / -1; margin-bottom: 16px; padding: 0; font-size: 18px; font-weight: 900; letter-spacing: -.02em; text-transform: uppercase; }
.checkout__field { display: grid; gap: 6px; align-content: start; }
.checkout__field[data-wide] { grid-column: span 2; }
.checkout__field > span { color: #75756f; font-size: 9px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
.checkout__field input, .checkout__field select { width: 100%; min-height: 46px; padding: 0 14px; border: 1px solid #c9c9c3; background: #fff; color: #111; font: inherit; font-size: 14px; }
.checkout__field input:focus-visible, .checkout__field select:focus-visible { outline: 2px solid #83c900; outline-offset: 1px; border-color: #111; }
.checkout__field [aria-invalid="true"] { border-color: #c0392b; }
.checkout__field small { color: #c0392b; font-size: 11px; }
.checkout__saved { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 24px; padding: 24px; border: 1px solid #c9c9c3; background: #fff; }
.checkout__saved > span { grid-column: 1 / -1; color: #75756f; font-size: 9px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
.checkout__saved b { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 900; text-transform: uppercase; }
.checkout__saved p { margin: 0; color: #3a3a36; font-size: 13px; line-height: 1.6; }
.checkout__saved footer { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 10px; }
.checkout__saved footer button { padding: 11px 14px; border: 1px solid #111; background: transparent; color: #111; font-size: 9px; font-weight: 900; letter-spacing: .08em; text-transform: uppercase; cursor: pointer; }
.checkout__saved footer button:first-child { background: #111; color: #b6ff1a; }
@media (max-width: 560px) { .checkout__saved { grid-template-columns: 1fr; padding: 18px; } }
.checkout__privacy { margin: 0; max-width: 720px; color: #6b6b65; font-size: 11px; line-height: 1.6; }
.checkout__privacy a { color: #111; text-decoration: underline; }
.checkout__cepHint { grid-column: span 2; align-self: end; min-height: 46px; display: flex; align-items: center; color: #75756f; font-size: 11px; }
@media (max-width: 560px) { .checkout__form fieldset { grid-template-columns: 1fr; } .checkout__field[data-wide], .checkout__cepHint { grid-column: auto; } .checkout__cepHint { min-height: 0; } .checkout__cepHint:empty { display: none; } }

`;

export const Brand = styled(Link).attrs({ className: "checkout__brand" })``;
export const Content = styled.section.attrs({ className: "checkout__content" })``;
export const Discount = styled.div.attrs({ className: "checkout__discount" })``;
export const Empty = styled.div.attrs({ className: "checkout__empty" })``;
export const Error = styled.p.attrs({ className: "checkout__error" })``;
export const Eyebrow = styled.span.attrs({ className: "checkout__eyebrow" })``;
export const Header = styled.header.attrs({ className: "checkout__header" })``;
export const Items = styled.div.attrs({ className: "checkout__items" })``;
export const Layout = styled.div.attrs({ className: "checkout__layout" })``;
export const Page = styled.main.attrs({ className: "checkout__page" })``;
export const Summary = styled.aside.attrs({ className: "checkout__summary" })``;
export const Total = styled.div.attrs({ className: "checkout__total" })``;
export const BuyerForm = styled.form.attrs({ className: "checkout__form" })``;
export const Field = styled.label.attrs({ className: "checkout__field" })``;
export const CepHint = styled.p.attrs({ className: "checkout__cepHint" })``;
export const Privacy = styled.p.attrs({ className: "checkout__privacy" })``;
export const SavedBuyer = styled.div.attrs({ className: "checkout__saved" })``;
