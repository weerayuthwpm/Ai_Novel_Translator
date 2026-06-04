// Chapters Module - Chapter management and navigation
// OpenNovel Professional

// Note: Uses window.state globally for simplicity with inline handlers

// RENDER CHAPTERS LIST
function renderChapters() {
    const list = document.getElementById('chapter-list');
    list.innerHTML = '';
    
    window.state.chapters.forEach(ch => {
        const isActive = ch.id === window.state.activeChapterId;
        const container = document.createElement('div');
        container.className = `group flex items-center justify-between p-2.5 rounded-lg border text-xs transition cursor-pointer ${
            isActive 
                ? 'bg-violet-950/20 border-violet-800 text-violet-300' 
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-white'
        }`;
        container.onclick = () => selectChapter(ch.id);
        container.oncontextmenu = (e) => {
            e.preventDefault();
            e.stopPropagation();
            openEditChapterModal(ch.id);
        };

        const textSection = document.createElement('div');
        textSection.className = "flex items-center space-x-2 truncate pr-2";
        textSection.innerHTML = `
            <i class="fa-regular fa-file-word text-sm ${isActive ? 'text-violet-400' : 'text-slate-500'}"></i>
            <span class="truncate font-medium">${ch.title}</span>
        `;

        const rightSection = document.createElement('div');
        rightSection.className = "flex items-center space-x-1.5 flex-shrink-0";
        
        if (ch.bracketCount > 0) {
            rightSection.innerHTML = `
                <span class="text-[10px] bg-slate-950 text-violet-400 border border-slate-800 px-1.5 py-0.2 rounded-full font-mono">
                    <i class="fa-solid fa-tag text-[8px] mr-1"></i>${ch.bracketCount}
                </span>
            `;
        }

        // EDIT CHAPTER TITLE BUTTON
        const editBtn = document.createElement('button');
        editBtn.className = "opacity-0 group-hover:opacity-100 p-1 hover:text-cyan-400 transition";
        editBtn.innerHTML = '<i class="fa-solid fa-pen-to-square"></i>';
        editBtn.onclick = (e) => {
            e.stopPropagation();
            openEditChapterModal(ch.id);
        };
        rightSection.appendChild(editBtn);

        const delBtn = document.createElement('button');
        delBtn.className = "opacity-0 group-hover:opacity-100 p-1 hover:text-rose-400 transition";
        delBtn.innerHTML = '<i class="fa-regular fa-trash-can"></i>';
        delBtn.onclick = (e) => {
            e.stopPropagation();
            deleteChapter(ch.id);
        };
        rightSection.appendChild(delBtn);

        container.appendChild(textSection);
        container.appendChild(rightSection);
        list.appendChild(container);
    });
}

// SELECT CHAPTER
async function selectChapter(id) {
    const activeCh = window.state.chapters.find(c => c.id === window.state.activeChapterId);
    if (activeCh) {
        activeCh.source = document.getElementById('source-editor').value;
        activeCh.target = document.getElementById('target-editor').value;
        await putItem('chapters', activeCh);
    }

    window.state.activeChapterId = id;
    await setMetadata('activeChapterId', id);
    window.loadActiveChapter();
    window.renderChapters();
}

// LOAD ACTIVE CHAPTER
function loadActiveChapter() {
    const ch = window.state.chapters.find(c => c.id === window.state.activeChapterId);
    if (ch) {
        document.getElementById('source-editor').value = ch.source;
        document.getElementById('target-editor').value = ch.target;
        window.updateCharCounters();
        if (window.state.highlightMode) {
            document.getElementById('source-visual-overlay').innerHTML = window.formatVisualNouns(ch.source, 'source');
            document.getElementById('target-visual-overlay').innerHTML = window.formatVisualNouns(ch.target, 'target');
        }
    }
}

// SOURCE INPUT HANDLER
async function handleSourceInput() {
    window.updateCharCounters();
    const sourceText = document.getElementById('source-editor').value;
    const matches = sourceText.match(/\[\[(.*?)\]\]/g) || [];
    const activeCh = window.state.chapters.find(c => c.id === window.state.activeChapterId);
    if (activeCh) {
        activeCh.bracketCount = [...new Set(matches)].length;
        activeCh.source = sourceText;
        await putItem('chapters', activeCh);
    }
    window.renderChapters();
}

// TARGET INPUT HANDLER
async function handleTargetInput() {
    window.updateCharCounters();
    const targetText = document.getElementById('target-editor').value;
    const activeCh = window.state.chapters.find(c => c.id === window.state.activeChapterId);
    if (activeCh) {
        activeCh.target = targetText;
        await putItem('chapters', activeCh);
    }
}

// CLEAR SOURCE EDITOR
function clearSourceEditor() {
    document.getElementById('source-editor').value = '';
    handleSourceInput();
    window.showToast("ล้างข้อมูลต้นฉบับเสร็จสิ้น", "neutral");
}

// COPY TEXT FUNCTIONS
function copySourceText() {
    window.copyTextToClipboard(document.getElementById('source-editor').value);
}

function copyTargetText() {
    window.copyTextToClipboard(document.getElementById('target-editor').value);
}

