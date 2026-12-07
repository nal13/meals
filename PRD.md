# PRD — Planeador de Refeições

**Versão:** 1.1  
**Data:** Abril 2026  
**Estado:** Em produção

---

## 1. Sumário executivo

Aplicação web PWA para uso pessoal/familiar que resolve o problema de planear refeições semanais, calcular a lista de compras automaticamente e manter um repositório de receitas. Funciona em qualquer browser, instala-se no telemóvel como app nativa e sincroniza em tempo real entre dispositivos via Firebase.

---

## 2. Problema

| Dor | Impacto |
|-----|---------|
| Decidir o que comer todos os dias é cognitivamente custoso | Tempo perdido diariamente |
| A lista de compras é feita à mão, frequentemente esquecendo ingredientes | Idas extra ao supermercado |
| As receitas estão dispersas (livros, notas, memória) | Receitas repetidas ou perdidas |
| Não há histórico do que se comeu nas semanas anteriores | Dificuldade em variar o menu |

---

## 3. Utilizadores-alvo

- **Utilizador primário:** adulto que gere a alimentação do agregado familiar (cozinha 3–7 dias/semana)
- **Dispositivo principal:** telemóvel (Android Chrome ou iOS Safari)
- **Contexto de uso:** em casa, antes de ir às compras ou ao preparar o menu da semana

---

## 4. Objetivos do produto

1. Reduzir o tempo de planeamento semanal de refeições para menos de 5 minutos
2. Gerar uma lista de compras completa e agregada com zero esforço manual
3. Manter um repositório de receitas acessível e sincronizado em todos os dispositivos
4. Funcionar offline após o primeiro carregamento

---

## 5. Âmbito — v1.x (atual)

### 5.0 Navegação e feedback

- Abas: **Semana · Lista · Receitas**. Ao abrir, a app vai para a Lista se houver itens por comprar; caso contrário abre a Semana
- Badge na aba Lista com o nº de itens por comprar
- Ações destrutivas (apagar receita/ingrediente, limpar comprados/semana, remover item) não pedem confirmação: mostram um toast com **Desfazer**
- Erros de validação aparecem como toast (sem `alert()`)

### 5.1 Módulo: Semana

- Grelha com dias flexíveis: ao fechar a semana nasce uma nova com 7 dias a começar no dia de hoje (ex.: dia das compras); o dia de hoje fica destacado
- Cada dia tem o botão **✓ Feita**. Com uma receita guardada, abre primeiro a folha de avaliação (a avaliação é obrigatória para marcar; o tempo é opcional) e o dia só é recolhido depois de **✓ Marcar feita** (com Desfazer); Cancelar deixa o dia como estava. Só os dias sem refeição são marcados num toque. Os dias feitos ficam recolhidos em "N dias feitos · M por avaliar", podem ser mostrados de novo (↩ anula) e são limpos ao fechar a semana
- Refeição feita → botão opcional **☆ Avaliar** (folha "Como correu?" 😕 Fraca / 🙂 OK / 😋 Muito boa / 🤩 Surpreendeu + "Quanto tempo demorou?" 15 / 30 / 45 min / 1 h / 1 h 15 / 1 h 30 / +1 h 30, com o tempo habitual sugerido a tracejado — só é registado se se tocar num valor — e um comentário livre opcional, até 200 caracteres; os 3 comentários mais recentes aparecem na ficha da receita). Pode ser corrigida sempre que se quiser enquanto a semana estiver aberta; os dias por fazer mostram ⏱ do tempo habitual
- Cada dia pode ser removido (−, com Desfazer) e o cartão **+ dia** acrescenta o dia a seguir ao último
- Uma refeição por dia (cozinha-se para o jantar e o almoço do dia seguinte); não é esperado planear todos os dias
- Cada dia tem um botão "Escolher refeição" que abre o picker
- Ao selecionar: mostra ícone e nome da receita
- Botão para limpar o slot
- Clicar no nome abre o modal de visualização da receita
- Botão fixo **Gerar lista** com resumo (nº de refeições + extras)
- **Propor semana** preenche os dias vazios; fica desativado depois de gerar a lista dessa semana
- **Navegação única:** ‹ recua para semanas fechadas (só leitura, com estados e lista), › avança até à semana atual; tocar na data volta à atual
- **Toque rápido (quicklist):** fila de chips com as receitas *Habituais*; tocar num chip "arma" a receita e o toque seguinte num dia atribui-a (com Desfazer). Chip **Repetir semana passada** preenche só os dias vazios
- **Fechar semana:** modal "Como correu a semana?" onde cada dia alterna ✅ feito → ❌ não feito; as feitas ainda podem ser avaliadas (☆). As não feitas podem transitar para os primeiros dias da semana seguinte, marcadas como *transitadas* (`carried`); depois guarda no histórico (com avaliação/tempo das feitas) e começa a nova semana hoje

