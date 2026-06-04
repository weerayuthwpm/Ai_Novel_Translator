// IndexedDB Service Module
// OpenNovel Professional - Data Persistence Layer

const DB_NAME = 'OpenNovelDB';
const DB_VERSION = 1;

function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('chapters')) {
                db.createObjectStore('chapters', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('glossary')) {
                db.createObjectStore('glossary', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('relations')) {
                db.createObjectStore('relations', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('metadata')) {
                db.createObjectStore('metadata', { keyPath: 'key' });
            }
        };
        request.onsuccess = (e) => resolve(e.target.result);
        request.onerror = (e) => reject(e.target.error);
    });
}

function getAllItems(storeName) {
    return initDB().then(db => {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    });
}

function putItem(storeName, item) {
    return initDB().then(db => {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(item);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    });
}

function deleteItem(storeName, id) {
    return initDB().then(db => {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    });
}

function getMetadata(key, defaultValue) {
    return initDB().then(db => {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction('metadata', 'readonly');
            const store = transaction.objectStore('metadata');
            const request = store.get(key);
            request.onsuccess = () => {
                if (request.result) {
                    resolve(request.result.value);
                } else {
                    resolve(defaultValue);
                }
            };
            request.onerror = () => reject(request.error);
        });
    });
}

function setMetadata(key, value) {
    return initDB().then(db => {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction('metadata', 'readwrite');
            const store = transaction.objectStore('metadata');
            const request = store.put({ key: key, value: value });
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    });
}

// Default data seeder
const defaultChapters = [
    {
        id: 1,
        title: "บทที่ 1 - เริ่มต้นใหม่อีกครั้ง",
        source: "####Chapter 1 - Starting Over Again\n\n[[Shi Feng]] stared blankly in shock. It felt as if he had traveled through space and time.\nHe was sitting in a standard lodging room within [[Red Leaf Town]]. Was this God's Domain?",
        target: "####บทที่ 1 - เริ่มต้นใหม่อีกครั้ง\n\n[[สือเฟิง]] เฝ้ามองดูภาพรอบข้างด้วยความตกตะลึงอย่างไม่น่าเชื่อ ราวกับเขาได้ข้ามผ่านเวลาและอวกาศมา\nเขานั่งอยู่ในห้องพักมาตรฐานภายใน [[เมืองเรดลีฟ]] นี่หรือคือ ก็อดส์โดเมน?",
        bracketCount: 2
    },
    {
        id: 2,
        title: "บทที่ 2 - คำขอของเซยาร์ดฮาล",
        source: "####Chapter 2 - Seyardhal's Request\n\nHe had to raise his [[strength]] quickly. The NPC Seyardhal is looking for someone with high [[intelligence]].",
        target: "####บทที่ 2 - คำขอของเซยาร์ดฮาล\n\nเขาจำเป็นต้องยกระดับ [[ความแข็งแกร่ง]] ของเขาให้ได้อย่างรวดเร็ว ขณะนี้ NPC เซยาร์ดฮาล กำลังมองหาบุคคลที่มี [[ค่าสติปัญญา]] สูง",
        bracketCount: 2
    },
    {
        id: 3,
        title: "บทที่ 3 - [[หิมะโดดเดี่ยว]]",
        source: "####Chapter 3 - [[Lonely Snow]]\n\n[[Shi Feng]] walked on the path towards the town hall, crowded with people.\nThe less than spacious road was filled with players. They were conversing with the NPCs, taking the chance to obtain a Quest. Such a scene gave one a feeling of arriving at a market.\nUnfortunately, it was not an easy task obtaining a Quest in God's Domain. The main reason being, the NPCs had high [[intelligence]], giving them the capability to hold one-to-one conversations. Also, players must watch what they say or risk being given the cold shoulder by the NPCs. And there was a tide of players as competition; obtaining an easily found Normal Quest was truly difficult.\nAfter more than ten minutes since God's Domain started, there had yet to be a single player within [[Red Leaf Town]] to receive a Normal Quest.\nIn comparison, [[Shi Feng]]'s advantage as a reincarnated person was truly great. Not only has he received a Quest, but it was a Unique Quest; albeit a slightly damnable one. However, a Unique Quest's reward was incredibly generous. Even top-tier players who had played God's Domain for a month would drool at the reward of this Unique Quest.\nAs a person who had been reincarnated, [[Shi Feng]] had the experience of leading thousands of people while he was in [[Shadow]] Workshop. They had even built ten City States. The amount of information on God's Domain that was within his grasp far surpassed what the average player knew. It was especially true when it came to strategies on leveling up and earning money. These were the must-have essentials for a Workshop with thousands of players to grow in [[strength]].\nNow that he had been reincarnated and was playing God's Domain again, [[Shi Feng]] wanted to use this information to accumulate a significant amount of advantages. It was all to build a better foundation for his future development. So naturally, he would not be imitating the average player, wasting hours on the streets just to fight over a single Normal Quest. Even top-tier players will find it hard to catch up.",
        target: "####บทที่ 3 - [[หิมะโดดเดี่ยว]]\n\n[[สือเฟิง]] สาวเท้าก้าวไปตามเส้นทางมุ่งหน้าสู่ศาลาว่าการเมืองซึ่งเนืองแน่นไปด้วยผู้คน\n\nถนนที่ไม่ค่อยจะกว้างขวางนักเต็มไปด้วยเหล่าผู้เล่น พวกเขากำลังสนทนากับ NPC เพื่อฉวยโอกาสในการรับเควสต์ บรรยากาศเช่นนี้ให้ความรู้สึกไม่ต่างจากการเดินตลาดสดเลยแม้แต่น้อย\n\nทว่าโชคร้ายที่การรับเควสต์ใน God's Domain ไม่ใช่เรื่องง่าย เหตุผลหลักคือเหล่า NPC มี [[ค่าสติปัญญา]] สูง ทำให้พวกเขาสามารถโต้ตอบบทสนทนาแบบตัวต่อตัวได้ ยิ่งไปกว่านั้น ผู้เล่นยังต้องระมัดระวังคำพูดของตนให้ดี มิเช่นนั้นอาจถูก NPC เมินใส่เอาได้ง่ายๆ ประกอบกับการแข่งขันที่ดุเดือดจากคลื่นมหาชนผู้เล่น การจะคว้าเควสต์ปกติที่หาได้ทั่วไปจึงเป็นเรื่องที่ยากเย็นเหลือเกิน\n\nนับตั้งแต่ God's Domain เปิดให้บริการมาได้กว่า 10 นาที ยังไม่มีผู้เล่นคนไหนใน [[เมืองเรดลีฟ]] ที่สามารถรับเควสต์ปกติได้เลยสักคน\n\nในทางกลับกัน ความได้เปรียบของ [[สือเฟิง]] ในฐานะผู้ที่กลับมาเกิดใหม่นั้นถือว่ามหาศาลนัก เขาไม่เพียงแต่ได้รับเควสต์มาแล้วเท่านั้น แต่มันยังเป็นเควสต์ระดับยูนิคอีกด้วย แม้ตัวเควสต์จะดูน่าหนักใจอยู่บ้าง แต่รางวัลตอบแทนของเควสต์ระดับยูนิคนั้นเรียกได้ว่าคุ้มค่าสุดๆ ต่อให้เป็นผู้เล่นระดับท็อปที่เล่น God's Domain มานานนับเดือนก็ยังต้องต่อน้ำลายสอไปกับรางวัลของเควสต์นี้\n\nในฐานะผู้ที่กลับมาเกิดใหม่ [[สือเฟิง]] เคยมีประสบการณ์นำผู้คนนับพันสมัยที่อยู่ในเวิร์กชอป [[เงา]] พวกเขาถึงขั้นเคยสร้างรัฐเมืองขึ้นมาได้ถึง 10 แห่ง ข้อมูลเกี่ยวกับ God's Domain ที่เขามีอยู่ในมือนั้นเหนือกว่าสิ่งที่ผู้เล่นทั่วไปรู้หลายเท่าตัว โดยเฉพาะอย่างยิ่งในเรื่องกลยุทธ์การเก็บเลเวลและการหาเงิน ซึ่งเป็นสิ่งจำเป็นขั้นพื้นฐานที่เวิร์กชอปที่มีผู้เล่นนับพันต้องมีเพื่อขยาย [[ความแข็งแกร่ง]]\n\nในเมื่อเขาได้โอกาสกลับมาเกิดใหม่และได้เล่น God's Domain อีกครั้ง [[สือเฟิง]] จึงต้องการใช้ข้อมูลเหล่านี้เพื่อสะสมความได้เปรียบให้มากที่สุด เพื่อสร้างรากฐานที่มั่นคงสำหรับการพัฒนาในอนาคต ดังนั้นเขาจึงไม่คิดที่จะเลียนแบบผู้เล่นทั่วไปที่ยอมเสียเวลาเป็นชั่วโมงอยู่ตามท้องถนนเพียงเพื่อแย่งชิงเควสต์ปกติเพียงเควสต์เดียว ยิ่งไปกว่านั้น เขากำลังเริ่มต้นวางแผนเก็บเวลพรีเมียมตัวละคร",
        bracketCount: 8
    }
];

