# Changelog

## [1.0.1] - 2025-12-03 - "Persistence Fix"

### 🐛 Corrigido (CRÍTICO)

- **Persistência de dados:** Migração completa de `localStorage` para sistema de arquivos via IPC
  - Dados agora salvos em `%APPDATA%/GlassNote/data.json`
  - Correção de bug crítico que causava perda total de dados ao fechar o app
  - Implementação completa dos métodos `saveData()` e `loadData()` via Electron IPC
  - Correção de race condition no carregamento de dados ao inicializar o app
- **Event handling:** Refatoração de eventos inline para delegação via `@click` e `@dblclick`
  - Correção de checkboxes que não respondiam a cliques

### ✨ Adicionado

- **Posicionamento da janela:** App agora inicia no canto superior direito da tela (30px de margem)
- **Dimensões otimizadas:** Janela redimensionada para 360x600px
- **Botão "Limpar":** Novo botão no header para remover tarefas concluídas manualmente
- **Feedback visual melhorado:** Tarefas concluídas agora aparecem riscadas com opacidade reduzida

### 🔧 Técnico

- Remoção completa de código `localStorage` obsoleto
- Handlers IPC (`save-data`, `load-data`) implementados em `background.js`
- Listener `data-loaded` configurado antes do carregamento para evitar race conditions
- Limpeza de arquivos temporários (logs de build e screenshots legados)

### 📋 Notas

Esta é uma versão **crítica de correção**. Recomenda-se atualizar imediatamente se estiver usando v1.0.0, pois resolve perda de dados.

---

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
