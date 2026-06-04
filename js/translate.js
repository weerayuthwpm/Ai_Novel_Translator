// Translate Module - AI Translation and sandbox fallback
// OpenNovel Professional

// Note: Uses window.state and window.* functions globally for inline handler compatibility

// START AI TRANSLATION
async function startAITranslation() {
    const sourceText = document.getElementById('source-editor').value.trim();
    if (!sourceText) {
        window.showToast("กรุณากรอกต้นฉบับบทนิยายภาษาอังกฤญเพื่อแปล", "error");
        return;
    }

    const overlay = document.getElementById('translation-loader-overlay');
    const bar = document.getElementById('loader-progress-bar');
    const pct = document.getElementById('loader-percent');
    const stageText = document.getElementById('loader-stage-text');
    const detectedTerms = document.getElementById('loader-detected-terms');

    overlay.classList.remove('hidden');

    // 1. Analyze glossary
    stageText.innerText = "กำลังสแกนและเตรียมพจนานุกรมคำศัพท์...";
    bar.style.width = "20%";
    pct.innerText = "20%";
    
    const glossaryMapping = window.state.glossary.map(g => `- [[${g.eng}]] แปลเป็น [[${g.thai}]]`).join('\n');
    detectedTerms.innerText = `เตรียมพร้อมคำเฉพาะรวม ${window.state.glossary.length} คำ`;
    await new Promise(r => setTimeout(r, 700));

    // 2. Format prompt instructions
    stageText.innerText = "กำลังเตรียมโครงสร้าง Prompt ให้กับระบบโมเดล AI...";
    bar.style.width = "40%";
    pct.innerText = "40%";
    await new Promise(r => setTimeout(r, 600));

    const basePrompt = `คุณคือสุดยอดนักแปลนิยายมืออาชีพแปลจากภาษาอังกฤษเป็นไทย
คำสั่งสไตล์นิยาย: ${window.state.settings.prompt}
ข้อกำหนดในการแปล:
1. หากคำนามใดถูกห่อหุ้มในวงเล็บเหลี่ยมเช่น [[Shi Feng]] คุณต้องตรวจสอบรายการศัพท์พจนานุกรม (Glossary Mapping) ด้านล่างและแปลงคำให้ตรงเป๊ะ เช่น [[Shi Feng]] -> [[สือเฟิง]]
2. รักษารูปแบบวงเล็บเหลี่ยม [[คำแปล]] ไว้ในตำแหน่งคำนามเสมอเพื่อให้นักอ่านเข้าใจสเตตัส
3. หากคำวงเล็บใดไม่มีในพจนานุกรม ให้แปลไทยและเติมวงเล็บเหลี่ยมให้ด้วย

พจนานุกรมคำศัพท์เฉพาะ (Glossary Mapping) บังคับใช้:
${glossaryMapping}

เนื้อความนิยายต้นฉบับภาษาอังกฤญที่ต้องการให้แปล:
${sourceText}

ให้ตอบกลับเฉพาะผลลัพธ์การแปลภาษาไทยที่แปลเสร็จแล้วทันที โดยไม่มีการอธิบายสรุปหรือเขียนข้อความอื่นใดล้อมรอบ`;

    // 3. Invoke API / Sandbox Mode
    stageText.innerText = "กำลังติดต่อ Gemini 2.0 Flash เพื่อประมวลผลคำแปล...";
    bar.style.width = "70%";
    pct.innerText = "70%";

    let finalTranslation = "";
    const keyToUse = window.state.settings.apiKey;

    if (keyToUse) {
        try {
            finalTranslation = await callGeminiAPI(basePrompt, keyToUse);
        } catch (error) {
            console.error("Gemini API Error:", error);
            window.showToast("เกิดข้อผิดพลาดในการเชื่อมต่อคีย์ของคุณ ระบบจึงสลับเป็นโหมดจำลอง Sandbox เพื่อความต่อเนื่อง", "neutral");
            finalTranslation = simulateTranslationFallback(sourceText);
        }
    } else {
        await new Promise(r => setTimeout(r, 1200));
        finalTranslation = simulateTranslationFallback(sourceText);
    }

    // 4. Refining outputs
    stageText.innerText = "กำลังปรับปรุงความเรียบร้อยและสระภาษาไทยระดับพรีเมียม...";
    bar.style.width = "90%";
    pct.innerText = "90%";
    await new Promise(r => setTimeout(r, 600));

    document.getElementById('target-editor').value = finalTranslation;
    await window.handleTargetInput();

    if (window.state.highlightMode) {
        document.getElementById('target-visual-overlay').innerHTML = window.formatVisualNouns(finalTranslation, 'target');
    }

    bar.style.width = "100%";
    pct.innerText = "100%";
    await new Promise(r => setTimeout(r, 300));
    
    overlay.classList.add('hidden');
    window.showToast("การแปลด้วย AI นิยายลื่นไหลขั้นสูงเสร็จสมบูรณ์!", "success");
}

