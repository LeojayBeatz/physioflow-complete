# PhysioFlow Patient App - Flutter Setup & Execution Guide

## Overview

O **PhysioFlow Patient App** é uma aplicação mobile desenvolvida em **Flutter** que permite aos pacientes acessar suas rotinas prescritas por fisioterapeutas, executar exercícios com instruções detalhadas e fornecer feedback sobre dor após cada sessão.

## Architecture

### Design Philosophy: Dark Mode + High Contrast

A interface segue princípios de **acessibilidade e usabilidade em contexto médico**, com:

- **Dark Mode por padrão** - Reduz fadiga ocular e economiza bateria
- **Contraste alto** - Botões e elementos críticos em Teal (`#0D9488`)
- **Tipografia clara** - Hierarquia visual forte
- **Feedback imediato** - Notificações e validações em tempo real

### Tech Stack

| Camada | Tecnologia |
| :--- | :--- |
| **Framework** | Flutter 3.0+ |
| **Backend** | Supabase (PostgreSQL + Auth) |
| **State Management** | Provider 6.0 |
| **UI Components** | Material 3 |
| **Icons** | Lucide Flutter |
| **Environment** | flutter_dotenv 5.1 |

## File Structure

```
physioflow_patient_app/
├── lib/
│   ├── main.dart                    # App initialization & routing
│   ├── screens/
│   │   ├── login_screen.dart        # Authentication (Login/Sign Up)
│   │   ├── home_screen.dart         # Daily plan & routine list
│   │   └── routine_screen.dart      # Exercise player & pain feedback
│   ├── models/
│   │   ├── routine.dart             # Routine model
│   │   └── exercise.dart            # Exercise model
│   └── services/
│       └── supabase_service.dart    # Supabase client wrapper
├── assets/
│   └── fonts/                       # Google Fonts
├── pubspec.yaml                     # Dependencies
├── .env                             # Environment variables
└── README.md
```

## Prerequisites

Antes de iniciar, certifique-se de ter:

