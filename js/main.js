// Main Entry Point - App initialization and function wiring
// Uses static imports - modules should call window.* at runtime, not at definition time

// Import all modules
import { initDB, getAllItems, putItem, deleteItem, getMetadata, setMetadata, defaultChapters, defaultGlossary, defaultRelations } from './db.js';
import { showToast, setActiveTab, toggleSidebar, toggleSourcePanel, toggleGlossaryForm, updateCharCounters, copyTextToClipboard } from './ui.js';
import { renderChapters, selectChapter, loadActiveChapter, handleSourceInput, handleTargetInput, clearSourceEditor, copySourceText, copyTargetText, triggerBatchTranslate, openAddChapterModal, closeAddChapterModal, addChapterSubmit, deleteChapter, openImportModal, closeImportModal, handleFileImport, openEditChapterModal, closeEditChapterModal, editChapterSubmit } from './chapters.js';
import { renderGlossary, addGlossaryTerm, deleteGlossaryTerm, filterGlossary, formatVisualNouns, handleChipClick, openEditGlossaryModal, closeEditGlossaryModal, closeReplacementReportModal, smartAnalyzeBracketTerms, saveGlossaryEdit } from './glossary.js';
import { renderRelations, addNewRelationCard, deleteRelationCard } from './relations.js';
import { startAITranslation, toggleVisualHighlightMode } from './translate.js';
import { exportCleanText, exportMarkdownWithTags, exportCurrentChapter } from './export.js';

// Create and export state
const state = {
    chapters: [],
    glossary: [],
    relations: [],
    activeChapterId: 3,
    sidebarCollapsed: false,
    activeTab: 'toc',
    highlightMode: false,
    settings: {
        apiKey: "",
        prompt: "กรุณาแปลนิยายจากภาษาอังกฤญเป็นภาษาไทยอย่างสละสลวย โทนพารากราฟลื่นไหลสไตล์แฟนตาซีต่างโลก / ตะลุยเกมออนไลน์ รักษารูปแบบคำในวงเล็บ [[ ... ]] ให้ตรงกับ Glossary ที่ระบุอย่างเคร่งครัด",
        temperature: 0.5,
        enforceMode: "strict"
    }
};

window.state = state;

// Make escapeRegExp available globally
window.escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Wire DB functions to window
window.initDB = initDB;
window.getAllItems = getAllItems;
window.putItem = putItem;
window.deleteItem = deleteItem;
window.getMetadata = getMetadata;
window.setMetadata = setMetadata;
window.defaultChapters = defaultChapters;
window.defaultGlossary = defaultGlossary;
window.defaultRelations = defaultRelations;

// Wire UI functions to window
window.showToast = showToast;
window.setActiveTab = setActiveTab;
window.toggleSidebar = toggleSidebar;
window.toggleSourcePanel = toggleSourcePanel;
window.toggleGlossaryForm = toggleGlossaryForm;
window.updateCharCounters = updateCharCounters;
window.copyTextToClipboard = copyTextToClipboard;

// Wire Chapter functions to window
window.renderChapters = renderChapters;
window.selectChapter = selectChapter;
window.loadActiveChapter = loadActiveChapter;
window.handleSourceInput = handleSourceInput;
window.handleTargetInput = handleTargetInput;
window.clearSourceEditor = clearSourceEditor;
window.copySourceText = copySourceText;
window.copyTargetText = copyTargetText;
window.triggerBatchTranslate = triggerBatchTranslate;
window.openAddChapterModal = openAddChapterModal;
window.closeAddChapterModal = closeAddChapterModal;
window.addChapterSubmit = addChapterSubmit;
window.deleteChapter = deleteChapter;
window.openImportModal = openImportModal;
window.closeImportModal = closeImportModal;
window.handleFileImport = handleFileImport;
window.openEditChapterModal = openEditChapterModal;
window.closeEditChapterModal = closeEditChapterModal;
window.editChapterSubmit = editChapterSubmit;

// Wire Glossary functions to window
window.renderGlossary = renderGlossary;
window.addGlossaryTerm = addGlossaryTerm;
window.deleteGlossaryTerm = deleteGlossaryTerm;
window.filterGlossary = filterGlossary;
window.formatVisualNouns = formatVisualNouns;
window.handleChipClick = handleChipClick;
window.openEditGlossaryModal = openEditGlossaryModal;
window.closeEditGlossaryModal = closeEditGlossaryModal;
window.closeReplacementReportModal = closeReplacementReportModal;
window.smartAnalyzeBracketTerms = smartAnalyzeBracketTerms;
window.saveGlossaryEdit = saveGlossaryEdit;

