# PhysioFlow - Therapist Dashboard (Web)

Dashboard administrativo para fisioterapeutas gerenciarem pacientes, exercícios e rotinas prescritas.

## 🎯 Funcionalidades

- ✅ Autenticação com Supabase (Email/Password + Sign Up)
- ✅ Dashboard com estatísticas (pacientes totais, alertas de dor)
- ✅ Gerenciamento de pacientes vinculados
- ✅ Biblioteca de exercícios (públicos e customizados)
- ✅ Construtor de rotinas com seleção de exercícios
- ✅ Design Medical Minimalism (Teal/Cinza)
- ✅ Responsivo para mobile e desktop

## 🛠️ Stack

- **Framework:** Next.js 14 (App Router)
- **UI:** TailwindCSS 4 + shadcn/ui
- **Icons:** Lucide React
- **Backend:** Supabase (PostgreSQL + Auth)
- **State:** React Context + Hooks

## 📋 Pré-requisitos

- Node.js 18+
- npm ou pnpm
- Conta Supabase com projeto criado

## 🚀 Setup Rápido

### 1. Instalar Dependências

```bash
npm install
# ou
pnpm install
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```bash
cp .env.example .env.local
```

Edite `.env.local` com suas credenciais Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima
```

### 3. Executar Servidor de Desenvolvimento

```bash
npm run dev
# ou
pnpm dev
```

Acesse http://localhost:3000

## 📁 Estrutura do Projeto

```
web-dashboard/
├── client/
│   ├── public/              # Assets estáticos
│   ├── src/
│   │   ├── pages/           # Páginas (Login, Dashboard, Exercises, etc)
│   │   ├── components/      # Componentes reutilizáveis
│   │   ├── contexts/        # React Contexts
│   │   ├── hooks/           # Custom hooks
│   │   ├── lib/             # Utilitários (supabaseClient.ts)
│   │   ├── App.tsx          # Routing principal
│   │   ├── main.tsx         # Entry point
│   │   └── index.css        # Estilos globais + tema
│   └── index.html
├── server/                  # Backend (Express)
├── package.json
├── .env.example
└── README.md
```

## 🔐 Autenticação

### Login

```typescript
const { error } = await supabase.auth.signInWithPassword({
  email: "therapist@example.com",
  password: "password123"
});
```

### Sign Up

```typescript
const { data, error } = await supabase.auth.signUp({
  email: "therapist@example.com",
  password: "password123",
  options: {
    data: {
      full_name: "Dr. João Silva",
      role: "therapist"
    }
  }
});
```

## 📊 Páginas Principais

### `/login`
Tela de autenticação com suporte a Login e Sign Up.

**Features:**
- Email/Password authentication
- Toggle entre Login e Sign Up
- Validação de campos
- Notificações de erro/sucesso

### `/dashboard`
Dashboard principal com estatísticas e lista de pacientes.

**Components:**
- Stats cards (Total de Pacientes, Alertas de Dor)
- Tabela de pacientes
- Modal para convidar pacientes
- Pull-to-refresh

### `/exercises`
Biblioteca de exercícios com filtro público/privado.

**Features:**
- Listar exercícios do terapeuta
- Listar exercícios públicos
- Formulário para criar novo exercício
- Filtro por categoria

### `/patients/[id]`
Detalhes do paciente e construtor de rotinas.

**Features:**
- Informações do paciente
- Histórico de rotinas
- Construtor visual de rotinas
- Seleção de exercícios
- Definição de séries/reps

## 🎨 Design System

### Paleta de Cores (Medical Minimalism)

```css
--primary: #0D9488;           /* Teal */
--primary-dark: #0D7377;      /* Teal escuro */
--bg-dark: #0F172A;           /* Fundo escuro */
--bg-card: #1E293B;           /* Card background */
--border: #334155;            /* Bordas */
--text-light: #E2E8F0;        /* Texto claro */
--text-muted: #A1A5B0;        /* Texto muted */
--success: #10B981;           /* Verde */
--warning: #F59E0B;           /* Amarelo */
--danger: #EF4444;            /* Vermelho */
```

### Tipografia

- **Títulos:** Bold, 24-32px
- **Corpo:** Normal, 14-16px
- **Muted:** Cinza, 12-14px

## 🔄 Fluxo de Dados

```
Login → Dashboard → Selecionar Paciente → Criar Rotina → Salvar em Supabase
                                                              ↓
                                                    Paciente recebe notificação
```

## 🧪 Testes

```bash
npm run test
```

## 🚢 Build para Produção

```bash
npm run build
npm start
```

## 📝 Variáveis de Ambiente

| Variável | Descrição |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anônima do Supabase |
| `VITE_APP_TITLE` | Título da aplicação |
| `VITE_APP_LOGO` | URL do logo |

## 🐛 Troubleshooting

### Erro: "Missing Supabase environment variables"

**Solução:** Verifique se `.env.local` contém as variáveis corretas.

### Usuário não consegue fazer login

**Solução:** 
1. Verifique se o email foi confirmado (se necessário no Supabase)
2. Verifique se o usuário existe em `auth.users`
3. Verifique as RLS policies

### Rotinas não carregam

**Solução:**
1. Verifique se há rotinas no Supabase com `therapist_id` = seu ID
2. Verifique as RLS policies de `routines`
3. Verifique os logs do navegador (F12)

## 📚 Referências

- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [TailwindCSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)

## 🤝 Contribuindo

1. Fork o repositório
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit (`git commit -m 'Add nova feature'`)
4. Push (`git push origin feature/nova-feature`)
5. Abra um Pull Request

---

**Desenvolvido com ❤️ para PhysioFlow**
