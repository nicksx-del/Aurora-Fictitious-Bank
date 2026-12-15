# Aurora-Fictitious-Bank
Aurora é um banco digital fictício feito em React + Vite como projeto de portfólio. A capivara Lume, mascote do app, acompanha o usuário em login, Pix com leitor de QR Code, cartões com congelamento, análise de gastos, cofrinhos com metas, extrato e modo escuro. Os dados vêm de um servidor simulado enquanto o back-end real não fica pronto.


## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # lógica da API fake
npm run build    # gera dist/ (deploy: Vercel, vercel.json já tem o rewrite do SPA)
```

Login de demonstração: qualquer CPF com 11 dígitos e senha com 4+ caracteres (ou o botão "Entrar com biometria").
Os dados ficam no `localStorage`; para zerar, limpe a chave `aurora.db.v1`.

## Estrutura

- `src/pages/*`: uma tela por arquivo. `src/styles.css`: tokens (cores, tipografia) e componentes.
- `src/store.jsx`: estado compartilhado. Toda escrita passa por `run(() => api.x())`, que recarrega os dados.
- `src/api.js`: cliente HTTP, **sem regra de negócio**.
- `src/mock/fakeServer.js`: servidor falso temporário (só usado sem `VITE_API_URL`).

## Back-end

Tudo que é regra, dado e segurança é do back-end. Contrato, endpoints e checklist: **[BACKEND.md](BACKEND.md)**.
Para ligar: `cp .env.example .env` e ajustar `VITE_API_URL`.
