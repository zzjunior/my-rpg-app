# Spec: Fichas de personagem (Fase 2), v1

> **Status:** Aprovado em conversa, aguardando revisão da spec escrita
> **Data:** 2026-10-15
> **Branch:** `feature/fichas` (a partir de `main`, já com o hub mergeado, PR #4)
> **Relacionado a:** [context-plan-app.md](../../context-plan-app.md) §2.2 e §6 Fase 2, [design-system.md](../../design-system.md), [spec do hub](./2026-10-15-hub-shell-design.md)

## 1. Contexto e objetivo

O roadmap combinado é **Fichas (Fase 2) → Salas (Fase 3) → painel do Mestre**, ou seja, o painel só é construído sobre dados reais. Esta spec cobre a v1 das fichas.

**O que a v1 entrega:** uma **ficha digital "inteligente"**. O jogador monta o personagem como no papel e o app calcula tudo o que é derivado. A ficha também registra o estado de mesa durante a sessão. O modelo de dados já nasce preparado para o **assistente de criação guiado**, que é a fase seguinte.

**Sucesso significa:**
- o jogador cadastra um personagem do Livro do Jogador, inclusive multiclasse, escolhendo opções do catálogo ou digitando "Outro";
- vê CA, ataques, perícias, salvaguardas, CD e espaços de magia corretos sem calcular nada;
- usa a ficha no celular durante a sessão para dano, cura, espaços, condições e descansos.

**Decisão de conteúdo (2026-10-15):** projeto de estudo e gratuito. Os livros em `docs/` (PDFs locais convertidos em Markdown) são a fonte do catálogo, e o crédito de conteúdo foi desconsiderado por decisão do usuário. Isso segue a regra do `CLAUDE.md`: material vindo de PDF local pode virar contexto; publicações acessadas só pela web continuam não podendo ser reproduzidas.

### Fora de escopo da v1

- Assistente de criação guiado (fase seguinte).
- Descrições completas de magias, talentos e características. A v1 traz só um resumo; o texto completo vem com o assistente.
- Moedas, peso total, carga e sintonização de itens mágicos (previstos no `context-plan-app.md` §2.2, ficam para a próxima fase).
- Rolagem de dados (é o rolador da Fase 3).
- Acesso do Mestre às fichas e campanhas (Fase 3).
- Arquétipos homebrew de `docs/dd-5e-homebrew-novos-arquetipos-*.md` no catálogo.
- Controle de concorrência. Na v1, a última escrita vence.

## 2. Decisões de arquitetura

Cada decisão segue um padrão consolidado da comunidade e tem um custo conhecido.

| Decisão | Escolha | Precedente / motivo | Custo aceito |
|---|---|---|---|
| Catálogo | Arquivos JSON versionados no repositório, validados na subida, servidos por um endpoint | 5e-database (dnd5eapi): dado de referência só de leitura vive com o código | Correções exigem deploy, o que aqui é desejável |
| Persistência da ficha | Tabela `characters` com colunas consultáveis e blocos JSON validados por Pydantic | Modelo de documento de VTTs (Foundry) e o desenho original do `context-plan-app.md` (`*_json`) | Consultar campos internos é menos prático, então o que precisa ser consultado vira coluna |
| Derivados | Só as entradas são persistidas; tudo o mais é calculado por um motor de regras em TS puro no frontend | Uma fonte de verdade; o Foundry recalcula os derivados a cada carga | A Fase 4 (contexto para a IA) vai portar ou espelhar os cálculos em Python |
| Catálogo vs "Outro" | Item do catálogo guarda **só o slug**; item "Outro" guarda **nome + mecânica inline** | O motor trata os dois casos com o mesmo código | O JSON de um custom é um pouco maior |

## 3. Modelo de dados

### 3.1. Tabela `characters`

| Coluna | Tipo | Observação |
|---|---|---|
| `id` | int PK | |
| `user_id` | FK `users.id`, `ondelete=CASCADE`, índice | dono |
| `name` | `String(100)` | consultável, usado na lista |
| `schema_version` | int | versão do formato de `sheet`/`play_state`; começa em `1` |
| `sheet` | JSON | escolhas do personagem, que mudam pouco |
| `play_state` | JSON | estado de mesa, que muda o tempo todo |
| `created_at` / `updated_at` | datetime | mesmo padrão de `ai_credentials` |

`sheet` e `play_state` ficam separados porque mudam em ritmos diferentes. A sessão faz `PATCH` pequenos só no `play_state`, que é o caminho que o socket da Fase 3 vai reutilizar.

### 3.2. Referência a catálogo

Um mesmo tipo é usado em todo lugar onde se escolhe algo do catálogo:

```ts
type Ref<TCustom> = { slug: string } | { custom: TCustom }
```

O `TCustom` de cada tipo carrega a mecânica mínima que o motor precisa:

| Tipo | Campos do custom |
|---|---|
| Classe | `name`, `hit_die`, `saving_throws`, `spellcasting_ability`, `caster_type` |
| Raça, antecedente, talento | `name` (os bônus e proficiências entram nas listas da própria ficha) |
| Arma | `name`, `damage_dice`, `damage_type`, `properties`, `category`, `ranged` |
| Armadura | `name`, `category`, `base_ac`, `dex_cap` |
| Magia | `name`, `level` |
| Item | `name` |

### 3.3. `sheet`

- **Origem**
  - `race`: `Ref` + `subrace`: `Ref | null`
  - `background`: `Ref`
  - `feats`: `Ref[]`
- **`classes`**: lista com pelo menos um item `{ class: Ref, subclass: Ref | null, level: 1..20 }`. A soma dos níveis é no máximo 20. A primeira classe é a inicial e define as salvaguardas, pela regra de multiclasse.
- **`abilities`**
  - `base`: `{ for, des, con, int, sab, car }`, cada um de 1 a 30;
  - `bonuses`: `[{ ability, value, source }]`. São pré-preenchidos pelo catálogo ao escolher a raça ou o talento e editáveis, o que cobre o humano variante e o homebrew.
  - O valor final é derivado.
- **`proficiencies`**
  - `skills`: `[{ skill, expertise: boolean }]`
  - `tools`, `languages`, `armor`, `weapons`: listas de texto livre. Na criação, são pré-preenchidas pelo catálogo.
- **`hit_points`**: `{ method: 'average' | 'manual', manual_max?: int }`.
- **`inventory`**: `[{ id, item: Ref (arma | armadura | escudo | equipamento), quantity, equipped }]`.
- **`spells`**: `[{ spell: Ref, source_class: slug | custom name, prepared: boolean }]`.
- **`notes`**: `{ personality, ideals, bonds, flaws, backstory, other }`, todos texto livre.

### 3.4. `play_state`

| Campo | Regra de validação |
|---|---|
| `hp_current` | int de 0 até o máximo derivado; o cliente garante o máximo, o servidor garante ≥ 0 |
| `hp_temp` | int ≥ 0 |
| `death_saves` | `{ successes: 0..3, failures: 0..3 }` |
| `conditions` | lista de slugs de condição do catálogo |
| `exhaustion` | 0..6 |
| `spell_slots_used` | `{ "1".."9": int ≥ 0 }` |
| `pact_slots_used` | int ≥ 0 |
| `hit_dice_used` | `{ "d6" \| "d8" \| "d10" \| "d12": int ≥ 0 }` |
| `inspiration` | bool |
| `concentration` | `Ref` de magia ou `null` |

### 3.5. Migração de formato

Toda leitura passa por `upgrade_character(data, from_version)`. Na v1 essa função é a identidade, mas é o ponto único onde o assistente vai evoluir o formato.

## 4. Catálogo

### 4.1. Arquivos e carregamento

- **Arquivos:** `server/app/catalog/data/{racas,classes,antecedentes,talentos,magias,armas,armaduras,equipamentos,pericias,condicoes}.json`. As subclasses ficam dentro de `classes.json`.
- **Validação:** modelos Pydantic em `server/app/catalog/models.py`. Os arquivos são carregados e validados uma vez, no `lifespan` do FastAPI, e erro de validação impede o servidor de subir (fail fast).
- **Endpoint:** `GET /api/catalog` devolve o pacote inteiro com `ETag`, um hash do conteúdo, e `Cache-Control: public, max-age=3600`, e responde `304` quando o `If-None-Match` bate. O endpoint é público, sem login, porque o conteúdo não é sensível.
- **Frontend:** `features/catalog/` com tipos espelhando os modelos Pydantic, uma função de carga e um provider/hook `useCatalog()` que busca uma vez por sessão.
- **Nomes e slugs:** nomes da edição brasileira do Livro do Jogador; slugs em kebab-case sem acento (`misseis-magicos`, `cota-de-malha`).

### 4.2. Campos por tipo

| Tipo | Campos (todos têm `slug`, `name` e `summary` curto, exceto onde indicado) |
|---|---|
| Raça | `ability_bonuses`, `speed`, `size`, `languages`, `proficiencies`, `subraces[]` (com os mesmos campos de bônus e proficiências) |
| Classe | `hit_die`, `saving_throws`, `spellcasting_ability \| null`, `caster_type` (`full` \| `half` \| `third` \| `pact` \| `none`), `armor_proficiencies`, `weapon_proficiencies`, `tool_proficiencies`, `skill_choices: { from: slug[], count }`, `subclass_level`, `subclasses[]` |
| Subclasse | `caster_type` e `spellcasting_ability` quando conjura (Cavaleiro Arcano e Trapaceiro Arcano são `third` com INT) |
| Antecedente | `skills`, `tools`, `languages` (número ou lista), `feature_summary` |
| Talento | `prerequisite \| null`, `ability_bonuses` opcionais |
| Magia | `level` (0 a 9), `school`, `casting_time`, `range`, `components` (`V`/`S`/`M` + material), `duration`, `concentration`, `ritual`, `classes` (slugs) |
| Arma | `category` (`simple` \| `martial`), `ranged`, `damage_dice`, `damage_type`, `properties` (slugs: `acuidade`, `leve`, `pesada`, `duas-maos`, `versatil` com dado, `arremesso`, `alcance`, `municao`, `recarga`, `especial`), `range \| null`, `weight`, `cost` |
| Armadura | `category` (`light` \| `medium` \| `heavy` \| `shield`), `base_ac`, `dex_cap` (`null` = sem limite, `2` = média, `0` = pesada), `strength_min \| null`, `stealth_disadvantage`, `weight`, `cost` |
| Equipamento | `weight`, `cost` |
| Perícia | `ability` (sem `summary`) |
| Condição | `summary` com o efeito resumido |

### 4.3. Conteúdo é catálogo, regra é código

Tabelas de regra ficam no motor (seção 5), não no catálogo:
- progressão de espaços de magia por `caster_type`;
- tabela de espaços multiclasse;
- espaços de pacto do bruxo;
- bônus de proficiência por nível;
- CA sem armadura.

### 4.4. Conferência dos dados

Testes de backend (seção 8) validam o schema, as contagens esperadas do Livro do Jogador, as referências cruzadas (toda magia cita classes existentes, toda perícia escolhível existe) e uma lista de valores conhecidos.

## 5. Motor de regras (frontend)

Fica em `client/src/features/characters/rules/`: funções puras, sem React e sem rede, recebendo `(sheet, playState, catalog)`. O ponto de entrada é:

```ts
deriveCharacter(sheet: Sheet, playState: PlayState, catalog: Catalog): DerivedCharacter
```

Ele devolve:
- atributos finais e modificadores;
- nível total e bônus de proficiência;
- salvaguardas, perícias e percepção passiva;
- iniciativa e deslocamento;
- PV máximo;
- CA;
- ataques: `{ name, toHit, damage, damageType }[]`;
- dados de vida por tipo;
- conjuração por classe: `{ ability, saveDC, attackBonus }`;
- espaços de magia (multiclasse) e espaços de pacto.

Cada regra fica num módulo próprio, por exemplo `abilities.ts`, `proficiency.ts`, `armor-class.ts`, `attacks.ts`, `spellcasting.ts`, `hit-points.ts` e `rest.ts`.

Regras que a v1 precisa acertar, todas pelo Livro do Jogador:

- **Modificador:** `floor((valor - 10) / 2)`.
- **Proficiência:** +2 do nível 1 ao 4, +3 do 5 ao 8, +4 do 9 ao 12, +5 do 13 ao 16, +6 do 17 ao 20, sempre pelo **nível total**.
- **CA:**
  - armadura leve: base + DES;
  - média: base + DES até 2;
  - pesada: só a base;
  - escudo: +2;
  - sem armadura: 10 + DES. A Defesa sem Armadura do bárbaro (10 + DES + CON) e do monge (10 + DES + SAB) é aplicada quando a classe está presente e não há armadura (no monge, também sem escudo).
- **Ataque com arma:** FOR no corpo a corpo e DES à distância. Com acuidade, usa o maior dos dois. O bônus de proficiência só entra se o personagem for proficiente na categoria ou na arma, conforme as proficiências da ficha. O dano é dado + mesmo modificador.
- **Conjuração:** CD = 8 + proficiência + modificador; ataque = proficiência + modificador, por classe conjuradora.
- **Espaços de magia:**
  - classe única usa a tabela da própria classe;
  - em multiclasse, o nível de conjurador é a soma dos níveis completos + metade (arredondada para baixo) dos meio-conjuradores + um terço (para baixo) dos terço-conjuradores, aplicado na tabela de multiclasse;
  - o pacto do bruxo é separado.
- **PV máximo pelo método média:**
  - nível 1 da classe inicial: dado máximo + CON;
  - cada nível seguinte, em qualquer classe: `dado/2 + 1` + CON;
  - mínimo de 1 por nível.
- **Dano:** consome primeiro o PV temporário, depois o atual, com mínimo 0. **Cura:** limitada ao máximo e zera os testes contra a morte quando sai de 0. **PV temporário:** não acumula, fica o maior.
- **Descanso curto:** gasta dados de vida (escolhidos pelo jogador) e restaura os espaços de pacto.
- **Descanso longo:**
  - PV ao máximo e PV temporário zerado;
  - recupera dados de vida gastos até metade do total (mínimo 1);
  - zera os espaços gastos e os testes contra a morte;
  - reduz a exaustão em 1.

## 6. API

Todas as rotas exigem login (`get_current_user`, já existente). A ficha de outro usuário responde **404**.

| Método e rota | Função |
|---|---|
| `GET /api/characters` | lista resumida: `id`, `name`, `classes` (nome + nível), raça, `hp_current`, `updated_at` |
| `POST /api/characters` | cria a partir do formulário curto (nome, raça e sub-raça, classe, nível, antecedente). O servidor monta o `sheet` inicial com os pré-preenchimentos do catálogo e o `play_state` inicial (PV atual = máximo calculado pelo método média) |
| `GET /api/characters/{id}` | ficha completa (`sheet` + `play_state`) |
| `PUT /api/characters/{id}` | substitui `name` + `sheet` (modo edição, "Salvar" explícito) |
| `PATCH /api/characters/{id}/play-state` | atualização parcial do estado de mesa |
| `DELETE /api/characters/{id}` | exclui |

- `POST` precisa calcular o PV inicial. O servidor ganha um único helper Python, `average_max_hp`, testado contra os mesmos casos do motor TS. É a única regra duplicada na v1.
- Validação: os modelos Pydantic de `sheet` e `play_state` validam tudo (seção 3), e um slug inexistente no catálogo devolve 422.

## 7. Telas e UX

Seguem o padrão das fichas digitais: **modo jogo** separado de **modo edição**.

### 7.1. Rotas

`/personagens` (lista), `/personagens/novo`, `/personagens/:id` (jogo) e `/personagens/:id/editar`.

### 7.2. Lista (Heróis)

- Grade de cards com nome, raça, classes ("Guerreiro 3 / Mago 2") e barra de PV.
- Botão "Forjar novo herói". O `EmptyState` atual aparece quando a lista está vazia.
- Excluir pede confirmação num `Dialog`.
- O card "Seus heróis" da Taverna mostra a contagem real.

### 7.3. Criar

- Formulário curto: nome, raça e sub-raça, classe, nível e antecedente, com combobox de catálogo e "Outro…".
- Ao salvar, a ficha é criada e abre em `/personagens/:id/editar`.

### 7.4. Modo jogo

- **Cabeçalho fixo:** nome, raça e classes, CA, barra de PV, botões "Dano" e "Cura" (diálogo com valor numérico), PV temporário, iniciativa, deslocamento, proficiência e inspiração.
- **Mobile, em abas:**
  - **Atributos:** atributos, salvaguardas, perícias e percepção passiva.
  - **Combate:** ataques, condições, testes contra a morte, dados de vida, descanso curto e longo.
  - **Magias:** CD e ataque por classe, espaços como bolinhas marcáveis, concentração e lista por nível.
  - **Inventário:** equipar e desequipar recalcula na hora.
  - **Notas.**
- **Desktop (≥ `md`):** três colunas.
  - esquerda: atributos, salvaguardas e perícias;
  - centro: combate;
  - direita: abas de Magias, Inventário e Notas.
- **Autosave do `play_state`:** a interface atualiza na hora e manda o `PATCH` com debounce (~400 ms). Se o servidor recusar, a mudança é desfeita e aparece um aviso.

### 7.5. Modo edição

- Acordeão com as seções Básico, Classes ("+ adicionar classe"), Atributos (base + bônus com a origem visível), Perícias e proficiências, PV, Talentos, Inventário, Magias e Notas.
- "Salvar" explícito, e o formulário valida com zod antes de enviar.
- Sair com alterações não salvas pede confirmação.

### 7.6. Seleção do catálogo

- Combobox com busca, sempre terminando em "Outro…", que abre os campos de mecânica inline do tipo.
- Na seção de magias, a lista vem filtrada pelas classes do personagem, com a opção "mostrar todas".

### 7.7. Visual

- Segue o `design-system.md`: títulos em Cinzel; números de destaque (CA, PV, modificadores) em `font-bold`.
- Dano usa `--destructive`, cura usa `--success`, concentração usa `--warning`.
- Alvos de toque têm no mínimo 44px no mobile, e as animações seguem a seção 3.6 do design system.

## 8. Erros e testes

### 8.1. Erros

| Caso | Resposta |
|---|---|
| Ficha de outro usuário | 404 |
| JSON inválido | 422 com o campo |
| Slug desconhecido | 422 |
| `play_state` impossível (negativos, > 3 testes contra a morte, exaustão > 6) | 422 |
| Catálogo inválido | o servidor não sobe |
| Falha no autosave | a mudança é desfeita na interface e aparece um aviso |

### 8.2. Testes

Tudo **só no fluxo local**: nada de testes no `Dockerfile` de produção nem no deploy.

- **Motor de regras (Vitest), com TDD.** Cada regra da seção 5 tem casos tirados do livro, incluindo:
  - multiclasse: Paladino 2 / Feiticeiro 3 = nível de conjurador 4; Guerreiro (Cavaleiro Arcano) 3 / Mago 2 = 3;
  - CA de bárbaro e monge sem armadura;
  - acuidade e proficiência de arma;
  - ordem do dano com PV temporário;
  - descanso longo com dados de vida ímpares.
- **Backend (pytest, dentro do container).**
  - Ferramentas: `pytest`, `pytest-asyncio` e `httpx` num `server/requirements-dev.txt`; rodar com `docker compose exec server pytest`.
  - Banco de teste separado (`*_test`) no MySQL do compose. Sem SQLite, pela decisão do `architecture.md`.
  - Cobertura:
    - catálogo: schema, contagens, referências cruzadas e valores conhecidos (mago d6, bárbaro d12, Mísseis Mágicos nível 1 de evocação, cota de malha CA 16 com força 13);
    - CRUD;
    - isolamento entre usuários;
    - validações do `play_state`;
    - `average_max_hp`.
- **Frontend (Testing Library).** Lista, criação, modo jogo (dano/cura, espaços, descansos, autosave com falha) e modo edição (multiclasse, "Outro", salvar).
- **Validação visual** no Chrome, em 375px e 1280px, nos temas claro e escuro.

## 9. Entrega e documentação

- O plano separa tarefas por camada:
  - infraestrutura de testes do backend;
  - motor de regras;
  - **uma tarefa por categoria do catálogo**. A extração e a revisão a partir de `docs/Livro-do-Jogador-*.md` são a maior parte do trabalho, principalmente as mais de 300 magias;
  - API;
  - lista;
  - criação;
  - modo jogo;
  - modo edição.
- **Documentação:**
  - novo `docs/characters-architecture.md` com modelo, catálogo, motor e as decisões desta spec, incluindo a fonte de conteúdo;
  - atualizar `context-plan-app.md` (§2.2, §5 e §8, mais a nota de fonte na §7), `status-sessao.md` e `development.md` (testes do backend).
