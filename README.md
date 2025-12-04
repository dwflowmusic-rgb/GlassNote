# GlassNote

GlassNote é um aplicativo de notas minimalista e translúcido para desktop, projetado para ser discreto e eficiente. Com suporte a Markdown e uma interface "glassmorphism", ele se integra perfeitamente ao seu ambiente de trabalho.

## 🚀 Características

- **Visual Translúcido**: Interface moderna com efeito de vidro que se mistura ao seu papel de parede.
- **Markdown com Edição Inline**: Escreva em Markdown, visualize formatado e edite tarefas diretamente no texto.
- **Quick Add**: Adicione múltiplas tarefas rapidamente colando listas de texto.
- **Persistência Automática**: Suas notas são salvas automaticamente em arquivo no seu computador (`%APPDATA%/GlassNote/data.json`).
- **Controles Nativos**: Minimize e feche a janela com controles integrados ao design.
- **Atalhos de Teclado**: Use `Enter` para salvar edições e `Esc` para cancelar.

## 🛠️ Desenvolvimento

```bash
# Instalar dependências
npm install

# Rodar em modo de desenvolvimento
npm run electron:serve

# Compilar para produção (Windows)
npm run electron:build
```

## 📋 Requisitos

- Node.js 22+ (Recomendado)
- Windows 10/11 (Para efeito de transparência total)

## 📄 Licença

MIT