// Wire Relations functions to window
window.renderRelations = renderRelations;
window.addNewRelationCard = addNewRelationCard;
window.deleteRelationCard = deleteRelationCard;

// Wire Translate functions to window
window.startAITranslation = startAITranslation;
window.toggleVisualHighlightMode = toggleVisualHighlightMode;

// Wire Export functions to window
window.exportCleanText = exportCleanText;
window.exportMarkdownWithTags = exportMarkdownWithTags;
window.exportCurrentChapter = exportCurrentChapter;

// SETTINGS MODAL FUNCTIONS
window.openSettingsModal = function() {
    document.getElementById('settings-api-key').value = state.settings.apiKey;
    document.getElementById('settings-prompt').value = state.settings.prompt;
    document.getElementById('settings-temp').value = state.settings.temperature;
    document.getElementById('settings-glossary-enforce').value = state.settings.enforceMode;
    document.getElementById('settings-modal').classList.remove('hidden');
};

window.closeSettingsModal = function() {
    document.getElementById('settings-modal').classList.add('hidden');
};

window.toggleApiKeyVisibility = function() {
    const field = document.getElementById('settings-api-key');
    const eye = document.getElementById('api-key-eye');
    if (field.type === "password") {
        field.type = "text";
        eye.className = "fa-solid fa-eye";
    } else {
        field.type = "password";
        eye.className = "fa-solid fa-eye-slash";
    }
};

window.saveSettings = async function() {
    state.settings.apiKey = document.getElementById('settings-api-key').value.trim();
    state.settings.prompt = document.getElementById('settings-prompt').value;
    state.settings.temperature = parseFloat(document.getElementById('settings-temp').value);
    state.settings.enforceMode = document.getElementById('settings-glossary-enforce').value;
    
    await setMetadata('settings', state.settings);

    const dot = document.getElementById('api-status-dot');
    const statusText = document.getElementById('api-status-text');
    
    if (state.settings.apiKey) {
        dot.className = "w-2 h-2 rounded-full bg-emerald-500 animate-pulse";
        statusText.innerText = "Custom API Active";
        window.showToast("บันทึกคีย์ Gemini 2.0 ส่วนตัวเรียบร้อยแล้ว", "success");
    } else {
        dot.className = "w-2 h-2 rounded-full bg-cyan-500 animate-pulse";
        statusText.innerText = "Sandbox Mode";
        window.showToast("บันทึกการตั้งค่าระบบ Sandbox ของแอปพลิเคชันแล้ว", "success");
    }
    closeSettingsModal();
};

// LOAD DATA FROM INDEXEDDB ON APPLICATION STARTUP
async function loadStateFromDB() {
    try {
        state.activeChapterId = await getMetadata('activeChapterId', 3);
        state.settings = await getMetadata('settings', state.settings);

        let dbChapters = await getAllItems('chapters');
        let dbGlossary = await getAllItems('glossary');
        let dbRelations = await getAllItems('relations');

        if (dbChapters.length === 0) {
            for (let ch of defaultChapters) {
                await putItem('chapters', ch);
            }
            state.chapters = JSON.parse(JSON.stringify(defaultChapters));
        } else {
            state.chapters = dbChapters;
        }

        if (dbGlossary.length === 0) {
            for (let g of defaultGlossary) {
                await putItem('glossary', g);
            }
            state.glossary = JSON.parse(JSON.stringify(defaultGlossary));
        } else {
            state.glossary = dbGlossary;
        }

        if (dbRelations.length === 0) {
            for (let r of defaultRelations) {
                await putItem('relations', r);
            }
            state.relations = JSON.parse(JSON.stringify(defaultRelations));
        } else {
            state.relations = dbRelations;
        }
    } catch (err) {
        console.error("IndexedDB startup load error, falling back to RAM:", err);
        window.showToast("ไม่สามารถเรียกใช้ฐานข้อมูลภายในเครื่องได้ สลับไปใช้งาน Memory ชั่วคราว", "error");
        state.chapters = JSON.parse(JSON.stringify(defaultChapters));
        state.glossary = JSON.parse(JSON.stringify(defaultGlossary));
        state.relations = JSON.parse(JSON.stringify(defaultRelations));
    }
}

// INITIALIZE APPLICATION
window.addEventListener('load', async () => {
    await loadStateFromDB();
    window.renderChapters();
    window.renderGlossary();
    window.renderRelations();
    window.loadActiveChapter();
});

export { loadStateFromDB, state };