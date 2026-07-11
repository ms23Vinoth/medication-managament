// Medication Logic

// Get current user details
const userRef = DataStorage.getUser();
const medStorageKey = userRef ? `meds_${userRef.id}` : "meds_demo";

let cachedMeds = [];

// Sync with Supabase on load
async function syncMeds() {
    if (supabase && userRef) {
        const { data, error } = await supabase
            .from('medications')
            .select('*')
            .eq('user_id', userRef.id)
            .order('time', { ascending: true });
        
        if (!error && data) {
            cachedMeds = data;
            DataStorage.set(medStorageKey, cachedMeds);
        } else {
            cachedMeds = DataStorage.get(medStorageKey) || [];
        }
    } else {
        cachedMeds = DataStorage.get(medStorageKey) || [];
    }
}

function getMeds() {
    return cachedMeds;
}

async function saveMeds(meds) {
    cachedMeds = meds;
    DataStorage.set(medStorageKey, meds);
    updateDashboardStats();
}

// Add medicine form
const addMedForm = document.getElementById("addMedForm");
if (addMedForm) {
    addMedForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("medName").value;
        const dosage = document.getElementById("medDosage").value;
        const time = document.getElementById("medTime").value;

        const meds = getMeds();
        const newMed = {
            id: Date.now(),
            name,
            dosage,
            time,
            status: "Pending", // Pending, Taken, Missed
            date: new Date().toISOString().split('T')[0] // today's date
        };

        if (supabase && userRef) {
            const { data, error } = await supabase
                .from('medications')
                .insert([
                    {
                        name: newMed.name,
                        dosage: newMed.dosage,
                        time: newMed.time,
                        status: newMed.status,
                        date: newMed.date,
                        user_id: userRef.id
                    }
                ])
                .select();
            
            if (!error && data && data.length > 0) {
                newMed.id = data[0].id;
            }
        }

        meds.push(newMed);
        await saveMeds(meds);

        addMedForm.reset();
        
        // GSAP form animate
        gsap.fromTo(addMedForm, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.4 });
        renderMedsList();
    });
}

async function updateMedStatus(id, newStatus) {
    const meds = getMeds();
    const idx = meds.findIndex(m => m.id === id);
    if (idx !== -1) {
        meds[idx].status = newStatus;
        await saveMeds(meds);
        renderMedsList();

        if (supabase && userRef) {
            await supabase
                .from('medications')
                .update({ status: newStatus })
                .eq('id', id);
        }
    }
}

async function deleteMed(id) {
    let meds = getMeds();
    meds = meds.filter(m => m.id !== id);
    await saveMeds(meds);
    renderMedsList();

    if (supabase && userRef) {
        await supabase
            .from('medications')
            .delete()
            .eq('id', id);
    }
}

function renderMedsList() {
    const medListEl = document.getElementById("medList");
    if (!medListEl) return;

    const meds = getMeds();
    medListEl.innerHTML = "";

    if (meds.length === 0) {
        medListEl.innerHTML = `<p class="text-gray-500 text-lg p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">No medications added yet.</p>`;
        return;
    }

    meds.sort((a,b) => a.time.localeCompare(b.time)).forEach((med, i) => {
        const item = document.createElement("div");
        item.className = "p-5 bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row justify-between items-center gap-4 med-item";
        
        let statusBadge = "";
        if (med.status === "Pending") statusBadge = `<span class="px-3 py-1 bg-yellow-100 text-yellow-700 font-bold rounded-full text-sm">Pending</span>`;
        if (med.status === "Taken") statusBadge = `<span class="px-3 py-1 bg-green-100 text-green-700 font-bold rounded-full text-sm">Taken</span>`;
        if (med.status === "Missed") statusBadge = `<span class="px-3 py-1 bg-red-100 text-red-700 font-bold rounded-full text-sm">Missed</span>`;

        item.innerHTML = `
            <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-blue-50 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <i data-lucide="pill" class="text-blue-500 w-6 h-6"></i>
                </div>
                <div>
                    <h3 class="text-xl font-bold text-gray-900 dark:text-white">${med.name}</h3>
                    <p class="text-gray-500 dark:text-gray-400">${med.dosage} • <strong class="text-blue-600 dark:text-blue-400">${med.time}</strong></p>
                </div>
            </div>
            <div class="flex items-center gap-3">
                ${statusBadge}
                ${med.status === "Pending" ? `<button onclick="updateMedStatus(${med.id}, 'Taken')" class="px-4 py-2 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition shadow">Taken</button>` : ''}
                <button onclick="deleteMed(${med.id})" class="px-3 py-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition"><i data-lucide="trash-2" class="w-5 h-5"></i></button>
            </div>
        `;
        medListEl.appendChild(item);
    });

    lucide.createIcons();
    // Stagger animation whenever list renders using GSAP
    gsap.from(".med-item", { opacity: 0, x: -20, duration: 0.4, stagger: 0.1, ease: "power2.out" });
}