### 5.2 Módulo: Ingredientes extra

- Secção para tudo o que não está nas receitas (fruta, lanches, básicos da casa…)
- Cada linha: ingrediente + quantidade
- Contribui para a lista de compras gerada

### 5.3 Módulo: Lista de Compras

- Botão **Gerar Lista** abre modal de revisão com todos os ingredientes das receitas da semana + extras + sopa
- O utilizador pode ajustar quantidades e remover itens antes de confirmar
- A revisão está agrupada por **sítio da casa** (Frigorífico, Fruta e legumes, Despensa, Casa e higiene, Outros) para seguir uma volta pela casa; tocar na linha marca/desmarca "já temos"
- Itens pré-riscados automaticamente: **costumam ter** (≥ 3 revisões e ≥ 70 % das vezes em casa — `ingredients.haveStats`) e **da semana passada** (só usados por receitas transitadas). A confirmação atualiza `haveStats`
- No topo, **Artigos de casa a verificar** (os que já passaram do intervalo) com escolha ✓ Temos / 🛒 Comprar
- A lista gerada é persistida no Firestore
- Ao confirmar a lista, os ingredientes escolhidos para comprar deixam de estar marcados como comprados, mesmo que já constassem da lista anterior; os restantes artigos avulsos mantêm o seu estado.
- **Artigos de casa** (papel higiénico, detergente…): ingredientes da categoria *Casa e Higiene* ou com `recurring`. Botão **🧴 Casa** + banner "N artigos de casa a verificar" abrem um painel com barra de duração, ✓ Temos / 🛒 Precisamos e campo **"Está a acabar…"**. Ao marcar como comprado, o intervalo aprende-se: `every = média(every, dias desde a última compra)`, entre 3 e 120 dias (padrão 21)
- Adição manual de ingredientes avulsos
- Marcar itens como comprados (move para secção "Já comprado")
- Resumo mensal agrega quantidades por artigo apenas quando são marcados como comprados; o registo guarda data, artigo e quantidade
- Modo de edição inline de quantidades
- Botão **Terminar compras** — remove da lista os itens já comprados (os por comprar ficam); também acontece ao fechar a semana

### 5.4 Módulo: Receitas

- Grelha com todos os cards de receitas, ordenados por nome
- Cada receita: nome, ícone/emoji, lista de ingredientes com quantidade
- **Auto-icon:** emoji atribuído automaticamente por regras baseadas no nome/ingredientes; atualizável manualmente
- Editar e apagar receitas via modal
- Modal de visualização completa (ícone grande + lista de ingredientes)
- Botão **Limpar duplicadas:** remove receitas com o mesmo nome e re-aplica ícones
- Deduplicação silenciosa automática ao carregar a app
- **Níveis automáticos** a partir do histórico: ⭐ *Habituais* (feitas ≥ 3× nas últimas 12 semanas), 🔄 *Às vezes* (feitas nos últimos 6 meses, ou criadas há < 30 dias) e 🗄️ *Arquivo* (o resto — nunca se apaga nada). Pode-se **Fixar nas Habituais** ou **Arquivar** manualmente (`recipe.tier = 'pin' | 'archive'`)
- O picker mostra Habituais e Às vezes; o Arquivo fica recolhido em "Ver arquivo (N)". A pesquisa procura em tudo
- **Avaliação e tempo (opcionais):** a receita mostra contagens por nível (😋 ×4 · 🙂 ×1) e ⏱ do tempo habitual (mediana das últimas 5 vezes; senão o *tempo previsto* definido no editor). No picker, filtro **⚡ Rápidas** (≤ 30 min) e as receitas maioritariamente *Fraca* ficam no fim e esbatidas
- Cada receita mostra "Feita N× · última vez há X"
- **Rascunhos:** é possível guardar uma receita só com o nome (pill "rascunho"); os ingredientes acrescentam-se depois

