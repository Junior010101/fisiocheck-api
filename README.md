# 🩺 FisioCheck API

> **API RESTful para Gestão de Triagens Clínicas e Avaliação Pedagógica em Clínicas-Escola de Fisioterapia.**

O **FisioCheck** é uma plataforma desenvolvida para conectar e otimizar os fluxos de atendimento fisioterapêutico acadêmico. Ela une a experiência clínica real do paciente, a formação prática do estudante de graduação e a supervisão avaliativa do corpo docente através de uma modelagem de dados rica, especializada e orientada à neuroanatomia funcional.

---

## 📖 A História por Trás do FisioCheck: A Jornada Clínica e Pedagógica

A arquitetura do banco de dados e as rotas do FisioCheck foram projetadas para contar e sustentar a história que acontece diariamente nas clínicas-escola de saúde:

```txt
┌─────────────┐       (1) Chegada e Anamnese        ┌─────────────┐
│  Paciente   │ ──────────────────────────────────> │   Triagem   │
└─────────────┘                                     │   Clínica   │
                                                    └──────┬──────┘
┌─────────────┐       (2) Investigação e Conduta           │
│    Aluno    │ ───────────────────────────────────┘       │
└─────────────┘                                            │ (3) Exames Específicos
                                                           ▼
                             ┌─────────────────────────────────────────────┐
                             │  • Esclerótomos  (Dor Referida/Fáscia)     │
                             │  • Miótomos      (Motilidade/Força)        │
                             │  • Dermátomos    (Sensibilidade Cutânea)   │
                             └─────────────────────┬───────────────────────┘
                                                   │
┌─────────────┐       (4) Avaliação e Nota         │
│  Professor  │ <──────────────────────────────────┘
└─────────────┘       (Banca Examinadora)
```

### 1. O Acolhimento do Paciente

A jornada se inicia com o **Paciente**, que procura atendimento com um quadro clínico que requer atenção especializada. No sistema, é registrado um perfil biopsicossocial completo: além de dados demográficos e estilo de vida, mapeiam-se suas queixas primárias, rotina de sono e atividades, histórico de lesões, cirurgias e a cronologia dos sintomas.

### 2. A Atuação do Aluno e a Construção da Triagem

Sob a orientação acadêmica, o **Aluno** assume o caso e realiza a **Triagem Clínica**. Nesse momento, o estudante decompõe e investiga detalhadamente a dor do paciente:

* **Origem e Comportamento**: Tipo de dor, fonte provável, frequência, evolução e duração.
* **Mapeamento Topográfico**: Local exato da manifestação dolorosa e intensidade percebida.
* **Padrões de Dor**: Reconhecimento de múltiplos padrões clínicos associados à patologia.

### 3. A Investigação Neurofuncional Aprofundada

Para fundamentar o diagnóstico fisioterapêutico além do relato superficial, o estudante conduz testes direcionados às estruturas neurológicas e teciduais segmentares da coluna vertebral:

* 🦴 **Exame de Esclerótomos (`exame_esclerotomo`)**: Investiga a inervação das estruturas profundas (ossos, ligamentos, cápsulas e fáscias), mapeando a dor referida profunda correspondente a cada segmento vertebral (`esclerotomos`).
* ⚡ **Exame de Motilidade (`exame_motilidade`)**: Avalia a força e resposta muscular voluntária inervada por raízes motoras específicas (`miotomos`), registrando a escala de contração e regiões testadas.
* ✋ **Exame de Sensibilidade (`exame_sensibilidade`)**: Analisa as respostas táteis, térmicas e dolorosas na área cutânea inervada pelas raízes sensoriais (`dermatomos`), identificando parestesias, hipoestesias ou hiperestesias.

### 4. A Supervisão Docente e a Banca Avaliadora

O atendimento em uma instituição de ensino possui um compromisso duplo: a recuperação do paciente e o aprendizado pedagógico do aluno.
Ao concluir a triagem e os exames, a sessão é submetida à **Banca Avaliadora**. O **Professor** analisa minuciosamente a coerência diagnóstica, a técnica de aplicação dos testes e o plano terapêutico sugerido, atribuindo nota e parecer avaliativo registrado na entidade associativa `banca`.

