// UI Module - Notifications and Navigation
// OpenNovel Professional

let sourcePanelHidden = false;
let glossaryFormHidden = false;

// TOAST SYSTEM
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `flex items-center space-x-2.5 px-4 py-3 rounded-lg border shadow-lg transform translate-y-2 transition duration-300 ${
        type === 'success' ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-300' :
        type === 'error' ? 'bg-rose-950/90 border-rose-500/50 text-rose-300' :
        'bg-slate-900/90 border-slate-700/50 text-slate-200'
    }`;
    
    const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-triangle-exclamation' : 'fa-info-circle';
    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>
        <span class="text-xs font-semibold">${message}</span>
    `;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('opacity-0', '-translate-y-2');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// TABS NAVIGATION
function setActiveTab(tab) {
    window.state.activeTab = tab;
    ['toc', 'glossary', 'relations', 'export'].forEach(t => {
        const btn = document.getElementById(`tab-btn-${t}`);
        const panel = document.getElementById(`tab-panel-${t}`);
        if (btn) btn.className = "flex-1 py-3 text-xs font-semibold text-center border-b-2 border-transparent text-slate-400 hover:text-white transition";
        if (panel) panel.classList.add('hidden');
    });

    const activeBtn = document.getElementById(`tab-btn-${tab}`);
    const activePanel = document.getElementById(`tab-panel-${tab}`);
    if (activeBtn) activeBtn.className = "flex-1 py-3 text-xs font-semibold text-center border-b-2 border-violet-500 text-violet-400 hover:text-white transition";
    if (activePanel) activePanel.classList.remove('hidden');
}

// COLLAPSIBLE SIDEBAR
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar-panel');
    const chevron = document.getElementById('sidebar-chevron');
    window.state.sidebarCollapsed = !window.state.sidebarCollapsed;
    
    if (window.state.sidebarCollapsed) {
        sidebar.style.width = '0px';
        sidebar.style.minWidth = '0px';
        sidebar.classList.add('border-r-0');
        sidebar.classList.add('overflow-hidden');
        chevron.className = "fa-solid fa-chevron-right text-[10px]";
        
        document.getElementById('tab-panel-toc').classList.add('hidden');
        document.getElementById('tab-panel-glossary').classList.add('hidden');
        document.getElementById('tab-panel-relations').classList.add('hidden');
        document.getElementById('tab-panel-export').classList.add('hidden');
    } else {
        sidebar.style.width = '320px';
        sidebar.style.minWidth = '320px';
        sidebar.classList.remove('border-r-0');
        sidebar.classList.remove('overflow-hidden');
        chevron.className = "fa-solid fa-chevron-left text-[10px]";
        setActiveTab(window.state.activeTab);
    }
}

function toggleSourcePanel() {
    const sourcePanel = document.getElementById('source-panel');
    const toggleTextSrc = document.getElementById('toggle-src-text');
    const toggleIconSrc = document.getElementById('toggle-src-icon');
    
    sourcePanelHidden = !sourcePanelHidden;
    if (sourcePanelHidden) {
        sourcePanel.style.width = '0px';
        sourcePanel.style.minWidth = '0px';
        sourcePanel.style.flex = 'none';
        sourcePanel.classList.add('border-r-0');
        if (toggleTextSrc) toggleTextSrc.innerText = "แสดงต้นฉบับ";
        if (toggleIconSrc) {
            toggleIconSrc.classList.remove('text-violet-400');
            toggleIconSrc.classList.add('text-slate-400');
        }
        showToast("ซ่อนแผงต้นฉบับภาษาอังกฤษแล้ว", "neutral");
    } else {
        sourcePanel.style.width = '';
        sourcePanel.style.minWidth = '';
        sourcePanel.style.flex = '1';
        sourcePanel.classList.remove('border-r-0');
        if (toggleTextSrc) toggleTextSrc.innerText = "ซ่อนต้นฉบับ";
        if (toggleIconSrc) {
            toggleIconSrc.classList.remove('text-slate-400');
            toggleIconSrc.classList.add('text-violet-400');
        }
        showToast("แสดงแผงต้นฉบับภาษาอังกฤญแล้ว", "neutral");
    }
}

function toggleGlossaryForm() {
    const form = document.getElementById('add-glossary-form');
    const btn = document.getElementById('toggle-gform-btn');
    glossaryFormHidden = !glossaryFormHidden;
    if (glossaryFormHidden) {
        form.classList.add('hidden');
        btn.innerHTML = '<i class="fa-solid fa-plus-circle"></i> เปิดฟอร์ม';
    } else {
        form.classList.remove('hidden');
        btn.innerHTML = '<i class="fa-solid fa-minus-circle"></i> ซ่อนฟอร์ม';
    }
}

// Char counter update
function updateCharCounters() {
    const srcText = document.getElementById('source-editor').value;
    const tarText = document.getElementById('target-editor').value;
    
    document.getElementById('source-char-counter').innerText = `${srcText.length} ตัวอักษร`;
    document.getElementById('target-char-counter').innerText = `${tarText.length} ตัวอักษร`;
    
    document.getElementById('stat-source-chars').innerText = srcText.length;
    document.getElementById('stat-target-chars').innerText = tarText.length;
}

// Utility functions
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function copyTextToClipboard(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
        document.execCommand('copy');
        showToast("คัดลอกลงคลิปบอร์ดแล้ว!", "success");
    } catch (err) {
        showToast("ไม่สามารถคัดลอกได้", "error");
    }
    document.body.removeChild(textArea);
}

export {
    showToast,
    setActiveTab,
    toggleSidebar,
    toggleSourcePanel,
    toggleGlossaryForm,
    updateCharCounters,
    escapeRegExp,
    copyTextToClipboard
};