1. **Flutter SDK 3.0+** instalado ([flutter.dev](https://flutter.dev))
2. **Dart SDK** (incluído no Flutter)
3. **Projeto Supabase** criado com schema do PhysioFlow
4. **Emulador Android/iOS** ou **Chrome** para teste web

### Verificar Instalação

```bash
flutter --version
dart --version
flutter doctor
```

## Setup Instructions

### 1. Clonar ou Criar Projeto Flutter

```bash
flutter create physioflow_patient_app
cd physioflow_patient_app
```

### 2. Copiar Arquivos

Copie os arquivos fornecidos para as pastas correspondentes:

```
lib/
├── main.dart                    # Copiar main.dart
├── screens/
│   ├── login_screen.dart        # Copiar login_screen.dart
│   ├── home_screen.dart         # Copiar home_screen.dart
│   └── routine_screen.dart      # Copiar routine_screen.dart
```

### 3. Atualizar pubspec.yaml

Substitua o conteúdo de `pubspec.yaml` pelo arquivo fornecido ou adicione as dependências:

```yaml
dependencies:
  flutter:
    sdk: flutter
  supabase_flutter: ^1.10.0
  provider: ^6.0.0
  flutter_dotenv: ^5.1.0
  lucide_flutter: ^0.263.1
  google_fonts: ^6.1.0
  http: ^1.1.0
  intl: ^0.19.0
```

### 4. Instalar Dependências

```bash
flutter pub get
```

### 5. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```bash
SUPABASE_URL=https://xxzglouqqcazqcxazpep.supabase.co
SUPABASE_ANON_KEY=sb_publishable_ExjcnUV7CXcdBZ1otWdeSg_LVi7XwIJ
```

**Nota:** Use as mesmas credenciais do seu projeto Supabase do dashboard web.

### 6. Executar o App

#### Opção 1: Chrome (Desenvolvimento Rápido)

```bash
flutter run -d chrome
```

O app abrirá em `http://localhost:54321` no Chrome.

#### Opção 2: Emulador Android

```bash
# Listar emuladores disponíveis
flutter emulators

# Iniciar emulador
flutter emulators --launch <emulator_name>

# Executar app
flutter run -d emulator-5554
```

#### Opção 3: Emulador iOS (macOS apenas)

```bash
# Listar simuladores
xcrun simctl list devices

# Executar app
flutter run -d <simulator_id>
```

## Screens & Features

### 1. **Login Screen** (`/`)

Tela de autenticação com suporte a Login e Sign Up.

**Componentes:**
- Campo de Email
- Campo de Senha
- Campo de Nome Completo (Sign Up apenas)
- Botão "Entrar" / "Criar Conta"
- Toggle entre Login e Sign Up

**Funcionalidades:**
- Autenticação via `supabase.auth.signInWithPassword()`
- Registro via `supabase.auth.signUp()`
- Validação de campos
- Notificações de erro/sucesso
- Auto-redirecionamento para Home após login

### 2. **Home Screen** (`/home`)

Painel principal com lista de rotinas prescritas.

**Componentes:**
- Mensagem de boas-vindas personalizada
- Lista de rotinas ativas
- Card para cada rotina com título e número de exercícios
- Botão de logout
- Pull-to-refresh

**Funcionalidades:**
- Fetch automático de rotinas do paciente
- Exibição de nome do usuário
- Estado vazio com mensagem informativa
- Carregamento com spinner
- Navegação para tela de execução

### 3. **Routine Screen** (`/routine/:id`)

Player de exercícios com feedback de dor.

**Componentes:**
- Indicador de progresso (ex: 1/5)
- Barra de progresso visual
- Título do exercício
- Detalhes (séries, repetições)
- Botão de vídeo (link)
- Instruções de execução
- Botões de navegação (Anterior/Próximo/Concluir)

**Funcionalidades:**
- Navegação entre exercícios
- Modal de feedback de dor (0-10 escala)
- Slider interativo com cores (verde/amarelo/vermelho)
- Salvamento em `pain_logs` table
- Validação e feedback visual

## Database Integration

### Supabase Tables

O app interage com as seguintes tabelas:

| Tabela | Operações | Descrição |
| :--- | :--- | :--- |
| `auth.users` | SELECT | Dados do usuário autenticado |
| `profiles` | SELECT | Informações estendidas do paciente |
| `routines` | SELECT | Rotinas prescritas (JSONB com exercícios) |
| `pain_logs` | INSERT, SELECT | Feedback de dor após exercícios |

### Row Level Security (RLS)

Todas as operações respeitam as políticas RLS:

- **Profiles:** Pacientes veem apenas seu próprio perfil
- **Routines:** Pacientes veem apenas suas rotinas
- **Pain Logs:** Pacientes inserem e veem apenas seus logs

## State Management

O app usa **Provider** para gerenciar estado:

```dart
// Exemplo: Acessar estado de autenticação
final authState = context.watch<AuthState>();

if (authState.session == null) {
  // Usuário não autenticado
} else {
  // Usuário autenticado
}
```

## Error Handling

Erros são tratados com **SnackBars** e **logging**:

```dart
try {
  // Operação
} on AuthException catch (error) {
  _showErrorSnackBar(error.message);
} catch (error) {
  debugPrint('Error: $error');
  _showErrorSnackBar('Erro inesperado');
}
```

## Development Workflow

### Adding a New Screen

1. Crie um novo arquivo em `lib/screens/new_screen.dart`
2. Estenda `StatefulWidget` ou `StatelessWidget`
3. Importe em `main.dart` e adicione rota
4. Use `DarkTheme` colors para consistência

### Styling

- Use **Material 3** widgets
- Aproveite **ThemeData** definido em `main.dart`
- Mantenha a **paleta de cores:** Teal primária, cinza para backgrounds
- Siga a **hierarquia tipográfica:** displayLarge para títulos, bodyMedium para corpo

### Testing

```bash
# Executar testes
flutter test

# Teste com cobertura
flutter test --coverage
```

## Performance Tips

1. **Lazy Load Screens:** Use `PageView` ou `Navigator` para lazy loading
2. **Memoize Queries:** Cache dados com `Provider`
3. **Optimize Images:** Comprima assets antes de adicionar
4. **Monitor Performance:** Use DevTools (`flutter run -d chrome --web-port=9100`)

## Security Best Practices

1. **Nunca exponha `service_role` key** - Use apenas `anon` key
2. **RLS é obrigatório** - Todas as tabelas devem ter políticas
3. **Valide inputs** - Sempre valide dados antes de enviar
4. **HTTPS em produção** - Supabase força HTTPS automaticamente
5. **Rotate secrets** - Gere novas chaves a cada 90 dias

## Troubleshooting

### Erro: "Missing Supabase environment variables"

**Solução:** Verifique se `.env` contém `SUPABASE_URL` e `SUPABASE_ANON_KEY`.

### Erro: "Cannot find module 'supabase_flutter'"

**Solução:** Execute `flutter pub get` novamente.

### App não carrega rotinas

**Solução:** Verifique se há rotinas no Supabase com `patient_id` = seu ID e `active` = true.

### Chrome não abre

**Solução:** Execute `flutter run -d chrome --web-port=5000` para usar porta diferente.

## Deployment

### Build APK (Android)

```bash
flutter build apk --release
# Arquivo: build/app/outputs/flutter-app.apk
```

### Build App Bundle (Google Play)

```bash
flutter build appbundle --release
# Arquivo: build/app/outputs/bundle/release/app-release.aab
```

### Build iOS App

```bash
flutter build ios --release
# Arquivo: build/ios/iphoneos/Runner.app
```

### Build Web

```bash
flutter build web --release
# Arquivos: build/web/
```

## Support & Resources

- **Flutter Docs:** [flutter.dev](https://flutter.dev)
- **Supabase Flutter:** [supabase.com/docs/reference/flutter](https://supabase.com/docs/reference/flutter)
- **Provider:** [pub.dev/packages/provider](https://pub.dev/packages/provider)
- **Material 3:** [m3.material.io](https://m3.material.io)

---

**Desenvolvido com ❤️ para PhysioFlow - Plataforma de Prescrição de Exercícios**
