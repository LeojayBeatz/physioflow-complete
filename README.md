# PhysioFlow - Plataforma B2B2C de Prescrição de Exercícios

![PhysioFlow](https://img.shields.io/badge/Status-Active-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)

**PhysioFlow** é uma plataforma SaaS completa que conecta fisioterapeutas e pacientes, permitindo prescrição digital de rotinas de exercícios, acompanhamento de progresso e feedback de dor em tempo real.

## 🏗️ Arquitetura

```
PhysioFlow/
├── backend/                    # Schema PostgreSQL + SQL Scripts
├── web-dashboard/              # Next.js Admin Dashboard (Fisioterapeutas)
├── mobile-app/                 # Flutter Patient App
├── docs/                       # Documentação completa
└── README.md
```

## 🎯 Funcionalidades

### Para Fisioterapeutas (Web Dashboard)
- ✅ Autenticação com Supabase
- ✅ Dashboard com estatísticas de pacientes
- ✅ Gerenciamento de pacientes vinculados
- ✅ Biblioteca de exercícios (públicos e customizados)
- ✅ Construtor visual de rotinas
- ✅ Monitoramento de feedback de dor

### Para Pacientes (Mobile App - Flutter)
- ✅ Login/Registro com Supabase Auth
- ✅ Visualização de rotinas prescritas
- ✅ Player de exercícios com instruções
- ✅ Feedback de dor (0-10 escala)
- ✅ Dark mode por padrão
- ✅ Histórico de treinos

## 🛠️ Stack Tecnológico

| Componente | Tecnologia |
| :--- | :--- |
| **Backend** | PostgreSQL + Supabase + Row Level Security |
| **Web Admin** | Next.js 14 + React 19 + TailwindCSS 4 + Supabase JS |
| **Mobile** | Flutter 3.0+ + Supabase Flutter SDK |
| **Autenticação** | Supabase Auth (Email/Password) |
| **Database** | PostgreSQL (Supabase) |
| **Storage** | Supabase Storage |

## 📋 Pré-requisitos

- Node.js 18+
- Flutter 3.0+
- Conta Supabase (gratuita)
- Git

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
# Executar script SQL no Supabase SQL Editor
cat physioflow_schema.sql
```

### 2. Web Dashboard

```bash
cd web-dashboard
npm install
npm run dev
# Acesso: http://localhost:3000
```

### 3. Mobile App (Flutter)

```bash
cd mobile-app
flutter pub get
flutter run -d chrome  # ou emulador
```

## 📚 Documentação

- [Backend Schema](./backend/README.md) - Estrutura do banco de dados
- [Web Dashboard Setup](./web-dashboard/README.md) - Guia de desenvolvimento
- [Flutter App Setup](./mobile-app/SETUP_GUIDE.md) - Guia completo do app mobile
- [API Reference](./docs/API.md) - Endpoints e integração

## 🔐 Segurança

- ✅ Row Level Security (RLS) em todas as tabelas
- ✅ Autenticação via Supabase Auth
- ✅ Criptografia de dados em trânsito (HTTPS)
- ✅ Validação de inputs no frontend e backend
- ✅ Tokens JWT para autenticação

## 📊 Estrutura do Banco de Dados

```sql
-- Tabelas principais
- profiles          (Usuários: Fisioterapeutas + Pacientes)
- exercises         (Biblioteca de exercícios)
- relationships     (Vínculo Terapeuta-Paciente)
- routines          (Prescrições de rotinas)
- pain_logs         (Feedback de dor)
```

## 🎨 Design System

- **Paleta de Cores:** Teal primário (#0D9488), Cinza neutro, Vermelho para alertas
- **Tipografia:** Inter (Web), Google Sans (Mobile)
- **Modo:** Dark mode por padrão (melhor para saúde ocular)
- **Responsividade:** Mobile-first, desktop-optimized

## 📱 Fluxo do Usuário

### Fisioterapeuta
1. Login → 2. Dashboard → 3. Selecionar Paciente → 4. Criar Rotina → 5. Monitorar Feedback

### Paciente
1. Registro → 2. Home (Rotinas) → 3. Executar Exercício → 4. Registrar Dor → 5. Histórico

## 🧪 Testes

```bash
# Web Dashboard
cd web-dashboard
npm run test

# Flutter App
cd mobile-app
flutter test
```

## 🚢 Deployment

### Web Dashboard
```bash
cd web-dashboard
npm run build
# Deploy em Vercel, Netlify ou seu servidor
```

### Mobile App
```bash
# Android
flutter build apk --release

# iOS
flutter build ios --release

# Web
flutter build web --release
```

## 📝 Variáveis de Ambiente

### Web Dashboard (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima
```

### Mobile App (.env)
```
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua_chave_anonima
```

## 🤝 Contribuindo

1. Fork o repositório
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

**Leonardo Medeiros** - [@LeojayBeatz](https://github.com/LeojayBeatz)

## 📞 Suporte

Para suporte, abra uma issue no repositório ou entre em contato através do email.

## 🙏 Agradecimentos

- Supabase pela excelente plataforma backend
- Flutter pela framework mobile
- Next.js pela framework web
- Comunidade open source

---

**Desenvolvido com ❤️ para transformar a fisioterapia digital**