const defaultGlossary = [
    { id: 1, eng: "Shi Feng", thai: "สือเฟิง", type: "ตัวละคร" },
    { id: 2, eng: "intelligence", thai: "ค่าสติปัญญา", type: "สเตตัส" },
    { id: 3, eng: "Red Leaf Town", thai: "เมืองเรดลีฟ", type: "สถานที่" },
    { id: 4, eng: "Shadow", thai: "เงา", type: "กิลด์/กลุ่ม" },
    { id: 5, eng: "strength", thai: "ความแข็งแกร่ง", type: "สเตตัส" },
    { id: 6, eng: "Lonely Snow", thai: "หิมะโดดเดี่ยว", type: "ตัวละคร" },
    { id: 7, eng: "God's Domain", thai: "ก็อดส์โดเมน", type: "เกม" },
    { id: 8, eng: "Quest", thai: "เควสต์", type: "ระบบเกม" }
];

const defaultRelations = [
    { id: 1, name: "สือเฟิง (Shi Feng)", desc: "อดีตกิลด์มาสเตอร์ผู้ข้ามเวลามาเกิดใหม่ หัวหน้าสมาพันธ์เงาในอดีต" },
    { id: 2, name: "หิมะโดดเดี่ยว (Lonely Snow)", desc: "นักรบคลั่งอนาคตไกลที่จะมาเป็นกำลังหลักสำคัญให้แก่ทีม" }
];

// Export module
export { 
    initDB, 
    getAllItems, 
    putItem, 
    deleteItem, 
    getMetadata, 
    setMetadata,
    defaultChapters,
    defaultGlossary, 
    defaultRelations
};