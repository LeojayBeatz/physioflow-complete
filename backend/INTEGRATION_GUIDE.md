# Guia de Integração do PhysioFlow com Supabase

Este documento detalha como configurar as *connection strings* e integrar o Supabase com as aplicações Flutter (cliente móvel) e Next.js (administração web) do projeto PhysioFlow.

## 1. Obtenção das Credenciais do Supabase

Para conectar suas aplicações ao Supabase, você precisará de duas credenciais principais do seu projeto Supabase:

1.  **URL do Projeto Supabase**: O endpoint da sua API Supabase.
2.  **Chave `anon` (Public Key)**: Uma chave pública que permite acesso anônimo ao seu projeto Supabase. Esta chave é segura para ser incluída no código do cliente, pois as políticas de RLS (Row Level Security) protegerão seus dados.

### Como Obter as Credenciais:

1.  Acesse o [Painel do Supabase](https://app.supabase.com/).
2.  Selecione seu projeto PhysioFlow.
3.  No menu lateral, navegue até **Settings > API**.
4.  Você encontrará a **Project URL** e a **`anon` (public) key** listadas nesta página.

## 2. Configuração no Flutter (Mobile Client)

Para integrar o Supabase em seu aplicativo Flutter, você pode usar o pacote `supabase_flutter`. Primeiro, adicione a dependência ao seu arquivo `pubspec.yaml`:

```yaml
dependencies:
  flutter:
    sdk: flutter
  supabase_flutter: ^latest_version # Verifique a versão mais recente no pub.dev
```

Em seguida, inicialize o Supabase no `main.dart` ou em um arquivo de inicialização similar, preferencialmente antes de executar o `runApp()`:

```dart
import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  await Supabase.initialize(
    url: 'SUA_URL_DO_SUPABASE',
    anonKey: 'SUA_CHAVE_ANON_DO_SUPABASE',
  );
  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'PhysioFlow Mobile',
      theme: ThemeData.dark().copyWith(
        primaryColor: Colors.green,
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            foregroundColor: Colors.white,
            backgroundColor: Colors.green,
          ),
        ),
      ),
      home: const Scaffold(
        body: Center(child: Text('Bem-vindo ao PhysioFlow!'))
      ),
    );
  }
}
```

**Recomendação**: Para gerenciar as credenciais de forma segura e flexível, considere usar variáveis de ambiente ou um pacote como `flutter_dotenv` para carregar as chaves em tempo de execução, evitando codificá-las diretamente no código-fonte.

## 3. Configuração no Next.js (Web Admin)

Para integrar o Supabase em sua aplicação Next.js, você pode usar o SDK JavaScript do Supabase. Primeiro, instale o pacote:

```bash
npm install @supabase/supabase-js
# ou
yarn add @supabase/supabase-js
```

Crie um arquivo de utilitário, por exemplo, `utils/supabase.js`, para inicializar o cliente Supabase:

```javascript
// utils/supabase.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

Para usar as variáveis de ambiente no Next.js, crie um arquivo `.env.local` na raiz do seu projeto e adicione suas credenciais:

```
NEXT_PUBLIC_SUPABASE_URL=SUA_URL_DO_SUPABASE
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_DO_SUPABASE
```

**Importante**: As variáveis de ambiente que começam com `NEXT_PUBLIC_` são expostas ao navegador. A chave `anon` é segura para isso devido ao RLS. Nunca exponha a `service_role` key no lado do cliente.

Você pode então usar o cliente Supabase em seus componentes ou APIs do Next.js:

```javascript
// pages/index.js ou um componente React
import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';

export default function Home() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data, error } = await supabase.from('profiles').select('*').single();
      if (error) {
        console.error('Erro ao buscar perfil:', error.message);
      } else {
        setProfile(data);
      }
    };
    fetchProfile();
  }, []);

  return (
    <div>
      <h1>Bem-vindo ao PhysioFlow Admin</h1>
      {profile ? (
        <p>Olá, {profile.full_name} ({profile.role})</p>
      ) : (
        <p>Carregando perfil...</p>
      )}
    </div>
  );
}
```

Com estas configurações, suas aplicações Flutter e Next.js estarão prontas para interagir com o banco de dados Supabase, aproveitando as políticas de RLS para garantir a segurança dos dados.
