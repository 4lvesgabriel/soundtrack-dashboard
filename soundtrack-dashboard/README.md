# Soundtrack Dashboard

Dashboard musical pessoal, responsivo e instalável no Android como PWA.

## Requisitos
- Node.js 20 ou superior
- npm

## Rodar localmente para desenvolvimento
```bash
npm install
npm run dev
```

## Gerar versão de produção
```bash
npm run build
npm run preview
```

O conteúdo de produção fica em `dist/`.

## Instalar no Android
1. Publique a pasta `dist/` em um host estático com HTTPS (por exemplo, Vercel ou Netlify).
2. Abra o endereço publicado no Chrome do Android.
3. Abra o menu ⋮ e escolha **Instalar app** ou **Adicionar à tela inicial**.
4. Abra pelo ícone Soundtrack. O app usa modo standalone e mantém o histórico importado no armazenamento local do navegador.

O service worker armazena a estrutura do app para permitir abrir a interface offline após o primeiro acesso. A importação de arquivos e os dados do IndexedDB ficam no dispositivo.

## Dados
A primeira versão aceita arquivos JSON do Extended Streaming History do Spotify. A integração OAuth com a Spotify Web API ainda será adicionada.
