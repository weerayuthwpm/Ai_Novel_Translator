// Glossary Module - Term management and chip rendering
// OpenNovel Professional

// Note: Uses window.state globally for simplicity with inline handlers

// RENDER GLOSSARY
function renderGlossary() {
    const container = document.getElementById('glossary-items-container');
    container.innerHTML = '';
    
    document.getElementById('glossary-count').innerText = `${window.state.glossary.length} คำ`;
    
    window.state.glossary.forEach(item => {
        const row = document.createElement('div');
        row.className = "bg-slate-900 hover:bg-slate-850 p-2 rounded-lg border border-slate-800 flex items-center justify-between text-xs space-x-2";
        row.innerHTML = `
            <div class="flex-1 truncate">
                <div class="flex items-center space-x-1">
                    <span class="font-mono text-cyan-400 font-bold bg-cyan-950/30 px-1 py-0.2 rounded border border-cyan-900/30">[[${item.eng}]]</span>
                    <span class="text-slate-500 text-[9px] font-semibold">${item.type || 'สัญลักษณ์'}</span>
                </div>
                <div class="mt-1 text-slate-300 font-medium">👉 [[${item.thai}]]</div>
            </div>
            <div class="flex items-center space-x-1">
                <button onclick="openEditGlossaryModal(${item.id})" class="text-slate-400 hover:text-cyan-400 p-1.5 transition" title="แก้ไขและอัปเดตทุกบท">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button onclick="deleteGlossaryTerm(${item.id})" class="text-slate-500 hover:text-rose-400 p-1.5 transition">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        `;
        container.appendChild(row);
    });
}

// ADD GLOSSARY TERM
async function addGlossaryTerm() {
    const eng = document.getElementById('add-term-eng').value.trim();
    const thai = document.getElementById('add-term-thai').value.trim();
    
    if (!eng || !thai) {
        window.showToast("กรุณากรอกทั้งคำแปลภาษาอังกฤญและภาษาไทย", "error");
        return;
    }

    const exists = window.state.glossary.some(x => x.eng.toLowerCase() === eng.toLowerCase());
    if (exists) {
        window.showToast("คำศัพท์นี้ลงบันทึกในระบบความจำอยู่แล้ว", "error");
        return;
    }

    const newTerm = {
        id: Date.now(),
        eng: eng,
        thai: thai,
        type: "คำนามเฉพาะ"
    };

    window.state.glossary.push(newTerm);
    await putItem('glossary', newTerm);
    
    document.getElementById('add-term-eng').value = '';
    document.getElementById('add-term-thai').value = '';
    
    window.renderGlossary();
    window.showToast(`เพิ่มศัพท์ [[${eng}]] สำเร็จ`, "success");
}

// DELETE GLOSSARY TERM
async function deleteGlossaryTerm(id) {
    window.state.glossary = window.state.glossary.filter(item => item.id !== id);
    await deleteItem('glossary', id);
    window.renderGlossary();
    window.showToast("ลบศัพท์เฉพาะเรียบร้อย", "neutral");
}

// FILTER GLOSSARY
function filterGlossary() {
    const query = document.getElementById('glossary-search').value.toLowerCase();
    const items = document.querySelectorAll('#glossary-items-container > div');
    
    items.forEach(item => {
        const text = item.innerText.toLowerCase();
        if (text.includes(query)) {
            item.classList.remove('hidden');
        } else {
            item.classList.add('hidden');
        }
    });
}

// FORMAT VISUAL NOUNS (chips)
function formatVisualNouns(text, panelType) {
    let html = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, '<br>');

    html = html.replace(/\[\[(.*?)\]\]/g, (match, p1) => {
        const termInGlossary = window.state.glossary.find(g => 
            g.eng.toLowerCase() === p1.toLowerCase() || 
            g.thai.toLowerCase() === p1.toLowerCase()
        );
        
        const chipColor = termInGlossary ? 'border-cyan-500 bg-cyan-950/40 text-cyan-300' : 'border-violet-500 bg-violet-950/40 text-violet-300';
        return `<span onclick="handleChipClick('${p1}', '${panelType}')" class="inline-flex items-center px-2 py-0.5 my-0.5 mx-1 rounded border ${chipColor} font-bold cursor-pointer hover:bg-slate-800 transition-all text-xs font-mono select-none">
            <i class="fa-solid fa-tag text-[8px] mr-1"></i>${p1}
        </span>`;
    });
    return html;
}