---

## 🗺️ Modelo Conceitual: Diagrama Entidade-Relacionamento (ER)

O modelo de dados segue rigorosamente a **Notação de Chen**, representando as entidades fortes, os relacionamentos funcionais e as entidades associativas ricas em atributos que refletem essa história:

<p align="center">
  <img src="docs/diagrama%20ER.png" alt="Diagrama Entidade-Relacionamento (Modelo de Chen) - FisioCheck" width="95%" />
</p>

### Dicionário do Diagrama e Relacionamentos

| Relacionamento / Entidade | Tipo / Cardinalidade | Descrição no Fluxo da Aplicação |
| :--- | :---: | :--- |
| **`aluno` — `realiza` — `triagem`** | `1 : N` | Um aluno pode conduzir múltiplas triagens ao longo de seu período clínico; cada triagem pertence a um estudante responsável. |
| **`paciente` — `solicita` — `triagem`** | `1 : N` | Um paciente pode passar por várias triagens (avaliações iniciais e reavaliações periódicas). |
| **`triagem` — `banca` — `professor`** | `M : N` *(Associativa)* | A banca examinadora une triagens e professores. Contém atributos próprios da avaliação acadêmica: `nota` e `avaliado_em`. |
| **`triagem` — `exame_esclerotomo` — `esclerotomos`** | `N : M` *(Associativa)* | Vincula a triagem aos segmentos ósseos e fasciais testados, registrando `dor_referida`, `região` e `observação`. |
| **`triagem` — `exame_motilidade` — `miotomos`** | `N : M` *(Associativa)* | Vincula a triagem às ações musculares segmentares, registrando a `escala` motora, `região` e `observação`. |
| **`triagem` — `exame_sensibilidade` — `dermatomos`** | `N : M` *(Associativa)* | Vincula a triagem às áreas cutâneas testadas, registrando a `alteracao` sensorial detectada, `região` e `observação`. |
| **`triagem_padrao` (`padrão`)** | Atributo Multivalorado | Representado com elipse dupla no diagrama de Chen, permitindo registrar múltiplos padrões de dor identificados em uma mesma triagem. |

---

## 🚀 Tecnologias Utilizadas

* **Node.js** com **Express 5**: Framework web veloz e minimalista para criação de rotas RESTful.
* **MySQL 2**: Driver com suporte nativo a Promises para conexão e transações no banco de dados relacional.
* **Bcryptjs**: Criptografia de senhas para integridade das credenciais de alunos e professores.
* **CORS & Dotenv**: Gestão de cabeçalhos de segurança entre origens e variáveis de ambiente isoladas.
* **Nodemon**: Ferramenta de desenvolvimento para recarregamento dinâmico em tempo de execução.

---

## 📂 Estrutura do Projeto

```text
fisiocheck-api/
├── docs/
│   └── diagrama ER.png         # Diagrama Entidade-Relacionamento no modelo de Chen
├── migrations/                 # Scripts SQL DDL versionados para inicialização do banco
│   ├── 001_create_aluno.sql
│   ├── 002_create_professor.sql
│   ├── 003_create_paciente.sql
│   ├── 004_create_esclerotomos.sql
│   ├── 005_create_miotomos.sql
│   ├── 006_create_dermatomos.sql
│   ├── 007_create_triagem.sql
│   ├── 008_create_triagem_padrao.sql
│   ├── 009_create_banca.sql
│   ├── 010_create_exame_esclerotomo.sql
│   ├── 011_create_exame_motilidade.sql
│   └── 012_create_exame_sensibilidade.sql
├── src/
│   ├── config/
│   │   ├── database.js         # Pool de conexões MySQL
│   │   └── initDatabase.js     # Script de execução e rastreio de migrações
│   ├── routes/                 # Definição e controladores dos endpoints da API
│   │   ├── alunos.js
│   │   ├── professores.js
│   │   ├── pacientes.js
│   │   ├── triagens.js
│   │   ├── bancas.js
│   │   ├── esclerotomos.js
│   │   ├── miotomos.js
│   │   ├── dermatomos.js
│   │   ├── examesEsclerotomo.js
│   │   ├── examesMotilidade.js
│   │   └── examesSensibilidade.js
│   ├── utils/
│   │   ├── criarRotas.js       # Fábrica genérica de rotas CRUD
│   │   └── helpers.js          # Sanitizadores, validadores e tratamento central de erros
│   └── index.js                # Ponto de entrada da aplicação Express
├── package.json
└── README.md
```

