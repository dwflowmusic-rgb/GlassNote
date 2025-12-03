<template>
  <div id="app">
    <div class="glass-header">
      <div class="drag-handle">Markdown Note</div>
      <div class="controls">
        <button @click="toggleEditMode" :title="isEditing ? 'Visualizar' : 'Editor Markdown (Avançado)'" class="edit-btn">
          {{ isEditing ? '👁️' : '📝' }}
        </button>
        <button @click="minimize" title="Minimizar">_</button>
        <button @click="close" class="close" title="Fechar">×</button>
      </div>
    </div>
    
    <div class="glass-content">
      <!-- QUICK ADD SECTION -->
      <div class="quick-add-section">
        <textarea 
          v-model="quickAddText"
          class="quick-add-input"
          rows="3"
          placeholder="Cole sua lista aqui separada por vírgulas ou linhas..."
        ></textarea>
        <button @click="convertToTasks" class="add-tasks-btn">➕ Converter em Tarefas</button>
      </div>

      <!-- MODO EDIÇÃO: Textarea transparente -->
      <textarea 
        v-if="isEditing"
        v-model="noteContent"
        class="markdown-editor"
        @blur="isEditing = false"
        ref="editor"
        placeholder="Use - para listas ou [ ] para tarefas..."
      ></textarea>
      
      <!-- MODO LEITURA: HTML Renderizado -->
      <div 
        v-else 
        class="markdown-view" 
        v-html="renderedMarkdown"
      ></div>
    </div>
  </div>
</template>

<script>
const MarkdownIt = require('markdown-it');
const md = new MarkdownIt({
  html: true,
  breaks: true,
  linkify: true
});

let ipcRenderer;
try {
  // Tenta carregar o electron. Se falhar (testes/browser), usa mock.
  ipcRenderer = require('electron').ipcRenderer;
} catch (e) {
  console.warn('Electron module not found or failed to load. Using mock.');
  ipcRenderer = {
    send: (channel, data) => console.log(`[Mock IPC] Sending ${channel}`, data)
  };
}

export default {
  name: 'GlassNote',
  data() {
    return {
      isEditing: false,
      quickAddText: '',
      editingTaskIndex: -1,
      noteContent: "# Minhas Tarefas\n\n- [ ] Revisar processo X\n- [ ] Ligar para cliente\n- [x] Café tomado\n\n> Notas rápidas aqui..."
    };
  },
  computed: {
    renderedMarkdown() {
      // Renderiza Markdown base
      let html = md.render(this.noteContent);
      
      // Conta checkboxes para adicionar índices sequenciais corretos
      let checkboxIndex = 0;
      
      // Regex unificado para capturar tanto [ ] quanto [x] E o texto da tarefa
      // Captura: 1=[ x], 2=texto
      html = html.replace(/\[([ x])\]\s*(.*?)(?=<\/li>)/g, (match, p1, p2) => {
        const isChecked = p1.toLowerCase() === 'x';
        const symbol = isChecked ? '☑' : '☐';
        const className = isChecked ? 'check-box checked' : 'check-box';
        const currentIndex = checkboxIndex++;
        
        // Se for a linha sendo editada, renderiza INPUT
        if (currentIndex === this.editingTaskIndex) {
          // Escapa aspas para evitar quebra do HTML
          const safeValue = p2.replace(/"/g, '&quot;');
          
          // Input HTML puro com eventos inline
          const inputHtml = `<input 
            type="text" 
            class="inline-task-input" 
            value="${safeValue}" 
            id="inline-editor-${currentIndex}"
            onblur="window.saveInlineTask(${currentIndex}, this.value)" 
            onkeyup="if(event.key==='Enter') this.blur(); if(event.key==='Escape') window.cancelInlineEdit()"
          >`;
          return `<span class="${className}" data-index="${currentIndex}" onclick="window.toggleCheckbox(${currentIndex})">${symbol}</span> ${inputHtml}`;
        }
        
        // Se não, renderiza SPAN normal
        const textHtml = `<span class="task-text" ondblclick="window.editTask(${currentIndex})">${p2}</span>`;
        return `<span class="${className}" data-index="${currentIndex}" onclick="window.toggleCheckbox(${currentIndex})">${symbol}</span> ${textHtml}`;
      });
      
      return html;
    }
  },
  watch: {
    // Persistência automática simples via localStorage
    noteContent(newVal) {
      localStorage.setItem('glassnote_content', newVal);
    }
  },
  methods: {
    minimize() {
      ipcRenderer.send('app-minimize');
    },
    close() {
      ipcRenderer.send('app-close');
    },
    toggleEditMode() {
      this.isEditing = !this.isEditing;
      if (this.isEditing) {
        this.$nextTick(() => {
          if (this.$refs.editor) this.$refs.editor.focus();
        });
      }
    },
    convertToTasks() {
      if (!this.quickAddText.trim()) return;

      // Separa por nova linha ou vírgula
      const items = this.quickAddText.split(/[\n,]/).map(item => item.trim()).filter(item => item);
      
      if (items.length === 0) return;

      const newTasks = items.map(item => `- [ ] ${item.toUpperCase()}`).join('\n');
      
      // Adiciona ao final do conteúdo existente
      this.noteContent += `\n\n${newTasks}`;
      this.quickAddText = ''; // Limpa o input
    },
    toggleCheckbox(index) {
      const lines = this.noteContent.split(/\r?\n/);
      let checkboxCount = 0;
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.match(/^\s*-\s*\[[ x]\]/i)) {
          if (checkboxCount === index) {
            // Toggle state
            if (line.includes('[ ]')) {
              lines[i] = line.replace('[ ]', '[x]');
            } else {
              lines[i] = line.replace('[x]', '[ ]');
            }
            break;
          }
          checkboxCount++;
        }
      }
      this.noteContent = lines.join('\n');
    },
    openTaskEditor(index) {
      this.editingTaskIndex = index;
      this.$nextTick(() => {
        const input = document.getElementById(`inline-editor-${index}`);
        if (input) {
          input.focus();
          input.select();
        }
      });
    },
    saveInlineTask(index, newText) {
      if (this.editingTaskIndex === -1) return;
      
      const lines = this.noteContent.split(/\r?\n/);
      let checkboxCount = 0;
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.match(/^\s*-\s*\[[ x]\]/i)) {
          if (checkboxCount === index) {
            // Preserva o prefixo (checkbox) e atualiza o texto
            const prefixMatch = line.match(/^(\s*-\s*\[[ x]\]\s*)/i);
            if (prefixMatch) {
              lines[i] = prefixMatch[1] + newText;
            }
            break;
          }
          checkboxCount++;
        }
      }
      
      this.noteContent = lines.join('\n');
      this.editingTaskIndex = -1;
    },
    cancelInlineEdit() {
      this.editingTaskIndex = -1;
    }
  },
  mounted() {
    // Carrega conteúdo salvo
    const saved = localStorage.getItem('glassnote_content');
    if (saved) {
      this.noteContent = saved;
    }

    // Expor métodos para o escopo global (necessário para eventos inline no HTML gerado)
    window.toggleCheckbox = this.toggleCheckbox;
    window.editTask = this.openTaskEditor;
    window.saveInlineTask = this.saveInlineTask;
    window.cancelInlineEdit = this.cancelInlineEdit;
  }
};
</script>