// CHIP CLICK HANDLER
function handleChipClick(word, panelType) {
    const found = window.state.glossary.find(g => 
        g.eng.toLowerCase() === word.toLowerCase() || 
        g.thai.toLowerCase() === word.toLowerCase()
    );

    if (found) {
        window.showToast(`ความจำ: [[${found.eng}]] ➡️ [[${found.thai}]] (${found.type})`, "neutral");
    } else {
        window.setActiveTab('glossary');
        if (panelType === 'source') {
            document.getElementById('add-term-eng').value = word;
            document.getElementById('add-term-thai').focus();
        } else {
            document.getElementById('add-term-thai').value = word;
            document.getElementById('add-term-eng').focus();
        }
        window.showToast(`ป้อนข้อมูลสำหรับเพิ่ม [[${word}]] เข้าความจำแล้ว`, "neutral");
    }
}

// EDIT GLOSSARY MODAL
function openEditGlossaryModal(id) {
    const item = window.state.glossary.find(g => g.id === id);
    if (!item) return;

    document.getElementById('edit-term-id').value = item.id;
    document.getElementById('edit-term-eng').value = item.eng;
    document.getElementById('edit-term-thai').value = item.thai;
    document.getElementById('edit-term-type').value = item.type || "คำนามเฉพาะ";

    document.getElementById('edit-glossary-modal').classList.remove('hidden');
}

function closeEditGlossaryModal() {
    document.getElementById('edit-glossary-modal').classList.add('hidden');
}

function closeReplacementReportModal() {
    document.getElementById('replacement-report-modal').classList.add('hidden');
}

// SMART ANALYZE BRACKET TERMS
async function smartAnalyzeBracketTerms() {
    const sourceText = document.getElementById('source-editor').value;
    const matches = sourceText.match(/\[\[(.*?)\]\]/g) || [];
    
    if (matches.length === 0) {
        window.showToast("ไม่พบคำศัพท์วงเล็บเหลี่ยม [[Noun]] ในเนื้อคบเรียนนี้", "error");
        return;
    }

    let addedCount = 0;
    for (let m of matches) {
        const rawTerm = m.replace('[[', '').replace(']]', '').trim();
        const alreadyExists = window.state.glossary.some(x => x.eng.toLowerCase() === rawTerm.toLowerCase());
        
        if (!alreadyExists && rawTerm.length > 0) {
            const newTerm = {
                id: Date.now() + Math.random(),
                eng: rawTerm,
                thai: rawTerm,
                type: "สแกนออโต้"
            };
            window.state.glossary.push(newTerm);
            await putItem('glossary', newTerm);
            addedCount++;
        }
    }

    if (addedCount > 0) {
        window.renderGlossary();
        window.showToast(`สแกนตรวจพบและนำเข้าคำศัพท์ใหม่สำเร็จ ${addedCount} คำ!`, "success");
    } else {
        window.showToast("สแกนเสร็จสิ้น: ไม่มีคำศัพท์ให้เพิ่มเติม", "neutral");
    }
}

// Export functions are attached to window by main.js
export { renderGlossary, addGlossaryTerm, deleteGlossaryTerm, filterGlossary, formatVisualNouns, handleChipClick, openEditGlossaryModal, closeEditGlossaryModal, closeReplacementReportModal, smartAnalyzeBracketTerms, saveGlossaryEdit };