// BATCH TRANSLATE SIMULATOR
function triggerBatchTranslate() {
    window.showToast("เริ่มระบบ Batch Translate แปลนิยายเรียลไทม์จำลอง...", "neutral");
    let index = 0;
    const runBatch = () => {
        if (index >= window.state.chapters.length) {
            window.showToast("เสร็จสิ้นการแปลนิยายพร้อมกันทุกบท!", "success");
            return;
        }
        const ch = window.state.chapters[index];
        window.showToast(`กำลังประมวลผลแปล: ${ch.title}`, "neutral");
        index++;
        setTimeout(runBatch, 1500);
    };
    runBatch();
}

// ADD CHAPTER FUNCTIONS
function openAddChapterModal() {
    document.getElementById('add-chapter-modal').classList.remove('hidden');
}

function closeAddChapterModal() {
    document.getElementById('add-chapter-modal').classList.add('hidden');
}

async function addChapterSubmit() {
    const title = document.getElementById('add-chapter-title').value.trim();
    const body = document.getElementById('add-chapter-body').value.trim();

    if (!title) {
        window.showToast("กรุณากรอกชื่อหัวข้อตอน", "error");
        return;
    }

    const newId = window.state.chapters.length > 0 ? Math.max(...window.state.chapters.map(c => c.id)) + 1 : 1;
    const newChapter = {
        id: newId,
        title: title,
        source: body || `####${title}\n\n[Add your English source text here...]`,
        target: "",
        bracketCount: 0
    };

    window.state.chapters.push(newChapter);
    await putItem('chapters', newChapter);
    
    window.state.activeChapterId = newId;
    await setMetadata('activeChapterId', newId);
    
    document.getElementById('add-chapter-title').value = '';
    document.getElementById('add-chapter-body').value = '';
    
    closeAddChapterModal();
    window.renderChapters();
    window.loadActiveChapter();
    window.showToast(`สร้างนิยาย ${title} เรียบร้อยแล้ว`, "success");
}

// DELETE CHAPTER
async function deleteChapter(id) {
    if (window.state.chapters.length <= 1) {
        window.showToast("ไม่สามารถลบตอนสุดท้ายออกได้ ต้องคงเหลือไว้ขั้นต่ำ 1 ตอน", "error");
        return;
    }
    window.state.chapters = window.state.chapters.filter(c => c.id !== id);
    await deleteItem('chapters', id);

    if (window.state.activeChapterId === id) {
        window.state.activeChapterId = window.state.chapters[0].id;
        await setMetadata('activeChapterId', window.state.activeChapterId);
    }
    window.renderChapters();
    window.loadActiveChapter();
    window.showToast("ลบตอนนิยายออกจากสารบัญแล้ว", "neutral");
}

// FILE IMPORT
function openImportModal() {
    document.getElementById('import-modal').classList.remove('hidden');
}

function closeImportModal() {
    document.getElementById('import-modal').classList.add('hidden');
}

function handleFileImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async function(event) {
        const contents = event.target.result;
        const newId = Math.max(...window.state.chapters.map(c => c.id)) + 1;
        
        const newChapter = {
            id: newId,
            title: `บทที่ ${newId} - [นำเข้า] ${file.name.replace('.txt', '')}`,
            source: contents,
            target: "",
            bracketCount: 0
        };

        window.state.chapters.push(newChapter);
        await putItem('chapters', newChapter);

        window.state.activeChapterId = newId;
        await setMetadata('activeChapterId', newId);

        window.renderChapters();
        window.loadActiveChapter();
        closeImportModal();
        window.showToast(`นำเข้าเนื้อหาจาก ${file.name} เรียบร้อยแล้ว!`, "success");
    };
    reader.readAsText(file);
}

// EDIT CHAPTER TITLE MODAL
function openEditChapterModal(id) {
    const ch = window.state.chapters.find(c => c.id === id);
    if (!ch) return;
    
    document.getElementById('edit-chapter-id').value = ch.id;
    document.getElementById('edit-chapter-title').value = ch.title;
    document.getElementById('edit-chapter-modal').classList.remove('hidden');
}

function closeEditChapterModal() {
    document.getElementById('edit-chapter-modal').classList.add('hidden');
}

async function editChapterSubmit() {
    const id = parseInt(document.getElementById('edit-chapter-id').value);
    const newTitle = document.getElementById('edit-chapter-title').value.trim();
    
    if (!newTitle) {
        window.showToast("กรุณากรอกชื่อบท", "error");
        return;
    }
    
    const ch = window.state.chapters.find(c => c.id === id);
    if (ch) {
        ch.title = newTitle;
        await putItem('chapters', ch);
        window.renderChapters();
        closeEditChapterModal();
        window.showToast("อัปเดตชื่อบทเรียบร้อยแล้ว", "success");
    }
}

export {
    renderChapters,
    selectChapter,
    loadActiveChapter,
    handleSourceInput,
    handleTargetInput,
    clearSourceEditor,
    copySourceText,
    copyTargetText,
    triggerBatchTranslate,
    openAddChapterModal,
    closeAddChapterModal,
    addChapterSubmit,
    deleteChapter,
    openImportModal,
    closeImportModal,
    handleFileImport,
    openEditChapterModal,
    closeEditChapterModal,
    editChapterSubmit
};