# PhysioFlow Backend - PostgreSQL Schema

Estrutura completa do banco de dados PostgreSQL para o PhysioFlow, com Row Level Security (RLS) policies e triggers de automação.

## 📋 Conteúdo

- `physioflow_schema.sql` - Schema completo com tabelas, enums, triggers e RLS policies
- `fix_trigger.sql` - Script para corrigir/atualizar o trigger de criação de perfil
- `INTEGRATION_GUIDE.md` - Guia de integração com Flutter e Next.js

## 🚀 Setup Rápido

### 1. Criar Projeto Supabase

1. Acesse [app.supabase.com](https://app.supabase.com)
2. Clique em "New Project"
3. Preencha os dados e crie o projeto

### 2. Executar Schema SQL

1. No painel Supabase, navegue até **SQL Editor**
2. Clique em **New Query**
3. Cole o conteúdo de `physioflow_schema.sql`
4. Clique em **Run**

### 3. Verificar Tabelas

```sql
-- Listar todas as tabelas criadas
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- Resultado esperado:
-- profiles
-- exercises
-- relationships
-- routines
-- pain_logs
```

## 📊 Estrutura do Banco

### ENUM: user_role
```sql
CREATE TYPE user_role AS ENUM ('therapist', 'patient');
```

### TABLE: profiles
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT,
  role user_role DEFAULT 'patient',
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### TABLE: exercises
```sql
CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  category TEXT,
  owner_id UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### TABLE: relationships
```sql
CREATE TABLE relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL REFERENCES profiles(id),
  patient_id UUID NOT NULL REFERENCES profiles(id),
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### TABLE: routines
```sql
CREATE TABLE routines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL REFERENCES profiles(id),
  patient_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  data_json JSONB,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### TABLE: pain_logs
```sql
CREATE TABLE pain_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES profiles(id),
  routine_id UUID NOT NULL REFERENCES routines(id),
  pain_level INT CHECK (pain_level >= 0 AND pain_level <= 10),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

## 🔐 Row Level Security (RLS)

### profiles
- Usuários podem ler seu próprio perfil

### exercises
- Exercícios públicos (owner_id IS NULL) são legíveis por todos
- Terapeutas podem CRUD seus próprios exercícios

### relationships
- Terapeutas podem ler/escrever suas conexões
- Pacientes podem ler suas próprias conexões

### routines
- Terapeutas podem CRUD rotinas de seus pacientes vinculados
- Pacientes podem ler suas próprias rotinas

### pain_logs
- Pacientes podem inserir/ler seus próprios logs
- Terapeutas podem ler logs de seus pacientes vinculados

## 🔄 Triggers

### on_auth_user_created
Cria automaticamente um perfil em `public.profiles` quando um novo usuário se registra via Supabase Auth.

```sql
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

## 🛠️ Troubleshooting

### Erro: "Database error saving new user"

Execute o script `fix_trigger.sql` para corrigir o trigger:

```bash
# No SQL Editor do Supabase
cat fix_trigger.sql
```

### RLS Policy não funciona

1. Verifique se RLS está habilitado: `ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;`
2. Verifique se as policies estão criadas: `SELECT * FROM pg_policies;`
3. Teste com `EXPLAIN` para ver o plano de execução

### Usuário não consegue fazer login

1. Verifique se o email foi confirmado (se necessário)
2. Verifique se o perfil foi criado em `profiles`
3. Verifique as RLS policies de `profiles`

## 📚 Referências

- [Supabase Docs](https://supabase.com/docs)
- [PostgreSQL RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [Supabase Auth](https://supabase.com/docs/guides/auth)

## 📝 Notas

- Todas as tabelas têm `created_at` com timestamp automático
- UUIDs são gerados automaticamente com `gen_random_uuid()`
- RLS está habilitado em todas as tabelas
- Triggers automáticos criam perfis ao registrar

---

**Desenvolvido para PhysioFlow - Plataforma de Prescrição de Exercícios**