// Function to update Dashboard counters and lists
function updateDashboardStats() {
    const totalCountEl = document.getElementById("totalMedCount");
    const missedCountEl = document.getElementById("missedMedCount");
    const todayCountEl = document.getElementById("todayMedCount");
    const dashMedsEl = document.getElementById("dashboardMeds");

    const meds = getMeds();

    if (totalCountEl) totalCountEl.innerText = meds.length;
    
    if (missedCountEl) {
        missedCountEl.innerText = meds.filter(m => m.status === 'Missed').length;
    }

    if (todayCountEl) {
        todayCountEl.innerText = meds.filter(m => m.status === 'Pending').length;
    }

    if (dashMedsEl) {
        dashMedsEl.innerHTML = "";
        const pendingMeds = meds.filter(m => m.status === 'Pending').sort((a,b) => a.time.localeCompare(b.time)).slice(0, 3);
        
        if (pendingMeds.length === 0) {
            dashMedsEl.innerHTML = `<p class="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-gray-500">No scheduled medication for now.</p>`;
        } else {
            pendingMeds.forEach(med => {
                const row = document.createElement("div");
                row.className = "flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-xl dash-med";
                row.innerHTML = `
                    <div>
                        <p class="font-bold text-lg dark:text-gray-200">${med.name} <span class="text-sm font-normal text-gray-500">(${med.dosage})</span></p>
                    </div>
                    <div class="text-blue-600 dark:text-blue-400 font-bold text-xl">${med.time}</div>
                `;
                dashMedsEl.appendChild(row);
            });
            gsap.from(".dash-med", { opacity: 0, scale: 0.95, y: 10, duration: 0.4, stagger: 0.1 });
        }
    }
}

// Load default fake patient data if empty ON FIRST RUN ONLY
document.addEventListener("DOMContentLoaded", async () => {
    // Initial sync
    await syncMeds();

    if (getMeds().length === 0 && !localStorage.getItem("meds_seeded")) {
        const dummyMeds = [
            { name: "Aspirin", dosage: "1 Pill", time: "08:00", status: "Taken", date: new Date().toISOString().split('T')[0] },
            { name: "Metformin", dosage: "500 mg", time: "14:30", status: "Pending", date: new Date().toISOString().split('T')[0] },
            { name: "Atorvastatin", dosage: "20 mg", time: "21:00", status: "Pending", date: new Date().toISOString().split('T')[0] }
        ];

        if (supabase && userRef) {
            const dbMeds = dummyMeds.map(m => ({ ...m, user_id: userRef.id }));
            const { data, error } = await supabase.from('medications').insert(dbMeds).select();
            if (!error && data) {
                await saveMeds(data);
            } else {
                await saveMeds(dummyMeds.map((m, i) => ({ ...m, id: 101 + i })));
            }
        } else {
            await saveMeds(dummyMeds.map((m, i) => ({ ...m, id: 101 + i })));
        }
        localStorage.setItem("meds_seeded", "true");
    }
    
    if (document.getElementById("medList")) renderMedsList();
    updateDashboardStats();
});
