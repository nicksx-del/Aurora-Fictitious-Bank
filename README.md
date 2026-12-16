<div align="center">

<img src="public/aurora-logo.png" alt="Aurora" height="52" />

<p><b>O banco digital onde quem cuida do seu dinheiro é uma capivara.</b></p>

<p>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/CSS-puro-C8FF50?style=flat-square" />
  <img src="https://img.shields.io/badge/status-portf%C3%B3lio-8A6CFF?style=flat-square" />
</p>

<img src="docs/capa.webp" alt="Telas do Aurora" width="100%" />

<p>
  <a href="https://aurora-fictitious-bank.vercel.app"><img src="https://img.shields.io/badge/Abrir%20o%20app-%E2%86%92-C8FF50?style=for-the-badge&labelColor=0B0C10" alt="Abrir o app" /></a>
</p>
<sub>Melhor no celular. No computador, aperte F12 e ative o modo de celular.</sub>

<p>
  <a href="#-conheça-a-lume">A Lume</a> ·
  <a href="#-em-movimento">Em movimento</a> ·
  <a href="#-o-que-dá-pra-fazer">O que dá pra fazer</a> ·
  <a href="#-modo-claro">Modo claro</a> ·
  <a href="#-quando-algo-dá-errado">Erros</a> ·
  <a href="#-como-foi-feito">Como foi feito</a> ·
  <a href="#-rodando-aí">Rodando aí</a> ·
  <a href="#-back-end">Back-end</a>
</p>

<sub>Projeto de portfólio. Não tem dinheiro de verdade aqui, e o Aurora não é um banco regulado.</sub>

</div>

---

## 🦫 Conheça a Lume

<img src="public/capi/smug.webp" align="right" width="170" />

A maioria dos apps de banco é séria, cinza e meio sem graça. O Aurora foi feito para ser o contrário disso, sem deixar de parecer um banco.

A Lume é a mascote. Ela te recebe no login, comenta seus gastos, comemora quando você guarda dinheiro e fica emburrada quando você erra a senha. Ela tem 21 humores, e cada um aparece numa hora certa:

<br clear="right" />

<p align="center"><img src="docs/lume-humores.webp" alt="Os 21 humores da Lume" width="100%" /></p>

---

## 🎬 Em movimento

Print parado não mostra a parte mais legal: quase tudo no Aurora responde ao dedo.

<table align="center">
  <tr>
    <td><img src="docs/pix.gif" width="380" alt="Pix: segura, arrasta e solta" /></td>
    <td><img src="docs/cartao.gif" width="380" alt="Congelar cartão com gelo nos cantos" /></td>
  </tr>
  <tr>
    <td><img src="docs/cofre.gif" width="380" alt="Cofrinho: moeda até o porquinho" /></td>
    <td><img src="docs/gastos.gif" width="380" alt="Gastos: a rosca gira com o dedo" /></td>
  </tr>
</table>

---

## ✨ O que dá pra fazer

<p align="center"><img src="docs/dia-a-dia.webp" alt="Início, Pix e Cartões" width="100%" /></p>

<p align="center"><img src="docs/dinheiro-organizado.webp" alt="Gastos, Cofrinhos e Extrato" width="100%" /></p>

<p align="center"><sub>Também tem modo claro, login em que a Lume reage ao que você digita e um aviso para quem abre no computador.</sub></p>

---

## ☀️ Modo claro

<p align="center"><img src="docs/modo-claro.webp" alt="Modo claro do Aurora: Início, Gastos e Cofrinhos" width="100%" /></p>

## 🧯 Quando algo dá errado

<p align="center"><img src="docs/erros.webp" alt="Senha errada, busca vazia e página 404" width="100%" /></p>

---

## 🛠️ Como foi feito

<img src="public/capi/cartao.webp" align="right" width="130" />

**A Lume é arte própria.** Ela começou como figurinhas que eu desenhei. A ideia era que a mascote tivesse cara de personagem, e não de ícone genérico de banco. Cada humor dela é uma arte diferente, e o app escolhe qual mostrar conforme o que está acontecendo na tela.

**Muita coisa foi refeita até ficar boa.** O cartão chegou a ser 3D de verdade, feito em three.js, mas pesava e não tinha a ver com o resto. Virou um cartão preto fosco com um brilho de uma cor só. O modo escuro também começou bem colorido e foi sendo enxugado até sobrar um único destaque, o verde-limão. Já os gastos usam vários tons desse mesmo verde para separar as categorias.