### 5.5 Módulo: Ingredientes

- Dicionário centralizado de ingredientes
- Unidade de compra opcional por ingrediente (unidades comuns ou personalizada), apresentada nas receitas e listas; incluída na exportação/importação CSV
- Flags por ingrediente: `canSopa`, `canExtra`
- Editar nome (propaga a todas as receitas que o usam)
- Sugestões conservadoras de nomes potencialmente repetidos (ignorando acentos e pontuação); nenhuma fusão é automática, unidades diferentes bloqueiam a operação e a confirmação atualiza as referências
- Ao editar um ingrediente, escolher um ícone próprio (incluindo 🐟 peixe, 🧀 queijo, 🥚 ovos, 🦐 camarão e artigos de casa), independente da categoria. **Automático** volta ao ícone da categoria. A escolha é sincronizada e incluída na exportação/importação CSV.
- Apagar (só permitido se não for usado em nenhuma receita)
- Mostra em que receitas cada ingrediente aparece
- Categoria **Casa e Higiene** (🧴) para artigos não alimentares; ingredientes antigos em "Outros" que encaixem são migrados automaticamente
- Caixa **Por arrumar**: ingredientes em "Outros" com chips de categoria — um toque arruma (5 de cada vez)

### 5.6 Módulo: Histórico

- Snapshot automático da semana ao clicar **Fechar semana**
- Guarda: data, dias (`dates`), receitas por dia (com `id`, `date` e estado `done | skip`), lista de ingredientes gerada
- Mostra o resumo ✅/❌ da semana e o estado de cada dia; registos antigos sem estado contam como feitos
- Consultado pela mesma navegação ‹ › da Semana (sem limite de registos)

### 5.7 Módulo: Exportar / Importar

- **Exportar:** descarrega JSON com todas as receitas e ingredientes
- **Importar:** carrega JSON com mapeamento inteligente de ingredientes existentes
  - Ingredientes novos identificados com ★
  - Dropdown para mapear para ingrediente existente e evitar duplicados
- Ficheiro `template_importacao.json` como ponto de partida

---

## 6. Arquitetura técnica

```
Browser (PWA)
│
├── index.html          — estrutura da UI (tabs, modais, grelhas)
├── style.css           — estilos + responsivo + safe-area iOS
├── utils.js            — funções puras: uid(), esc(), autoAssignIcon()
├── script.js           — toda a lógica de UI + Firestore listeners
├── sw.js               — Service Worker: cache offline (mp-v8)
└── manifest.json       — configuração PWA (ícones, nome, theme)

Firebase Firestore (base de dados em tempo real)
├── recipes/{id}        — { name, icon, ingredients:[{name,qty}] }
├── data/cycle          — semana atual: { dates:['YYYY-MM-DD'], days:{ '0'..: recipeId|null }, extras, tempRecipes, carried, listGeneratedAt }
├── data/week, data/weekPlans — legado (lidos só para migrar para data/cycle)
├── data/extras         — { list: [{id, ingId, qty}] }
├── data/sopa           — { list: [{id, ingId, qty}] }
├── data/ingredients    — { dict: { id: {name, unit?, canSopa, canExtra} } }
├── data/shopping       — { extra:[...], done:{...}, generated:[...], purchases:[{id,date,key,name,qty,unit}] }
└── data/history        — { items: [{date, week, lista}] }

Testes (Node.js)
├── package.json        — Jest como test runner
└── tests/utils.test.js — testes de regras puras: ícones, categorias, ciclo semanal, compras e ingredientes duplicados
```

### Fluxo de dados

```
Firestore onSnapshot → variáveis globais (recipes, week, ...) → render*()
UI event → update variável → save*() → Firestore → onSnapshot → render
```

### Estratégia offline

O Service Worker faz cache de todos os ficheiros estáticos na instalação. O Firestore SDK tem persistência local ativa (`enablePersistence`), permitindo leituras e escritas offline com sincronização automática ao retomar ligação.

---

## 7. Modelo de dados

### Recipe

```json
{
  "name": "Frango no Forno",
  "icon": "🍗",
  "ingredients": [
    { "name": "Frango", "qty": "1" },
    { "name": "Azeite", "qty": "2" }
  ]
}
```

### Ingredient

```json
{
  "name": "Frango",
  "categoria": "Carne",
  "icon": "🍗",
  "unit": "kg",
  "canSopa": false,
  "canExtra": true
}
```

