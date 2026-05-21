# HeroClass

Plataforma de missões educacionais gamificadas para ensino fundamental. O produto combina progressão visual, regras de gamificação, adaptação de dificuldade e apoio de IA para transformar conteúdo escolar em jornadas curtas, claras e motivadoras.

## Sumário

- [Visão do produto](#visão-do-produto)
- [Funcionalidades atuais](#funcionalidades-atuais)
- [Stack utilizada](#stack-utilizada)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Arquitetura do sistema](#arquitetura-do-sistema)
- [Banco de dados](#banco-de-dados)
- [Como rodar localmente](#como-rodar-localmente)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Fluxo do usuário](#fluxo-do-usuário)
- [Roadmap do produto](#roadmap-do-produto)
- [Padrões de código](#padrões-de-código)
- [Direção visual](#direção-visual)
- [Regras importantes do projeto](#regras-importantes-do-projeto)
- [Melhorias futuras recomendadas](#melhorias-futuras-recomendadas)

## Visão do produto

### O que é o HeroClass

HeroClass é um sistema web que organiza aprendizagem em formato de missão. Em vez de tarefas lineares ou telas com aparência de ERP escolar, o aluno entra em uma trilha com fases, checkpoints, XP, energia, moedas, badges e feedback imediato. O professor acompanha a operação da turma em um painel compacto, com leitura rápida de progresso, risco e desempenho por missão.

### Problema que resolve

O projeto ataca um problema recorrente no ensino fundamental:

- baixa atenção sustentada em atividades tradicionais
- dificuldade de transformar progresso pedagógico em algo visível para a criança
- pouco feedback operacional para o professor durante a execução da turma
- experiências digitais escolares que parecem burocráticas, lentas ou punitivas

### Público-alvo

- escolas de ensino fundamental
- coordenações pedagógicas que querem acompanhar engajamento e progresso
- professores que precisam lançar missões e interpretar sinais de dificuldade rapidamente
- alunos que respondem melhor a progressão visual, metas curtas e reforço imediato

### Diferenciais

- interface pensada como produto educacional premium e gamificado
- autenticação simples com separação clara entre professor e aluno
- progressão por missão, desafio, XP, moedas, energia e badges
- adaptação de dificuldade por tema baseada em regras previsíveis
- geração assistida de missões com IA, com fallback local quando não há chave
- arquitetura modular pronta para evoluir para analytics, multiplayer e mobile

## Funcionalidades atuais

### Painel do professor

- dashboard operacional em `/teacher`
- visão rápida de total de alunos, missões ativas, progresso médio e alunos com dificuldade
- ranking consolidado da turma
- leitura de risco e intervenção em menos de 10 segundos

### Turmas

- listagem de turmas em `/teacher/classrooms`
- visualização de alunos por turma
- progresso por aluno
- indicadores de avanço e dificuldade

### Missões

- listagem de missões em `/teacher/missions`
- criação manual de missão
- visualização de desafios por missão
- geração de missão com IA em `/teacher/missions/create-ai`
- revisão e edição antes de salvar/publicar

### Relatórios

- painel em `/teacher/reports`
- alunos com baixo desempenho
- tópicos com maior atrito
- sinais de intervenção pedagógica
- recomendações simples baseadas no estado real da turma

### Painel do aluno

- home em `/student` com avatar, nível, XP, energia, moedas e progresso semanal
- mapa de missões com fases desbloqueadas e bloqueadas
- missão ativa com narrativa, fases, recompensas e chamada clara para continuar

### Desafios e progresso

- tela de desafio com pergunta e alternativas
- feedback imediato de acerto/erro
- explicação simples e encorajadora
- registro de tentativa no banco
- persistência de XP, moedas, energia e progresso da missão

### Gamificação

- níveis com títulos: `Novato`, `Explorador`, `Mestre`, `Guardião`, `Cientista Supremo`
- energia com recarga por tempo e recuperação por revisão
- moedas para desbloqueio de recompensas
- conquistas e badges
- histórico de eventos em `XPTransaction`

### Adaptação de dificuldade

- cálculo por tema de taxa de acerto, tempo médio de resposta, sequência de erros e faixa de domínio
- reforço quando há risco
- bônus quando há domínio
- explicações mais simples e desbloqueio de desafio adaptativo

### IA

- endpoint `/api/ai/generate-mission`
- uso de `OPENAI_API_KEY` quando disponível
- fallback local seguro quando a chave não existe ou a chamada falha
- linguagem orientada ao ensino fundamental

## Stack utilizada

### Core

- `Next.js 15` com `App Router`
- `React 19`
- `TypeScript`

### Frontend

- `Tailwind CSS`
- `Framer Motion`
- `Lucide React`
- utilitários de composição com `clsx` e `tailwind-merge`

### Backend e dados

- `Prisma ORM`
- `PostgreSQL`
- `Zod` para validação de payloads

### Autenticação e segurança

- `JWT` assinado com `jose`
- cookie HTTP-only (`eduquest_session`)
- middleware por role para `/teacher` e `/student`
- hash de senha com `bcryptjs`

### Ferramentas de desenvolvimento

- `Prisma Client`
- `tsx` para seed
- `ESLint`
- `PostCSS`

## Estrutura de pastas

```text
.
├── app/
│   ├── api/
│   ├── login/
│   ├── student/
│   ├── teacher/
│   ├── globals.css
│   └── layout.tsx
├── components/
├── lib/
├── prisma/
├── middleware.ts
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

### `app/`

Camada principal do Next.js App Router.

- páginas públicas como landing e login
- áreas protegidas de professor e aluno
- layouts específicos por contexto
- route handlers em `app/api/*` para autenticação, IA, submissão de desafios e unlock de recompensas

### `components/`

Componentes de UI reutilizáveis.

- shells de professor e aluno
- navegações por contexto
- mapa de missões
- player de desafios
- formulários de missão manual e missão com IA
- barras de progresso, avatar e ações de recompensa

### `lib/`

Centro da lógica de domínio e infraestrutura.

- `auth.ts`, `jwt.ts`, `auth-config.ts`: sessão, cookie e verificação de token
- `prisma.ts`: cliente Prisma
- `teacher-data.ts` e `student-data.ts`: montagem dos workspaces consumidos pelas páginas
- `mission-service.ts`: criação e persistência de missões
- `ai-mission.ts`: geração assistida de missão com fallback local
- `gamification.ts`: regras de XP, energia, streak, badges e recompensas
- `adaptive-learning.ts`: regras de domínio, risco, dificuldade e desafios adaptativos
- `adaptive-explanations.ts`: explicações alternativas quando IA está disponível

### `prisma/`

Camada de dados relacional.

- `schema.prisma`: modelos e enums do sistema
- `seed.ts`: população inicial com escola, professor, turma, alunos, missão, catálogo de recompensas e conquistas

### `services/`

Não existe uma pasta `services/` no estado atual do projeto. Hoje, as regras de serviço estão centralizadas em `lib/`, especialmente em:

- `lib/mission-service.ts`
- `lib/gamification.ts`
- `lib/adaptive-learning.ts`
- `lib/ai-mission.ts`

### `middleware.ts`

Responsável pela proteção de rotas por role:

- redireciona usuários não autenticados para `/login`
- impede que aluno entre em `/teacher`
- impede que professor entre em `/student`

## Arquitetura do sistema

### Visão geral

HeroClass segue uma arquitetura full-stack dentro do próprio Next.js:

1. o frontend em `app/` renderiza páginas server-side e client components
2. ações e interações disparam chamadas para `app/api/*` ou server actions
3. a camada `lib/*` concentra regras de autenticação, dados, missões, gamificação e adaptação
4. o Prisma acessa PostgreSQL
5. o middleware garante acesso por papel antes do carregamento das áreas protegidas

### Fluxo frontend/backend

- páginas do professor e aluno usam `getSession()` para identificar o usuário
- workspaces são montados por `getTeacherWorkspace()` e `getStudentWorkspace()`
- mutações como login, responder desafio, desbloquear recompensa e salvar missão passam por route handlers ou server actions
- payloads são validados com `Zod` antes de persistência

### Autenticação

- login via `/api/auth/login`
- senha validada com `bcryptjs`
- token JWT assinado em `lib/auth.ts`
- sessão armazenada em cookie HTTP-only `eduquest_session`
- middleware lê o cookie e verifica a role antes de liberar `/teacher/*` e `/student/*`

### Banco

- PostgreSQL como fonte de verdade
- Prisma como camada ORM e definição de schema
- seed fornece um ambiente demo consistente para desenvolvimento

### Regras de acesso

- `TEACHER` acessa apenas a área do professor
- `STUDENT` acessa apenas a área do aluno
- validação é feita em dois pontos:
  - middleware de rota
  - checagem de sessão dentro das páginas/layouts

### Fluxo de missão

1. professor cria missão manualmente ou via IA
2. missão é associada a uma turma
3. aluno entra no mapa e abre a missão ativa
4. cada desafio pode gerar tentativa, XP, moedas e mudança de energia
5. o progresso da missão é atualizado em `StudentMissionProgress`
6. desafios adaptativos podem ser criados a partir do desempenho por tema

### Fluxo de XP

1. o aluno responde um desafio
2. `lib/gamification.ts` calcula XP, moedas, streak, energia e conquistas
3. a tentativa é registrada em `ChallengeAttempt`
4. o saldo total do aluno é atualizado em `StudentProfile`
5. eventos de XP são registrados em `XPTransaction`
6. a UI reflete imediatamente ganhos, badges e próximos passos

## Banco de dados

### Principais entidades

#### `User`

Identidade base da aplicação.

- dados de autenticação
- role (`TEACHER` ou `STUDENT`)
- vínculo com escola

#### `School`

Unidade escolar dona dos usuários, turmas e missões.

#### `Classroom`

Turma vinculada a uma escola e a um professor.

#### `TeacherProfile`

Perfil do professor com metadados e relação com turmas e missões autoradas.

#### `StudentProfile`

Perfil gamificado do aluno.

- codename
- nível
- XP total
- energia
- moedas
- streak
- avatar

#### `Mission`

Trilha pedagógica principal.

- título
- disciplina
- narrativa
- status
- recompensa total de XP
- vínculo com escola, turma e professor

#### `Challenge`

Etapa jogável da missão.

- prompt
- alternativas
- resposta correta
- explicação
- moedas e XP por desafio
- tipo (`QUIZ`, `PUZZLE`, `OPEN_RESPONSE`)
- suporte a desafio base, reforço e bônus

#### `StudentMissionProgress`

Estado do aluno dentro da missão.

- percentual
- estágio atual
- checkpoint
- conclusão

#### `XPTransaction`

Histórico de eventos de XP.

- origem (`MISSION`, `CHALLENGE`, `BONUS`, `STREAK`)
- label
- valor
- data

#### `ChallengeAttempt`

Registro granular de tentativas.

- resposta selecionada
- acerto/erro
- XP e moedas ganhos
- tempo de resposta
- streak de erro
- revisão concluída

#### `StudentTopicMastery`

Modelo de domínio por tema para adaptação.

- taxa de acerto acumulada
- streaks
- tempo médio
- faixa de domínio
- dificuldade atual

#### `RewardCatalog`

Catálogo global de recompensas desbloqueáveis.

#### `InventoryItem`

Item efetivamente possuído por um aluno.

#### `AchievementDefinition`

Definição de conquista disponível no produto.

#### `StudentAchievement`

Conquista já liberada por um aluno.

## Como rodar localmente

### Pré-requisitos

- Node.js 20+
- npm
- PostgreSQL disponível localmente ou remotamente

### Instalação

```bash
npm install
```

### Configuração de ambiente

1. copie `.env.example` para `.env`
2. ajuste `DATABASE_URL`
3. defina `JWT_SECRET`
4. opcionalmente configure `OPENAI_API_KEY`

### Prisma

Gerar client:

```bash
npm run prisma:generate
```

Aplicar schema no banco:

```bash
npm run db:push
```

Popular com seed:

```bash
npm run db:seed
```

### Ambiente de desenvolvimento

```bash
npm run dev
```

Aplicação padrão:

- landing: `http://localhost:3000`
- login: `http://localhost:3000/login`

### Build de produção

```bash
npm run build
npm run start
```

### Credenciais demo do seed

Professor:

- e-mail: `professor@HeroClass.school`
- senha: `demo123456`

Alunos:

- exemplos: `alice@HeroClass.school`, `bruno@HeroClass.school`, `clara@HeroClass.school`
- senha: `demo123456`

## Variáveis de ambiente

As variáveis documentadas atualmente no projeto são:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/HeroClass"
JWT_SECRET="change-this-secret"
OPENAI_API_KEY=""
OPENAI_MODEL="gpt-4.1-mini"
```

### `DATABASE_URL`

String de conexão do PostgreSQL usada pelo Prisma.

### `JWT_SECRET`

Segredo para assinatura e verificação dos tokens de sessão.

### `OPENAI_API_KEY`

Chave opcional para geração de missão e explicações alternativas com IA. Se estiver vazia, o app usa fallback local.

### `OPENAI_MODEL`

Modelo usado nas chamadas de IA. O valor de exemplo atual é `gpt-4.1-mini`.

## Fluxo do usuário

### Professor

1. entra em `/login`
2. autentica com perfil `TEACHER`
3. acessa `/teacher`
4. consulta indicadores de turma, ranking e risco
5. navega para turmas ou missões
6. cria missão manualmente ou via IA
7. publica a missão para a turma
8. acompanha progresso e sinais de intervenção

### Aluno

1. entra em `/login`
2. autentica com perfil `STUDENT`
3. acessa `/student`
4. vê avatar, nível, energia, moedas e missão ativa
5. entra no mapa e abre a fase disponível
6. responde desafios
7. recebe feedback, XP, moedas e possível badge
8. sobe no ranking, avança na missão e desbloqueia itens

## Roadmap do produto

Itens coerentes com a direção atual do projeto:

- IA adaptativa mais profunda para explicações e montagem de trilhas
- multiplayer leve entre alunos e turmas
- eventos sazonais, boss fights e campanhas temáticas
- aplicativo mobile dedicado
- analytics pedagógico avançado
- marketplace de missões por disciplina, série e habilidade

## Padrões de código

### Serviços e regras de domínio

- evitar espalhar regra de negócio dentro de componentes
- concentrar fluxos de missão, gamificação e adaptação em `lib/`
- tratar `lib/mission-service.ts`, `lib/gamification.ts` e `lib/adaptive-learning.ts` como núcleo de domínio

### Modularização

- páginas montam tela e composição
- `components/` cuida de UI reutilizável
- `lib/` concentra dados, autenticação e lógica
- `app/api/*` expõe mutações e integrações

### Separação de responsabilidades

- componentes não devem decidir regra de XP
- autenticação deve permanecer encapsulada em helpers e middleware
- persistência deve passar por Prisma e validação com `Zod`
- fallback de IA não deve quebrar o fluxo principal

## Direção visual

O produto segue uma identidade resumida como:

**Duolingo + Roblox + Nintendo + IA futurista leve**

Na prática, isso significa:

- cores vivas com leitura alta
- cards arredondados e superfícies com profundidade
- trilhas, mapas, checkpoints e sensação de progressão
- badges, barras de XP e status sempre visíveis
- microinterações com `Framer Motion`
- visual mobile-first
- nada de neon excessivo ou aparência de dashboard corporativo cinza

## Regras importantes do projeto

- não parecer ERP escolar antigo
- manter experiência mobile-first
- priorizar sensação de jogo e progresso
- entregar feedback visual rápido a cada ação importante
- preservar clareza pedagógica mesmo em UI mais lúdica
- não depender de IA para fluxos críticos

## Melhorias futuras recomendadas

- adicionar testes automatizados para gamificação, autenticação e adaptação
- introduzir migrations versionadas além de `db push` para ambientes produtivos
- criar observabilidade para eventos de missão, resposta e retenção
- separar formalmente uma camada `services/` se o domínio crescer além de `lib/`
- adicionar autorização mais granular por escola/turma em todas as mutações
- evoluir relatórios com séries históricas e comparação entre missões
- adicionar CMS interno ou catálogo curado de templates pedagógicos

---

HeroClass já entrega uma base funcional de produto, não apenas um protótipo de telas. A combinação atual de App Router, Prisma, JWT, gamificação e geração assistida de missões cria uma plataforma pronta para iteração rápida em produto, operação escolar e apresentação estratégica.