**O porquinho deu trabalho.** A primeira versão era feita de formas geométricas e ficou sem graça. As artes de vidro foram geradas com IA no Figma, uma para cada humor, e depois recortadas para entrar no app.

**Front e back separados desde o começo.** O front não tem nenhuma regra de negócio: tudo passa por um cliente HTTP, que hoje conversa com um servidor de mentirinha. Assim, quando o back-end do meu sócio ficar pronto, basta trocar uma variável.

<br clear="right" />

---

## 🚀 Rodando aí

<img src="public/capi/ideia.webp" align="right" width="120" />

Três comandos e a Lume já está te esperando no navegador:

```bash
git clone https://github.com/nicksx-del/Aurora-Fictitious-Bank.git
cd Aurora-Fictitious-Bank
npm install && npm run dev
```

```bash
npm test         # testa a API simulada, o leitor de QR e o comprovante
npm run build    # gera a versão de produção em dist/
```

<br clear="right" />

> [!TIP]
> **Login de teste:** qualquer CPF com 11 números e uma senha de 4 caracteres ou mais.
> Os dados ficam salvos no próprio navegador. Para começar do zero, limpe o `localStorage`.

### Como o código é organizado

```text
Aurora-Fictitious-Bank/
├── public/
│   └── capi/                 # todas as artes da Lume
├── src/
│   ├── pages/                # uma tela por arquivo
│   │   ├── Inicio.jsx
│   │   ├── Pix.jsx
│   │   ├── Cartoes.jsx
│   │   ├── Gastos.jsx
│   │   ├── Cofrinhos.jsx
│   │   ├── Extrato.jsx
│   │   └── Login.jsx
│   ├── components/           # peças reutilizáveis
│   │   ├── Lume.jsx          # a mascote mora aqui
│   │   ├── TabBar.jsx        # barra com o Pix no meio
│   │   ├── Comprovante.jsx   # comprovante em imagem
│   │   └── AvisoPC.jsx       # aviso para quem abre no computador
│   ├── mock/                 # servidor de mentirinha no navegador
│   ├── api.js                # cliente HTTP, sem regra de negócio
│   ├── store.jsx             # estado compartilhado do app
│   └── styles.css            # cores, tipografia e os dois temas
├── test/                     # testes com node:test
├── BACKEND.md                # contrato para o back-end
└── vercel.json               # todas as rotas abrem o app
```

---|---|
| `src/pages/` | uma tela por arquivo |
| `src/components/` | as peças reutilizáveis (a Lume mora em `Lume.jsx`) |
| `src/styles.css` | cores, tipografia e os dois temas |
| `src/store.jsx` | o estado compartilhado do app |
| `src/api.js` | o cliente HTTP, sem nenhuma regra de negócio |
| `src/mock/` | o servidor de mentirinha que roda no navegador |
| `public/capi/` | todas as artes da Lume |

---

## 🔌 Back-end

<img src="public/capi/analista.webp" align="right" width="110" />

Este repositório é o front-end. Enquanto o servidor de verdade não fica pronto, os dados vêm de um back-end simulado que roda no navegador.

Tudo o que é regra, dado e segurança fica com o back-end. Os endpoints e a lista do que ainda falta estão no **[BACKEND.md](BACKEND.md)**. Para ligar a API real, rode `cp .env.example .env` e preencha o `VITE_API_URL`.

<br clear="right" />

---

<p align="center"><img src="docs/fim.webp" alt="A Lume dormindo: obrigado por chegar até aqui" width="100%" /></p>

<p align="center">
  <a href="https://aurora-fictitious-bank.vercel.app"><img src="https://img.shields.io/badge/Abrir%20o%20app-%E2%86%92-C8FF50?style=for-the-badge&labelColor=0B0C10" alt="Abrir o app" /></a>
  <a href="https://github.com/nicksx-del/Aurora-Fictitious-Bank/stargazers"><img src="https://img.shields.io/github/stars/nicksx-del/Aurora-Fictitious-Bank?style=for-the-badge&label=Deixar%20uma%20estrela&color=8A6CFF&labelColor=0B0C10&logo=github" alt="Deixar uma estrela" /></a>
</p>

<p align="center"><sub>Feito por <a href="https://github.com/nicksx-del">@nicksx-del</a> · Banco fictício, sem dinheiro de verdade · Projeto de portfólio</sub></p>
