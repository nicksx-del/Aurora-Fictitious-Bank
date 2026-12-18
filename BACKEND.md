# O que é do back-end (sócio)

O front só mostra telas e chama a API (`src/api.js`). **Toda regra, dado e segurança fica no servidor.**
`src/mock/fakeServer.js` é um servidor falso: serve de **especificação executável** (leia para ver as regras) e some quando o servidor real entrar.

## Como ligar
1. Subir o servidor com os endpoints abaixo.
2. No front: `cp .env.example .env` e ajustar `VITE_API_URL`. Pronto; nenhuma tela muda.
3. Liberar CORS para a origem do front.

## Tarefas do back-end
- [ ] Banco de dados: usuários, contas, transações, cofrinhos, cartões
- [ ] Autenticação: hash de senha, token (JWT ou sessão), expiração; `401` com `UNAUTHENTICATED`
- [ ] Saldo = soma das transações (nunca confiar em valor vindo do front)
- [ ] Pix: validar valor > 0, saldo suficiente, **idempotência** (envio duplo), ID gerado no servidor
- [ ] Cofrinhos: guardar tira da conta, retirar devolve; não retirar mais do que guardou
- [ ] Cartões: gerar número/validade/CVV no servidor; perda/roubo cancela de vez (não desbloqueia)
- [ ] Número completo e CVV só em endpoint separado, quando o usuário pedir "Mostrar dados"
- [ ] Limite de tentativas de login, logs, validação de entrada em todos os endpoints
- [ ] Gastos por categoria e por mês calculados no servidor (a tela pede os **últimos 6 meses**, um mês por chamada)
- [ ] Limites por categoria: salvar por usuário, valor em centavos, `0` ou ausente = sem limite
- [ ] Gastos fixos: marcar `fixo: true` nas saídas recorrentes (mesmo nome e valor ±5% do mês anterior, ou marcação do usuário)
- [ ] Congelar cartão = bloqueio `temp`, reversível; `perda`/`roubo` = cancelamento definitivo
- [ ] Estilos de cartão aceitos: `capi`, `aurora`, `black`, `prisma` (recusar outros com `INVALID_STYLE`)

## Regras gerais
- Valores em **centavos, inteiros**. Datas ISO 8601 locais do usuário.
- `Authorization: Bearer <token>` em tudo, exceto `/login`.
- Erro: HTTP 4xx com `{ "code": "INSUFFICIENT_FUNDS", "message": "texto pronto para a tela" }`.
- Códigos usados: `INVALID_CREDENTIALS`, `UNAUTHENTICATED`, `INVALID_AMOUNT`, `INVALID_NAME`, `INSUFFICIENT_FUNDS`, `NOT_FOUND`, `CARD_CANCELLED`, `INVALID_STYLE`, `INVALID_LIMIT`.

