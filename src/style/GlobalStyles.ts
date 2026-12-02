import { createGlobalStyle } from "styled-components";

export const GlobalStyles = createGlobalStyle`
  :root {
    --color-bg: ${({ theme }) => theme.colors.background};
    --color-ink: ${({ theme }) => theme.colors.ink};
    --color-ink-soft: ${({ theme }) => theme.colors.inkSoft};
    --color-ink-clear: ${({ theme }) => theme.colors.inkClearSoft};
    --color-clearAccent: ${({ theme }) => theme.colors.clearAccent};
    --color-accent: ${({ theme }) => theme.colors.accent};
    --color-darkAccent: ${({ theme }) => theme.colors.darkAccent};
    --color-muted: ${({ theme }) => theme.colors.muted};
    --color-muted-dark: ${({ theme }) => theme.colors.mutedDark};
    --color-muted-black: ${({ theme }) => theme.colors.mutedBlack};
    --color-border: ${({ theme }) => theme.colors.border};
    --color-ink-transparent: ${({ theme }) => theme.colors.inkTransparent};
    --font-sans: ${({ theme }) => theme.fonts.sans};
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  /* Altura real do header (min-height 96px + 1px de borda; 84px + 1px quando ele
     fica fixo, abaixo de 1099px). Usada pelas âncoras e pelas seções de tela cheia. */
  :root {
    --header-height: 97px;
  }
  @media (max-width: 1099px) {
    :root {
      --header-height: 85px;
    }
  }

  html {
    scroll-behavior: smooth;
    /* Ao seguir um link #ancora, a seção para logo abaixo do header, e não atrás dele */
    scroll-padding-top: var(--header-height);
  }

  html, body, #root {
    width: 100%;
    max-width: 100%;
  }

  html, body {
    overflow-x: clip;
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.ink};
    font-family: ${({ theme }) => theme.fonts.sans};
    -webkit-font-smoothing: antialiased;
  }

  button, input, textarea {
    font: inherit;
  }

  img, video {
    max-width: 100%;
  }

  a {
    color: ${({ theme }) => theme.colors.ink};
    text-decoration: none;
  }

  a:hover {
    color: #5c8c00;
  }

  ::selection {
    background: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.ink};
  }

  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    *, *::before, *::after {
      transition: none !important;
      animation: none !important;
    }
  }
`;