// GEMINI API CALLER
async function callGeminiAPI(prompt, apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
            temperature: window.state.settings.temperature,
            topP: 0.95
        }
    };

    let delay = 500;
    const maxRetries = 5;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`HTTP Error Status: ${response.status}`);
            }

            const json = await response.json();
            const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
                return text;
            } else {
                throw new Error("โครงสร้างคำตอบรับไม่พร้อมใช้งาน");
            }
        } catch (e) {
            if (attempt === maxRetries) {
                throw e;
            }
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2;
        }
    }
    throw new Error("API call failed after max retries");
}

// SANDBOX SIMULATOR
function simulateTranslationFallback(sourceText) {
    if (sourceText.includes("walked on the path towards the town hall")) {
        return `####บทที่ 3 - [[หิมะโดดเดี่ยว]]\n\n[[สือเฟิง]] สาวเท้าก้าวไปตามเส้นทางมุ่งหน้าสู่ศาลาว่าการเมืองซึ่งเนืองแน่นไปด้วยผู้คน\n\nถนนที่ไม่ค่อยจะกว้างขวางนักเต็มไปด้วยเหล่าผู้เล่น พวกเขากำลังสนทนากับ NPC เพื่อฉวยโอกาสในการรับเควสต์ บรรยากาศเช่นนี้ให้ความรู้สึกไม่ต่างจากการเดินตลาดสดเลยแม้แต่น้อย\n\nทว่าโชคร้ายที่การรับเควสต์ใน God's Domain ไม่ใช่เรื่องง่าย เหตุผลหลักคือเหล่า NPC มี [[ค่าสติปัญญา]] สูง ทำให้พวกเขาสามารถโต้ตอบบทสนทนาแบบตัวต่อตัวได้ ยิ่งไปกว่านั้น ผู้เล่นยังต้องระมัดระวังคำพูดของตนให้ดี มิเช่นนั้นอาจถูก NPC เมินใส่เอาได้ง่ายๆ ประกอบกับการแข่งขันที่ดุเดือดจากคลื่นมหาชนผู้เล่น การจะคว้าเควสต์ปกติที่หาได้ทั่วไปจึงเป็นเรื่องที่ยากเย็นเหลือเกิน\n\nนับตั้งแต่ God's Domain เปิดให้บริการมาได้กว่า 10 นาที ยังไม่มีผู้เล่นคนไหนใน [[เมืองเรดลีฟ]] ที่สามารถรับเควสต์ปกติได้เลยสักคน\n\nในทางกลับกัน ความได้เปรียบของ [[สือเฟิง]] ในฐานะผู้ที่กลับมาเกิดใหม่นั้นถือว่ามหาศาลนัก เขาไม่เพียงแต่ได้รับเควสต์มาแล้วเท่านั้น แต่มันยังเป็นเควสต์ระดับยูนิคอีกด้วย แม้ตัวเควสต์จะดูน่าหนักใจอยู่บ้าง แต่รางวัลตอบแทนของเควสต์ระดับยูนิคนั้นเรียกได้ว่าคุ้มค่าสุดๆ ต่อให้เป็นผู้เล่นระดับท็อปที่เล่น God's Domain มานานนับเดือนก็ยังต้องต่อน้ำลายสอไปกับรางวัลของเควสต์นี้\n\nในฐานะผู้ที่กลับมาเกิดใหม่ [[สือเฟิง]] เคยมีประสบการณ์นำผู้คนนับพันสมัยที่อยู่ในเวิร์กชอป [[เงา]] พวกเขาถึงขั้นเคยสร้างรัฐเมืองขึ้นมาได้ถึง 10 แห่ง ข้อมูลเกี่ยวกับ God's Domain ที่เขามีอยู่ในมือนนั้นเหนือกว่าสิ่งที่ผู้เล่นทั่วไปรู้หลายเท่าตัว โดยเฉพาะอย่างยิ่งในเรื่องกลยุทธ์การเก็บเลเวลและการหาเงิน ซึ่งเป็นสิ่งจำเป็นขั้นพื้นฐานที่เวิร์กชอปที่มีผู้เล่นนับพันต้องมีเพื่อขยาย [[ความแข็งแกร่ง]]\n\nในเมื่อเขาได้โอกาสกลับมาเกิดใหม่และได้เล่น God's Domain อีกครั้ง [[สือเฟิง]] จึงต้องการใช้ข้อมูลเหล่านี้เพื่อสะสมความได้เปรียบให้มากที่สุด เพื่อสร้างรากฐานที่มั่นคงสำหรับการพัฒนาในอนาคต ดังนั้นเขาจึงไม่คิดที่จะเลียนแบบผู้เล่นทั่วไปที่ยอมเสียเวลาเป็นชั่วโมงอยู่ตามท้องถนนเพียงเพื่อแย่งชิงเควสต์ปกติเพียงเควสต์เดียว ยิ่งไปกว่านั้น เขากำลังเริ่มต้นวางแผนเก็บเวลพรีเมียมตัวละคร`;
    }

    let translated = sourceText;
    translated = `#### บทแปล (แปลจำลองแบบ Sandbox ความเร็วสูง)\n\n` + translated;
    
    window.state.glossary.forEach(g => {
        const regex = new RegExp(`\\[\\[${g.eng}\\]\\]`, 'gi');
        translated = translated.replace(regex, `[[${g.thai}]]`);
    });

    translated = translated
        .replace(/walked/gi, "เดินเท้า")
        .replace(/town hall/gi, "ศาลากลาง")
        .replace(/crowded with/gi, "ที่แน่นขนัดไปด้วย")
        .replace(/people/gi, "ผู้คน");

    return translated;
}

// VISUAL HIGHLIGHT MODE
function toggleVisualHighlightMode() {
    window.state.highlightMode = !window.state.highlightMode;
    
    const srcArea = document.getElementById('source-editor');
    const tarArea = document.getElementById('target-editor');
    const srcOverlay = document.getElementById('source-visual-overlay');
    const tarOverlay = document.getElementById('target-visual-overlay');
    const btn = document.getElementById('highlight-toggle-btn');

    if (window.state.highlightMode) {
        btn.className = "p-2 text-white bg-violet-700 border border-violet-500 rounded-lg transition flex items-center gap-1.5 shadow-lg shadow-violet-900/40";
        
        srcOverlay.innerHTML = window.formatVisualNouns(srcArea.value, 'source');
        tarOverlay.innerHTML = window.formatVisualNouns(tarArea.value, 'target');
        
        srcOverlay.classList.remove('hidden');
        tarOverlay.classList.remove('hidden');
    } else {
        btn.className = "p-2 text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 transition flex items-center gap-1.5";
        srcOverlay.classList.add('hidden');
        tarOverlay.classList.add('hidden');
    }
}

export {
    startAITranslation,
    toggleVisualHighlightMode
};