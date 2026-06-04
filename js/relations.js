// Relations Module - Character relationship cards
// OpenNovel Professional

// Note: Uses window.state globally for simplicity with inline handlers

// RENDER RELATIONS
function renderRelations() {
    const container = document.getElementById('relations-container');
    container.innerHTML = '';
    
    window.state.relations.forEach(card => {
        const elem = document.createElement('div');
        elem.className = "bg-slate-900 border border-slate-800/80 p-3 rounded-xl space-y-2 relative group hover:border-slate-700 transition";
        elem.innerHTML = `
            <div class="flex justify-between items-center">
                <span class="font-bold text-xs text-violet-300 flex items-center gap-1.5">
                    <i class="fa-regular fa-circle-user"></i> ${card.name}
                </span>
                <button onclick="deleteRelationCard(${card.id})" class="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition">
                    <i class="fa-solid fa-times-circle"></i>
                </button>
            </div>
            <p class="text-xs text-slate-400 leading-relaxed">${card.desc}</p>
        `;
        container.appendChild(elem);
    });
}

// ADD RELATION CARD
async function addNewRelationCard() {
    const name = prompt("ระบุชื่อตัวละครที่ต้องการบันทึก:");
    if (!name) return;
    const desc = prompt("ระบุรายละเอียดหรือความสัมพันธ์ของตัวละคร:");
    if (!desc) return;

    const newCard = {
        id: Date.now(),
        name: name,
        desc: desc
    };

    window.state.relations.push(newCard);
    await putItem('relations', newCard);
    window.renderRelations();
    window.showToast("เพิ่มข้อมูลความสัมพันธ์ตัวละครสำเร็จ", "success");
}

// DELETE RELATION CARD
async function deleteRelationCard(id) {
    window.state.relations = window.state.relations.filter(x => x.id !== id);
    await deleteItem('relations', id);
    window.renderRelations();
    window.showToast("ลบการ์ดความสัมพันธ์เรียบร้อย", "neutral");
}

export {
    renderRelations,
    addNewRelationCard,
    deleteRelationCard
};