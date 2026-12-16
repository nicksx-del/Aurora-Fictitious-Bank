<div align="center">

<img src="docs/capa.gif" alt="Aurora: o banco digital onde quem cuida do seu dinheiro é uma capivara" width="100%" />

<br /><br />

<a href="https://aurora-fictitious-bank.vercel.app"><img src="docs/btn-abrir.webp" height="56" alt="Abrir o app" /></a>
&nbsp;
<a href="#-rodando-aí"><img src="docs/btn-codigo.webp" height="56" alt="Rodar na sua máquina" /></a>

<br /><br />

<img src="docs/numeros.webp" width="100%" alt="8 telas, 21 humores da Lume, 12 testes passando, 3 dependências e 0 dinheiro de verdade" />

<br /><br />

<table>
  <tr>
    <td><a href="#-conheça-a-lume"><img src="docs/nav/lume.webp" width="190" alt="A Lume" /></a></td>
    <td><a href="#-em-movimento"><img src="docs/nav/movimento.webp" width="190" alt="Em movimento" /></a></td>
    <td><a href="#-o-que-dá-pra-fazer"><img src="docs/nav/funcoes.webp" width="190" alt="Funções" /></a></td>
    <td><a href="#-modo-claro"><img src="docs/nav/claro.webp" width="190" alt="Modo claro" /></a></td>
  </tr>
  <tr>
    <td><a href="#-quando-algo-dá-errado"><img src="docs/nav/erros.webp" width="190" alt="Erros" /></a></td>
    <td><a href="#-como-foi-feito"><img src="docs/nav/bastidores.webp" width="190" alt="Bastidores" /></a></td>
    <td><a href="#-rodando-aí"><img src="docs/nav/rodar.webp" width="190" alt="Rodar" /></a></td>
    <td><a href="#-back-end"><img src="docs/nav/backend.webp" width="190" alt="Back-end" /></a></td>
  </tr>
</table>

<sub>Feito para celular · no computador, o próprio app te ensina a deixar a janela no tamanho certo · projeto de portfólio, sem dinheiro de verdade</sub>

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

<p align="center"><img src="docs/bastidores.webp" alt="Bastidores: a Lume como arte própria, o cartão refeito, o porquinho de vidro e front e back separados" width="100%" /></p>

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

Uma tela por arquivo, nenhuma regra de negócio no front e a Lume num componente só.

```text
Aurora-Fictitious-Bank/
│
├── src/
│   ├── pages/                 # as telas
│   │   ├── Inicio.jsx  Pix.jsx  Cartoes.jsx  Gastos.jsx
│   │   └── Cofrinhos.jsx  Extrato.jsx  Login.jsx  NaoEncontrado.jsx
│   │
│   ├── components/            # peças reutilizáveis
│   │   ├── Lume.jsx           → a mascote e seus 21 humores
│   │   ├── TabBar.jsx         → barra flutuante com o Pix no meio
│   │   ├── Comprovante.jsx    → comprovante do Pix em imagem
│   │   └── AvisoPC.jsx        → aviso para quem abre no computador
│   │
│   ├── api.js                 # cliente HTTP, sem regra de negócio
│   ├── mock/                  # servidor de mentirinha no navegador
│   ├── store.jsx              # estado compartilhado do app
│   └── styles.css             # cores, tipografia e os dois temas
│
├── public/capi/               # todas as artes da Lume
├── test/                      # testes com node:test
├── BACKEND.md                 # contrato com o back-end
└── vercel.json                # toda rota abre o app
```

---

## 🔌 Back-end

<p align="center"><img src="docs/backend.webp" alt="Telas, estado e cliente HTTP; o cliente fala com o servidor do sócio quando há VITE_API_URL, senão com o servidor simulado" width="100%" /></p>

Para trocar o servidor simulado pelo de verdade, basta uma variável:

```bash
cp .env.example .env
# no .env:
VITE_API_URL=http://localhost:3000
```

> [!NOTE]
> Os endpoints, o formato dos dados e a lista do que ainda falta no servidor estão no **[BACKEND.md](BACKEND.md)**.

---

<p align="center"><img src="docs/fim.webp" alt="A Lume dormindo: obrigado por chegar até aqui" width="100%" /></p>

<p align="center">
  <a href="https://aurora-fictitious-bank.vercel.app"><img src="https://img.shields.io/badge/Abrir%20o%20app-%E2%86%92-C8FF50?style=for-the-badge&labelColor=0B0C10" alt="Abrir o app" /></a>
  <a href="https://github.com/nicksx-del/Aurora-Fictitious-Bank/stargazers"><img src="https://img.shields.io/github/stars/nicksx-del/Aurora-Fictitious-Bank?style=for-the-badge&label=Deixar%20uma%20estrela&color=8A6CFF&labelColor=0B0C10&logo=github" alt="Deixar uma estrela" /></a>
</p>

<p align="center"><sub>Feito por <a href="https://github.com/nicksx-del">@nicksx-del</a> · Banco fictício, sem dinheiro de verdade · Projeto de portfólio</sub></p>
