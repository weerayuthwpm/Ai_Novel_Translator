// Export Module - File export/import functions
// OpenNovel Professional

// Note: Uses window.state and window.* functions globally

// EXPORT CLEAN TEXT (remove brackets)
function exportCleanText() {
    let targetText = document.getElementById('target-editor').value;
    const cleanText = targetText.replace(/\[\[(.*?)\]\]/g, '$1');
    window.copyTextToClipboard(cleanText);
    window.showToast("ถอดวงเล็บเหลี่ยมและคัดลอกคำแปลสะอาดแล้ว!", "success");
}

// EXPORT MARKDOWN WITH TAGS
function exportMarkdownWithTags() {
    const targetText = document.getElementById('target-editor').value;
    window.copyTextToClipboard(targetText);
    window.showToast("คัดลอกนิยายในรูปแบบ Markdown เรียบร้อย!", "success");
}

// EXPORT CURRENT CHAPTER TO FILE
function exportCurrentChapter() {
    const targetText = document.getElementById('target-editor').value;
    const element = document.createElement('a');
    const file = new Blob([targetText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    const activeCh = window.state.chapters.find(c => c.id === window.state.activeChapterId);
    element.download = `${activeCh.title}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    window.showToast("ดาวน์โหลดไฟล์นิยายลงอุปกรณ์สำเร็จแล้ว!", "success");
}

export {
    exportCleanText,
    exportMarkdownWithTags,
    exportCurrentChapter
};