// GLOBAL GLOSSARY EDIT & DISCOVER PROPAGATE SEARCH & REPLACE
async function saveGlossaryEdit() {
    const id = parseInt(document.getElementById('edit-term-id').value);
    const newEng = document.getElementById('edit-term-eng').value.trim();
    const newThai = document.getElementById('edit-term-thai').value.trim();
    const newType = document.getElementById('edit-term-type').value.trim();

    if (!newEng || !newThai) {
        window.showToast("กรุณากรอกข้อมูลให้ครบถ้วน", "error");
        return;
    }

    const itemIndex = window.state.glossary.findIndex(g => g.id === id);
    if (itemIndex === -1) return;

    const oldItem = window.state.glossary[itemIndex];
    const oldThai = oldItem.thai;
    const oldEng = oldItem.eng;

    // Update local memory
    const updatedItem = { id, eng: newEng, thai: newThai, type: newType };
    window.state.glossary[itemIndex] = updatedItem;
    
    // Sync updated glossary term to IndexedDB
    await putItem('glossary', updatedItem);

    closeEditGlossaryModal();
    window.renderGlossary();

    const updatedChapters = [];

    // Sweep and update every chapter
    for (let ch of window.state.chapters) {
        let replaced = false;
        let originalTarget = ch.target || "";
        let originalSource = ch.source || "";

        const bracketOld = `[[${oldThai}]]`;
        const bracketNew = `[[${newThai}]]`;

        let newTarget = originalTarget;
        let newSource = originalSource;

        let countTarget = 0;
        let countSource = 0;

        // Replace in target
        if (newTarget.includes(bracketOld)) {
            const regexBracket = new RegExp(escapeRegExp(bracketOld), 'g');
            newTarget = newTarget.replace(regexBracket, bracketNew);
            replaced = true;
            countTarget++;
        }
        
        if (oldThai !== newThai && newTarget.includes(oldThai)) {
            const regexPlain = new RegExp(escapeRegExp(oldThai), 'g');
            newTarget = newTarget.replace(regexPlain, newThai);
            replaced = true;
            countTarget++;
        }

        // Replace in source
        const bracketOldEng = `[[${oldEng}]]`;
        const bracketNewEng = `[[${newEng}]]`;

        if (newSource.includes(bracketOldEng)) {
            const regexBracketEng = new RegExp(escapeRegExp(bracketOldEng), 'g');
            newSource = newSource.replace(regexBracketEng, bracketNewEng);
            replaced = true;
            countSource++;
        }

        if (oldEng !== newEng && newSource.includes(oldEng)) {
            const regexPlainEng = new RegExp(escapeRegExp(oldEng), 'g');
            newSource = newSource.replace(regexPlainEng, newEng);
            replaced = true;
            countSource++;
        }

        if (replaced) {
            ch.target = newTarget;
            ch.source = newSource;
            
            // Save modified chapter to IndexedDB
            await putItem('chapters', ch);

            // Warning: Check if this chapter is written after the active translating chapter
            const isSubsequent = ch.id > window.state.activeChapterId;

            updatedChapters.push({
                title: ch.title,
                countTarget: countTarget,
                countSource: countSource,
                id: ch.id,
                isSubsequent: isSubsequent
            });
        }
    }

    // Reload UI for the currently selected chapter if it was modified
    const currentActive = window.state.chapters.find(c => c.id === window.state.activeChapterId);
    if (currentActive) {
        document.getElementById('source-editor').value = currentActive.source;
        document.getElementById('target-editor').value = currentActive.target;
        window.updateCharCounters();
        if (window.state.highlightMode) {
            document.getElementById('source-visual-overlay').innerHTML = window.formatVisualNouns(currentActive.source, 'source');
            document.getElementById('target-visual-overlay').innerHTML = window.formatVisualNouns(currentActive.target, 'target');
        }
    }

    window.renderChapters();

    // Populate and show report summary alert
    document.getElementById('report-term-name').innerText = `[[${newEng}]] ➡️ [[${newThai}]]`;
    const reportList = document.getElementById('report-chapters-list');
    reportList.innerHTML = '';

    if (updatedChapters.length > 0) {
        updatedChapters.forEach(item => {
            const chRow = document.createElement('div');
            chRow.className = "flex flex-col sm:flex-row sm:items-center justify-between p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-lg text-xs gap-2";
            
            // Warning status badge for subsequent chapters
            const subsequentBadge = item.isSubsequent 
                ? `<span class="text-[9px] bg-amber-950/60 border border-amber-800/40 text-amber-400 px-1.5 py-0.5 rounded font-bold flex items-center gap-1 flex-shrink-0"><i class="fa-solid fa-triangle-exclamation"></i>บทถัดไป</span>`
                : `<span class="text-[9px] bg-slate-850 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded flex-shrink-0">บทก่อนหน้า</span>`;

            chRow.innerHTML = `
                <div class="flex items-center space-x-2 text-slate-300 truncate">
                    <i class="fa-regular fa-file-lines text-violet-400"></i>
                    <span class="truncate font-semibold">${item.title}</span>
                    ${subsequentBadge}
                </div>
                <div class="flex items-center space-x-1.5 flex-shrink-0">
                    <span class="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-800/30 px-2 py-0.5 rounded font-mono">
                        แทนที่ ${item.countTarget} จุด
                    </span>
                    ${item.countSource > 0 ? `
                    <span class="text-[10px] bg-violet-950 text-violet-400 border border-violet-800/30 px-2 py-0.5 rounded font-mono">
                        แก้ต้นฉบับ ${item.countSource} จุด
                    </span>` : ''}
                </div>
            `;
            reportList.appendChild(chRow);
        });
        document.getElementById('replacement-report-modal').classList.remove('hidden');
        window.showToast(`อัปเดตคำเฉพาะสำเร็จ ทั่วระบบจำนวน ${updatedChapters.length} บท!`, "success");
    } else {
        window.showToast("บันทึกการตั้งค่าคำเฉพาะเรียบร้อยแล้ว", "success");
    }
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}