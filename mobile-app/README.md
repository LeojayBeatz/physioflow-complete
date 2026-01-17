# PhysioFlow - Patient Mobile App (Flutter)

Aplicação mobile para pacientes acessarem suas rotinas prescritas, executarem exercícios e fornecerem feedback de dor.

## 🎯 Funcionalidades

- ✅ Autenticação com Supabase (Login/Sign Up)
- ✅ Visualização de rotinas prescritas
- ✅ Player de exercícios com instruções
- ✅ Feedback de dor (0-10 escala com cores semânticas)
- ✅ Dark mode por padrão
- ✅ Histórico de treinos
- ✅ Sincronização com Supabase em tempo real

## 🛠️ Stack

- **Framework:** Flutter 3.0+
- **Backend:** Supabase (PostgreSQL + Auth)
- **State Management:** Provider 6.0
- **UI:** Material 3
- **Icons:** Lucide Flutter
- **Environment:** flutter_dotenv 5.1

## 📋 Pré-requisitos

- Flutter 3.0+ ([flutter.dev](https://flutter.dev))
- Dart SDK (incluído no Flutter)
- Emulador Android/iOS ou Chrome para teste web
- Conta Supabase com projeto criado

### Verificar Instalação

```bash
flutter --version
dart --version
flutter doctor
```

## 🚀 Setup Rápido

### 1. Extrair Projeto

```bash
unzip physioflow_patient_app.zip
cd physioflow_patient_app
```

### 2. Instalar Dependências

```bash
flutter pub get
```

### 3. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```bash
cp .env.example .env
```

Edite `.env` com suas credenciais Supabase:

```
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua_chave_anonima
```

### 4. Executar no Chrome (Desenvolvimento)

```bash
flutter run -d chrome --web-renderer html
```

O app abrirá em `http://localhost:54321`

### 5. Ou em Emulador

```bash
# Listar emuladores disponíveis
flutter emulators

# Iniciar emulador
flutter emulators --launch <emulator_name>

# Executar app
flutter run -d emulator-5554
```

## 📁 Estrutura do Projeto

```
mobile-app/
├── lib/
│   ├── main.dart                    # Inicialização e tema
│   ├── screens/
│   │   ├── login_screen.dart        # Autenticação
│   │   ├── home_screen.dart         # Dashboard de rotinas
│   │   └── routine_screen.dart      # Player de exercícios
│   ├── models/                      # Data models
│   └── services/                    # Supabase integration
├── assets/
│   └── fonts/                       # Google Fonts
├── pubspec.yaml                     # Dependências
├── .env                             # Variáveis de ambiente
├── SETUP_GUIDE.md                   # Documentação completa
└── README.md
```

## 🎨 Design System

### Paleta de Cores (Dark Mode)

```dart
--primary: #0D9488;           /* Teal */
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

## 🔄 Fluxo do Usuário

```
1. Login/Sign Up
   ↓
2. Home Screen (Rotinas)
   ↓
3. Selecionar Rotina
   ↓
4. Routine Player (Exercícios)
   ↓
5. Feedback de Dor (Modal)
   ↓
6. Voltar para Home
```

## 📱 Telas Principais

### Login Screen (`login_screen.dart`)

**Features:**
- Email/Password authentication
- Toggle entre Login e Sign Up
- Campo de Nome Completo (Sign Up)
- Validação de campos
- Notificações de erro/sucesso

### Home Screen (`home_screen.dart`)

**Features:**
- Listagem de rotinas ativas
- Informações do paciente
- Pull-to-refresh
- Estado vazio com mensagem informativa
- Logout button

### Routine Screen (`routine_screen.dart`)

**Features:**
- Navegação entre exercícios
- Indicador de progresso
- Detalhes (séries, repetições)
- Instruções de execução
- Botão de vídeo (link)
- Modal de feedback de dor

## 🔐 Autenticação

### Login

```dart
final response = await _supabase.auth.signInWithPassword(
  email: email,
  password: password,
);
```

### Sign Up

```dart
final response = await _supabase.auth.signUp(
  email: email,
  password: password,
  data: {
    'full_name': fullName,
    'role': 'patient',
  },
);
```

## 📊 Integração com Supabase

### Fetch Rotinas

```dart
final response = await _supabase
    .from('routines')
    .select()
    .eq('patient_id', user.id)
    .eq('active', true);
```

### Salvar Pain Log

```dart
await _supabase.from('pain_logs').insert({
  'patient_id': user.id,
  'routine_id': routine.id,
  'pain_level': painLevel,
  'notes': 'Feedback após conclusão da rotina',
});
```

## 🧪 Testes

```bash
flutter test
```

## 🚢 Build para Produção

### Android

```bash
flutter build apk --release
# Arquivo: build/app/outputs/flutter-app.apk
```

### iOS

```bash
flutter build ios --release
# Arquivo: build/ios/iphoneos/Runner.app
```

### Web

```bash
flutter build web --release
# Arquivos: build/web/
```

## 📝 Variáveis de Ambiente

| Variável | Descrição |
| :--- | :--- |
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_ANON_KEY` | Chave anônima do Supabase |

## 🐛 Troubleshooting

### Erro: "Missing Supabase environment variables"

**Solução:** Verifique se `.env` contém `SUPABASE_URL` e `SUPABASE_ANON_KEY`.

### Erro: "Cannot find module 'supabase_flutter'"

**Solução:** Execute `flutter pub get` novamente.

### App não carrega rotinas

**Solução:**
1. Verifique se há rotinas no Supabase com `patient_id` = seu ID
2. Verifique as RLS policies de `routines`
3. Verifique os logs do app (Logcat para Android)

### Chrome não abre

**Solução:** Execute `flutter run -d chrome --web-port=5000` para usar porta diferente.

## 📚 Referências

- [Flutter Docs](https://flutter.dev)
- [Supabase Flutter](https://supabase.com/docs/reference/flutter)
- [Provider Package](https://pub.dev/packages/provider)
- [Material 3](https://m3.material.io)

## 🤝 Contribuindo

1. Fork o repositório
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit (`git commit -m 'Add nova feature'`)
4. Push (`git push origin feature/nova-feature`)
5. Abra um Pull Request

---

**Desenvolvido com ❤️ para PhysioFlow**