`icon` é opcional: ingredientes sem ícone próprio continuam a usar o da categoria.
`unit` é opcional; valores vazios mantêm a quantidade sem unidade indicada.

### Week (`data/cycle`)

```json
{
  "dates": ["2026-12-05", "2026-12-06", "2026-12-08"],
  "days": {
    "0": "rec_abc123",
    "1": null,
    "2": "rec_xyz789"
  },
  "carried": { "2": "rec_xyz789" },
  "listGeneratedAt": 1764540000000
}
```

As chaves de `days`/`carried` são índices em `dates`; remover um dia desloca os índices seguintes.
`carried` marca os dias cuja receita transitou da semana anterior (os ingredientes já devem estar em casa).
`listGeneratedAt` (ms) fica definido ao gerar a lista e desativa **Propor semana** até fechar a semana.

### Campos do ciclo semanal

| Onde | Campo | Significado |
|------|-------|-------------|
| `recipes/{id}` | `tier` | `'pin'` (fixada nas Habituais) ou `'archive'`; ausente = automático |
| `recipes/{id}` | `createdAt` | ISO; receitas novas ficam em "Às vezes" durante 30 dias |
| `recipes/{id}` | `prepMin` | opcional — tempo previsto em minutos (15/30/45/60/90), usado até haver histórico |
| `data/cycle` | `hidden` | datas (`YYYY-MM-DD`) dos dias marcados **✓ Feita** |
| `data/cycle` | `ratings` | `{ 'YYYY-MM-DD': { rid, rating?, min?, note? } }` — avaliação (`'bad' \| 'ok' \| 'great' \| 'wow'`) minutos (120 = mais de 1 h 30) e comentário; ignorada se a receita do dia mudar |
| `data/ingredients.dict[id]` | `recurring` | `{ every, lastBought, lastChecked }` (ms) — artigos de casa |
| `data/ingredients.dict[id]` | `haveStats` | `{ seen, have }` — janela de 10 revisões do "já temos" |
| `data/shopping.extra[]` | `ingId` | opcional, liga o item avulso ao dicionário |
| `data/history.items[].week[]` | `recipe.id`, `status` | id da receita e `'done' \| 'skip'` (`'out'` legado conta como `'skip'`) |
| `data/history.items[].week[]` | `rating`, `min`, `note` | opcionais, só em slots `'done'` — copiados de `data/cycle.ratings` ao fechar a semana |

---

## 8. Requisitos não-funcionais

| Atributo | Requisito |
|----------|-----------|
| Performance | App carrega e fica usável em < 2s numa ligação 4G |
| Offline | Todas as funcionalidades de leitura disponíveis sem ligação |
| Compatibilidade | Chrome Android 90+, Safari iOS 14+, Chrome/Firefox desktop |
| Segurança | Sem autenticação em v1 (dados partilhados por quem tiver o link Firebase); v2 planeia Firebase Auth |
| Escalabilidade | Desenhado para 1–2 utilizadores; sem limites de receitas ou ingredientes |
| Testes | Funções puras em `utils.js` cobertas por testes Jest |

---

## 9. Fora de âmbito (v1)

- Autenticação / contas de utilizador
- Múltiplos utilizadores com permissões diferentes
- Notificações push
- Integração com serviços externos (supermercados, delivery)
- Modo de impressão dedicado
- App nativa (React Native / Flutter)

---

## 10. Métricas de sucesso

- Utilizador consegue planear a semana completa em < 5 minutos
- Lista de compras gerada sem itens em falta relativamente às receitas selecionadas
- App abre e é utilizável offline após primeiro carregamento
- 0 erros de sincronização entre dispositivos na mesma sessão

---

## 11. Decisões de design registadas

| Decisão | Racional |
|---------|----------|
| Vanilla JS sem framework | Sem build step, zero dependências em runtime, fácil de hospedar como ficheiros estáticos |
| Firebase Firestore | Sincronização em tempo real sem servidor próprio; free tier suficiente para uso pessoal |
| Dicionário centralizado de ingredientes | Garante consistência de nomes na lista de compras e permite flags (canSopa, canExtra) |
| Auto-icon por regex | Melhora a UX visualmente sem requerer que o utilizador escolha um ícone manualmente |
| `utils.js` separado de `script.js` | Permite testar funções puras com Jest sem precisar de browser ou mock do DOM |
