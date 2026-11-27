# Loja E-commerce / HTML

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Loja online estática em HTML + JS vanilla + Tailwind CSS v4. Catálogo, produto, carrinho, checkout, conta, favoritos, i18n pt-BR/en/es, PWA e dark mode. Sem build de framework.

## Destaques

- HTML + JS vanilla — zero framework
- Catálogo, produto, carrinho e checkout
- Cupom, frete grátis acima de R$299
- Conta: pedidos, endereços, favoritos
- i18n pt-BR/en/es, PWA, dark mode
- Tailwind CSS v4 (CLI)

## Telas em destaque

- Home: Destaques, categorias, mais vendidos
- Catálogo: Filtros, ordenação, grid/lista
- Produto: Galeria, variações, avaliações
- Carrinho & Checkout: Cupom, frete

## Stack

- HTML5
- JavaScript
- Tailwind CSS v4

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `admin@loja.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.
Gera as páginas e assets otimizados em `dist/`. Os arquivos HTML também funcionam servidos direto por qualquer servidor estático.

## Estrutura do projeto

```
17 HTML pages at the root
assets/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/ecommerce-react
- Vue 3: https://github.com/danilo62x/ecommerce-vue3
- Angular 19: https://github.com/danilo62x/ecommerce-angular
- Laravel 11: https://github.com/danilo62x/ecommerce-laravel

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