<style>
/* RESET & BASE */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body, html {
  height: 100%;
  overflow: hidden; /* App controla o scroll */
  background: transparent;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

#app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: rgba(30, 30, 35, 0.75); /* Fundo translúcido */
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  overflow: hidden;
  color: #e0e0e0;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}

/* HEADER */
.glass-header {
  height: 40px;
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px;
  -webkit-app-region: drag; /* Permite arrastar a janela */
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.drag-handle {
  font-weight: bold;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  letter-spacing: 1px;
}

.controls button {
  -webkit-app-region: no-drag;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.7);
  font-size: 16px;
  cursor: pointer;
  padding: 0 8px;
  transition: color 0.2s;
}

.controls button:hover {
  color: #fff;
}

.controls button.close:hover {
  color: #ff5252;
}

.controls button.edit-btn {
  font-size: 14px;
}

/* CONTENT AREA */
.glass-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  position: relative;
}

/* MARKDOWN EDITOR (TEXTAREA) */
.markdown-editor {
  width: 100%;
  height: 100%;
  background: transparent;
  border: none;
  color: #e0e0e0;
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 14px;
  resize: none;
  outline: none;
  line-height: 1.5;
}

/* MARKDOWN VIEW (RENDERED) */
.markdown-view {
  font-size: 15px;
  line-height: 1.6;
}

.markdown-view h1, .markdown-view h2, .markdown-view h3 {
  color: #fff;
  margin: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding-bottom: 5px;
}

.markdown-view ul {
  list-style: none;
  padding-left: 0;
}

.markdown-view li {
  margin: 5px 0;
  display: flex;
  align-items: center; /* Alinha checkbox e texto verticalmente */
}

.markdown-view blockquote {
  border-left: 3px solid #E91E63;
  margin: 10px 0;
  padding-left: 10px;
  opacity: 0.8;
  font-style: italic;
  background: rgba(233, 30, 99, 0.1);
  padding: 5px 10px;
  border-radius: 0 4px 4px 0;
}

.markdown-view p {
  margin: 8px 0;
}

/* CHECKBOXES VISUAIS */
.check-box {
  font-size: 18px;
  margin-right: 8px;
  color: #E91E63; /* Cor padrão (unchecked) */
  cursor: pointer;
  user-select: none;
  transition: transform 0.1s, color 0.2s;
  display: inline-block;
  vertical-align: middle;
}

.check-box:hover {
  transform: scale(1.1);
}

.check-box.checked {
  color: #00E676; /* Verde neon quando marcado */
}

/* Scrollbar Customizada */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.25);
}

/* QUICK ADD SECTION */
.quick-add-section {
  background: rgba(40, 40, 45, 0.6);
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 2px 10px rgba(0,0,0,0.2);
}

.quick-add-input {
  width: 100%;
  background: rgba(20, 20, 25, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  padding: 10px;
  color: #e0e0e0;
  font-family: inherit;
  font-size: 14px;
  resize: vertical;
  margin-bottom: 10px;
  outline: none;
  transition: border-color 0.2s;
}

.quick-add-input:focus {
  border-color: rgba(255, 255, 255, 0.3);
}

.quick-add-input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.add-tasks-btn {
  width: 100%;
  background: linear-gradient(135deg, #4682b4, #3a6ea5);
  border: none;
  border-radius: 6px;
  padding: 10px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.1s;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.add-tasks-btn:hover {
  opacity: 0.9;
}

.add-tasks-btn:active {
  transform: scale(0.98);
}

/* TASK TEXT */
.task-text {
  cursor: text;
  padding: 2px 6px;
  border-radius: 4px;
  transition: background 0.2s;
  flex: 1; /* Ocupa o resto da linha */
}

.task-text:hover {
  background: rgba(255, 255, 255, 0.08);
}

/* INLINE TASK EDITOR */
.inline-task-input {
  background: rgba(0, 0, 0, 0.2);
  border: none;
  border-bottom: 2px solid #E91E63;
  color: #fff;
  font-family: inherit;
  font-size: inherit;
  padding: 2px 6px;
  margin: 0;
  flex: 1;
  outline: none;
  border-radius: 4px 4px 0 0;
}
</style>
