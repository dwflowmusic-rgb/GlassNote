# Changelog

## [1.0.0] - 2025-12-03 - "MVP Release"

### ✨ Adicionado

- Refatoração completa do `App.vue` com arquitetura limpa e segura.
- Implementação de persistência local automática (`localStorage`).
- Edição inline de tarefas e funcionalidade "Quick Add".
- Interface Glassmorphism refinada com controles de janela nativos.
- Atalho executável criado.

### 🔧 Corrigido

- Correção de bugs críticos de corrupção de código e dependências.
- Correção dos canais IPC para minimizar e fechar a janela.
- Correção da renderização de checkboxes e regex.
- Correção da compatibilidade do `crypto` para Node.js 22.

### ⚠️ Limitações Conhecidas

- A persistência é local (localStorage), dados podem ser perdidos se o cache do aplicativo for limpo externamente.
- Sem suporte a backdrop-filter blur (limitação do Chromium 76).

### 📦 Stack

- Vue.js 2.x
- Electron 6.0.2
- Markdown-it