## Endpoints
| Método e rota | Corpo | Retorno |
|---|---|---|
| `POST /login` | `{cpf, senha}` | `{token, user}` |
| `POST /register` | `{nome, cpf, senha}` | `{token, user}` cria a conta e já entra; `409` com `CPF_IN_USE` se o CPF já tiver conta |
| `GET /me` | | `{user:{nome,cpf,agencia,conta}, saldo}` |
| `GET /statement` | | `[{id,data,nome,info,cents,cat,icon,fixo?}]` mais recente primeiro; `cents` negativo = saída; `cat` uma de `Mercado`, `Transporte`, `Lazer`, `Academia`, `Outros` (ou `null` para entradas) |
| `GET /spending?mes=YYYY-MM` | | `[{cat,cents}]` soma das saídas por categoria |
| `POST /pix` | `{chave,nome,banco,cents,msg,cat}` | `{id,data,saldoApos}` |
| `POST /boleto` | `{codigo}` (47 números) | `{id,data,saldoApos,cents,venc,banco,codigo}`; confere os DVs; erros `INVALID_BOLETO`, `INSUFFICIENT_FUNDS`, `ALREADY_PAID` |
| `POST /recharge` | `{operadora,numero,cents}` operadora: Vivo, Claro, TIM ou Oi; valores 15, 20, 30, 50 ou 100 reais | `{id,data,saldoApos}` |
| `GET /market` | | `[{sym,nome,tipo,logo,juros,preco,varDia,serie}]` cotações (centavos); `varDia` em fração; `serie` = 40 pontos dos últimos 30 dias. Hoje são simuladas em `src/mercado.js`: o real busca numa fonte de cotações |
| `GET /investments` | | `[{sym,qtd,custo,valor}]` posição de cada ativo |
| `POST /investments/trade` | `{sym,lado,cents,tudo?}` lado `compra` ou `venda`; `tudo:true` resgata a posição inteira | `{sym,qtd,custo,preco,saldo}`; preço sempre do servidor |
| `GET /savings` | | `[{id,nome,alvo,guardado,mes}]` |
| `POST /savings` | `{nome,alvo}` | cofrinho |
| `POST /savings/:id/move` | `{delta}` (+ guarda, − retira) | cofrinho |
| `GET /cards` | | `[{id,estilo,nome,tipo,final,val,bloq,cancelado}]` (**sem** número completo nem CVV) |
| `GET /cards/:id/details` | | `{numero,val,cvv}`; só para cartão não cancelado; registrar em log |
| `POST /cards` | `{apelido,tipo,estilo}` | cartão |
| `POST /cards/:id/block` | `{bloq, motivo:'temp'\|'perda'\|'roubo'}` | cartão |
| `GET /budgets` | | `{ "Mercado": 30000, "Lazer": 15000 }` limites do mês em centavos |
| `PUT /budgets/:cat` | `{cents}` (`0` remove) | `{cat,cents}`; `INVALID_LIMIT` se negativo ou não inteiro |

## Pendências do front para a integração
O que hoje é provisório no front e muda quando a API real existir:
- **Revelar cartão** (`Cartoes.jsx`): o número completo é montado no front (`numero()`) e o CVV vem de `GET /cards`. Trocar por `GET /cards/:id/details`, chamado só ao tocar no cartão.
- **Limites** (`Gastos.jsx`): salvos em `localStorage` (`aurora.limites`). Trocar por `GET /budgets` e `PUT /budgets/:cat` em `api.js`.
- **Fixos e variáveis** (`Gastos.jsx`): estimado no front comparando com o mês anterior. Trocar por `fixo` vindo do extrato.
- **Gráfico por dia e compras da categoria**: calculados a partir de `GET /statement`; o total do mês vem de `GET /spending`. Os dois precisam usar a mesma regra de categoria para os números baterem.
- **Cartão congelado** (`Congelado.jsx`): "desde quando", descongelar automático e funções pausadas (online, aproximação, saque) ficam no navegador; as "tentativas barradas" são exemplos. No servidor: guardar `congeladoEm`, `descongelarEm` e `funcoesBloqueadas` no cartão, recusar transações conforme isso e registrar as recusas para listar.
- **Login com Google** (`Login.jsx`): hoje o botão é só visual e entra com a conta de exemplo. Para valer: OAuth do Google no servidor (validar o ID token) e trocar o botão pelo oficial do Google Identity Services, que já traz o logo e as regras de marca.
- **Mock**: `fakeServer.js` usa a chave `aurora.db.v2` (seis meses de histórico de exemplo).


### Cartões: fatura e cashback (front pronto, dados fixos)
- [ ] `GET /cards/:id/invoice` → `{ total, limite, fechaDia, venceDia, status }` (hoje o front usa R$ 340 de R$ 1.000, fecha dia 20).
- [ ] Código Pix copia e cola real para pagar a fatura (hoje é fictício).
- [ ] `GET /cashback` → `{ saldo, minimoResgate }` e `POST /cashback/redeem` (hoje o front calcula 1% das compras de débito e crédito do mês e resgata a partir de R$ 10, sem ação real).