---

## 🔌 Principais Endpoints da API

Todas as rotas de dados respondem sob o prefixo `/api`:

| Recurso | Rota Base | Métodos Suportados | Descrição |
| :--- | :--- | :---: | :--- |
| **Status da Aplicação** | `/api/status` | `GET` | Healthcheck do serviço |
| **Status do Banco** | `/api/database` | `GET` | Verificação de conectividade com o MySQL |
| **Pacientes** | `/api/pacientes` | `GET`, `POST`, `PUT`, `DELETE` | Gestão cadastral e histórico biopsicossocial do paciente |
| **Alunos** | `/api/alunos` | `GET`, `POST`, `PUT`, `DELETE` | Cadastro de estudantes com controle de matrícula e senha |
| **Professores** | `/api/professores` | `GET`, `POST`, `PUT`, `DELETE` | Cadastro de docentes avaliadores |
| **Triagens** | `/api/triagens` | `GET`, `POST`, `PUT`, `DELETE` | Registro da avaliação clínica de dor e padrões identificados |
| **Bancas** | `/api/bancas` | `GET`, `POST`, `PUT`, `DELETE` | Lançamento de notas e auditoria docente sobre triagens |
| **Esclerótomos** | `/api/esclerotomos` | `GET`, `POST`, `PUT`, `DELETE` | Tabela de referência anatômica esclerotômica |
| **Miótomos** | `/api/miotomos` | `GET`, `POST`, `PUT`, `DELETE` | Tabela de referência motora e ações musculares |
| **Dermátomos** | `/api/dermatomos` | `GET`, `POST`, `PUT`, `DELETE` | Tabela de referência cutânea sensitiva |
| **Exames Esclerótomos** | `/api/exames-esclerotomo` | `GET`, `POST`, `PUT`, `DELETE` | Registros de dores referidas vinculados à triagem |
| **Exames Motilidade** | `/api/exames-motilidade` | `GET`, `POST`, `PUT`, `DELETE` | Registros de escalas motoras vinculados à triagem |
| **Exames Sensibilidade** | `/api/exames-sensibilidade` | `GET`, `POST`, `PUT`, `DELETE` | Registros de alterações sensoriais vinculados à triagem |

---

## 🛠️ Como Executar o Projeto

### Pré-requisitos

* [Node.js](https://nodejs.org/) (versão 18+ recomendada)
* [MySQL](https://www.mysql.com/) ativo localmente ou em contêiner Docker

### 1. Clonar o repositório e instalar as dependências

```bash
git clone https://github.com/Junior010101/fisiocheck-api.git
cd fisiocheck-api
npm install
```

### 2. Configurar as variáveis de ambiente

Crie ou edite o arquivo `.env` na raiz do projeto:

```env
DB_HOST=localhost
PORT=3306
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=FisioCheck
API_PORT=3000
```

### 3. Criar a base de dados e rodar as migrações

Execute o utilitário automatizado de inicialização para criar o banco de dados e aplicar os 12 scripts de migração DDL:

```bash
npm run db:init
```

### 4. Iniciar a API

* **Ambiente de Desenvolvimento** (com auto-reload via Nodemon):

  ```bash
  npm run dev
  ```

* **Ambiente de Produção**:

  ```bash
  npm start
  ```

A API estará disponível em `http://localhost:3000`. Você pode verificar a integridade acessando `http://localhost:3000/api/status`.
