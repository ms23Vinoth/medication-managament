// Health metrics local storage logic
const hrStorageKey = userRef ? `health_${userRef.id}` : "health_records";

let cachedHealthRecords = [];

// Sync with Supabase on load
async function syncHealthRecords() {
    if (supabase && userRef) {
        const { data, error } = await supabase
            .from('health_records')
            .select('*')
            .eq('user_id', userRef.id)
            .order('created_at', { ascending: false });
        
        if (!error && data) {
            cachedHealthRecords = data;
            DataStorage.set(hrStorageKey, cachedHealthRecords);
        } else {
            cachedHealthRecords = DataStorage.get(hrStorageKey) || [];
        }
    } else {
        cachedHealthRecords = DataStorage.get(hrStorageKey) || [];
    }
}

function getHealthRecords() {
    return cachedHealthRecords;
}

async function saveHealthRecords(records) {
    cachedHealthRecords = records;
    DataStorage.set(hrStorageKey, records);
}

// Form Handlers
const addHealthForm = document.getElementById("addHealthForm");
if (addHealthForm) {
    addHealthForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const bp = document.getElementById("bp").value;
        const sugar = document.getElementById("sugar").value;
        const hr = document.getElementById("heartRate").value;

        const records = getHealthRecords();
        const newRecord = {
            id: Date.now(),
            bp,
            sugar,
            hr,
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        if (supabase && userRef) {
            const { data, error } = await supabase
                .from('health_records')
                .insert([
                    {
                        bp: newRecord.bp,
                        sugar: newRecord.sugar,
                        hr: newRecord.hr,
                        date: newRecord.date,
                        time: newRecord.time,
                        user_id: userRef.id
                    }
                ])
                .select();
            
            if (!error && data && data.length > 0) {
                newRecord.id = data[0].id;
            }
        }

        records.unshift(newRecord);

        // Keep last 30 entries maximum for demo scope
        if (records.length > 30) records.length = 30;

        await saveHealthRecords(records);
        addHealthForm.reset();
        
        gsap.fromTo(addHealthForm, { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.4 });
        renderHealthList();
        
        // Mock Caregiver Alert
        if (parseInt(hr) > 100 || parseInt(sugar) > 150) {
            triggerCaregiverAlert();
        }
    });
}

function renderHealthList() {
    const listEl = document.getElementById("healthList");
    if (!listEl) return;

    const records = getHealthRecords();
    listEl.innerHTML = "";

    if (records.length === 0) {
        listEl.innerHTML = `<p class="text-gray-500 text-lg p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">No vitals logged yet.</p>`;
        return;
    }

    records.forEach(rec => {
        const item = document.createElement("div");
        item.className = "p-5 bg-white dark:bg-gray-800 rounded-2xl shadow border border-gray-100 dark:border-gray-700 w-full health-item hover:shadow-lg transition";
        item.innerHTML = `
            <div class="flex justify-between items-center mb-3">
                <p class="font-bold text-gray-500 dark:text-gray-400 text-sm"><i data-lucide="calendar" class="inline w-4 h-4"></i> ${rec.date} • ${rec.time}</p>
                <span class="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold">Log #${String(rec.id).substr(-4)}</span>
            </div>
            <div class="grid grid-cols-3 gap-2">
                <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg text-center border-l-4 border-red-500">
                    <p class="text-xs text-gray-500 mb-1">Blood Pres.</p>
                    <p class="font-bold text-gray-800 dark:text-gray-100 text-sm">${rec.bp}</p>
                </div>
                <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg text-center border-l-4 border-blue-500">
                    <p class="text-xs text-gray-500 mb-1">Sugar Level</p>
                    <p class="font-bold text-gray-800 dark:text-gray-100 text-sm">${rec.sugar} <span class="text-[10px]">mg/dL</span></p>
                </div>
                <div class="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg text-center border-l-4 border-green-500">
                    <p class="text-xs text-gray-500 mb-1">Heart Rate</p>
                    <p class="font-bold text-gray-800 dark:text-gray-100 text-sm">${rec.hr} <span class="text-[10px]">bpm</span></p>
                </div>
            </div>
        `;
        listEl.appendChild(item);
    });
    
    lucide.createIcons();
    gsap.from(".health-item", { opacity: 0, y: 20, duration: 0.4, stagger: 0.1, ease: "power2.out" });
}

function triggerCaregiverAlert() {
    alert("CRITICAL HEALTH ALERT! Notifying Caregiver...");
}

// Seed mock records for demo
document.addEventListener("DOMContentLoaded", async () => {
    await syncHealthRecords();

    if (getHealthRecords().length === 0 && !localStorage.getItem("health_seeded")) {
        const dummyRecords = [
            { bp: "125/80", sugar: "102", hr: "72", date: new Date().toLocaleDateString(), time: "09:00 AM" },
            { bp: "130/85", sugar: "140", hr: "80", date: new Date(Date.now()-86400000).toLocaleDateString(), time: "08:30 AM" }
        ];

        if (supabase && userRef) {
            const dbRecords = dummyRecords.map(r => ({ ...r, user_id: userRef.id }));
            const { data, error } = await supabase.from('health_records').insert(dbRecords).select();
            if (!error && data) {
                await saveHealthRecords(data);
            } else {
                await saveHealthRecords(dummyRecords.map((r, i) => ({ ...r, id: 1001 + i })));
            }
        } else {
            await saveHealthRecords(dummyRecords.map((r, i) => ({ ...r, id: 1001 + i })));
        }
        localStorage.setItem("health_seeded", "true");
    }
    
    if(document.getElementById("healthList")) renderHealthList();
});
