import { expect } from 'chai'
import { shallowMount } from '@vue/test-utils'
import App from '@/App.vue'

// Mock localStorage
const localStorageMock = (() => {
    let store = {}
    return {
        getItem: (key) => store[key] || null,
        setItem: (key, value) => { store[key] = value.toString() },
        clear: () => { store = {} }
    }
})()

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
})
global.localStorage = localStorageMock

// Mock global window functions expected by App.vue
window.toggleCheckbox = () => { }
window.editTask = () => { }
window.saveInlineTask = () => { }
window.cancelInlineEdit = () => { }

describe('App.vue', () => {
    let wrapper

    it('renders default content correctly', () => {
        wrapper = shallowMount(App)
        expect(wrapper.vm.noteContent).to.include('Minhas Tarefas')
        expect(wrapper.find('.markdown-view').exists()).to.be.true
    })

    it('converts quick add text to tasks', () => {
        wrapper = shallowMount(App)
        wrapper.setData({ quickAddText: 'item 1\nitem 2' })
        wrapper.vm.convertToTasks()

        expect(wrapper.vm.noteContent).to.include('- [ ] ITEM 1')
        expect(wrapper.vm.noteContent).to.include('- [ ] ITEM 2')
        expect(wrapper.vm.quickAddText).to.equal('')
    })

    it('toggles edit mode', () => {
        wrapper = shallowMount(App)
        expect(wrapper.vm.isEditing).to.be.false

        wrapper.vm.toggleEditMode()
        expect(wrapper.vm.isEditing).to.be.true
        expect(wrapper.find('.markdown-editor').exists()).to.be.true
    })

    it('persists data to localStorage', () => {
        wrapper = shallowMount(App)
        const newContent = '# New Content'
        wrapper.setData({ noteContent: newContent })

        // Check if localStorage was updated (watch trigger)
        wrapper.vm.$nextTick(() => {
            expect(window.localStorage.getItem('glassnote_content')).to.equal(newContent)
        })
    })

    it('toggles checkbox state', () => {
        wrapper = shallowMount(App)
        // Reset content
        wrapper.setData({ noteContent: '- [ ] Task 1' })

        wrapper.vm.toggleCheckbox(0)
        expect(wrapper.vm.noteContent).to.equal('- [x] Task 1')

        wrapper.vm.toggleCheckbox(0)
        expect(wrapper.vm.noteContent).to.equal('- [ ] Task 1')
    })
})
