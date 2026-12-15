<div align="center">

<img src="public/aurora-logo.png" alt="Aurora" height="56" />

<br /><br />

<img src="public/capi/rei.webp" alt="Lume, a capivara do Aurora" width="180" />

### Oi, eu sou a Lume 👋

Sou a capivara que cuida do seu dinheiro aqui no **Aurora**,<br />
um banco digital fictício feito em React + Vite.

<sub>Projeto de portfólio. Não tem dinheiro de verdade aqui, e o Aurora não é um banco regulado.</sub>

</div>

---

## Dá uma olhada

<table>
  <tr>
    <td align="center"><img src="docs/inicio.webp" width="220" /><br /><sub><b>Início</b></sub></td>
    <td align="center"><img src="docs/cartoes.webp" width="220" /><br /><sub><b>Cartões</b></sub></td>
    <td align="center"><img src="docs/gastos.webp" width="220" /><br /><sub><b>Gastos</b></sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/cofrinhos.webp" width="220" /><br /><sub><b>Cofrinhos</b></sub></td>
    <td align="center"><img src="docs/extrato.webp" width="220" /><br /><sub><b>Extrato</b></sub></td>
    <td align="center"><img src="docs/login.webp" width="220" /><br /><sub><b>Login</b></sub></td>
  </tr>
</table>

---

## O que tem por aqui

<img src="public/capi/dinheiro.webp" align="right" width="130" />

**Início.** Eu te dou oi de um jeito diferente conforme a hora do dia. A tela tem stories, o gráfico do saldo dos últimos 30 dias, as contas que estão chegando e atalhos que você arruma do seu jeito.

**Pix.** É só segurar o botão do meio e arrastar até a opção: pagar, ler um QR Code, cobrar ou colar uma chave.

<br clear="right" />

<img src="public/capi/compras.webp" align="left" width="130" />

**Cartões.** Os cartões ficam empilhados como numa carteira, e tem um cartão personalizado comigo estampada. Quando você congela um cartão, aparecem uns pingentes de gelo nos cantos. Dá para programar quando ele descongela, ver as compras que foram barradas e bloquear só uma parte (online, aproximação ou saque).

<br clear="left" />

<img src="public/capi/analista.webp" align="right" width="130" />

**Gastos.** O gráfico de rosca gira, os números rolam como num odômetro e você troca de mês arrastando a tela para o lado. Também dá para definir um limite por categoria e ver o que é gasto fixo e o que é variável. E eu sempre comento como foi o seu mês.

<br clear="right" />

<img src="public/capi/pv-euforico.webp" align="left" width="130" />

**Cofrinhos.** É um porquinho de vidro que fica mais feliz conforme você chega perto da meta. Você arrasta a moeda até ele para guardar, e dá até para chacoalhar o celular.

<br clear="left" />

**E mais:** modo escuro e modo claro, extrato com exportação em CSV, e uma página 404 para quando alguém se perde. 👇

<p align="center"><img src="public/capi/404.webp" width="320" alt="404 com a Lume" /></p>

---

## Rodando na sua máquina

<img src="public/capi/ideia.webp" align="right" width="110" />

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm test         # testa a API simulada e o leitor de QR do Pix
npm run build    # gera a pasta dist/
```

Para entrar, use **qualquer CPF com 11 números** e uma **senha de 4 caracteres ou mais**. Os dados ficam salvos no próprio navegador. Se quiser começar do zero, é só limpar o `localStorage`.

<br clear="right" />

## Como o código é organizado

| Onde | O que tem |
|---|---|
| `src/pages/` | uma tela por arquivo |
| `src/components/` | as peças reutilizáveis (eu inclusive, em `Lume.jsx`) |
| `src/styles.css` | cores, tipografia e o tema escuro |
| `src/store.jsx` | o estado compartilhado do app |
| `src/api.js` | o cliente HTTP, sem nenhuma regra de negócio |
| `src/mock/` | o servidor de mentirinha que roda no navegador |

## Back-end

<img src="public/capi/smug.webp" align="right" width="110" />

Enquanto o servidor de verdade não fica pronto, os dados vêm de um back-end simulado. Tudo o que é regra, dado e segurança fica com o back-end: os endpoints e o checklist estão no **[BACKEND.md](BACKEND.md)**.

Para ligar a API real, rode `cp .env.example .env` e preencha o `VITE_API_URL`.

<br clear="right" />

---

<p align="center"><sub>Feito com React, Vite e muita capivara 🧡</sub></p>
