// Reminder Logic with Popup Notifications
let reminderInterval;

function checkReminders() {
    if (!Date.now) return;
    const now = new Date();
    const currentMins = String(now.getMinutes()).padStart(2, '0');
    const currentHours = String(now.getHours()).padStart(2, '0');
    const currentTime = `${currentHours}:${currentMins}`;

    const meds = getMeds(); // Uses global function from medication.js
    if (!meds) return;

    meds.forEach(med => {
        if (med.status === "Pending" && med.time === currentTime && !localStorage.getItem(`reminded_${med.id}_${now.toDateString()}`)) {
            showReminderPopup(med);
            // Mark as reminded today
            localStorage.setItem(`reminded_${med.id}_${now.toDateString()}`, "true");
        }
    });

}

function showReminderPopup(med) {
    const root = document.getElementById("reminderRoot");
    if (!root) return;

    // Remove existing if any
    root.innerHTML = "";

    const overlay = document.createElement("div");
    overlay.className = "fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4";
    overlay.id = "reminderOverlay";

    const modal = document.createElement("div");
    modal.className = "bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center flex flex-col items-center reminder-modal border-4 border-blue-500";
    
    modal.innerHTML = `
        <div class="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-6 pulse-anim">
            <i data-lucide="bell-ring" class="w-10 h-10 text-blue-600"></i>
        </div>
        <h2 class="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Time for Medicine!</h2>
        <p class="text-xl text-gray-600 dark:text-gray-300 mb-8 font-semibold">Please take your <strong class="text-blue-600">${med.name}</strong> (${med.dosage})</p>
        
        <div class="flex flex-col gap-3 w-full">
            <button onclick="takeMedFromReminder(${med.id})" class="w-full p-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl text-xl shadow-lg transition">I took it</button>
            <button onclick="snoozeReminder()" class="w-full p-4 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 font-bold rounded-xl text-xl shadow transition">Snooze (10m)</button>
        </div>
    `;

    overlay.appendChild(modal);
    root.appendChild(overlay);
    lucide.createIcons();

    // GSAP animations
    gsap.from(overlay, { opacity: 0, duration: 0.3 });
    gsap.from(".reminder-modal", { scale: 0.5, opacity: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
    gsap.to(".pulse-anim", { scale: 1.1, repeat: -1, yoyo: true, duration: 0.8, ease: "power1.inOut" });
}

window.takeMedFromReminder = function(medId) {
    updateMedStatus(medId, "Taken"); // function in medication.js
    closeReminderPopup();
};

window.snoozeReminder = function() {
    closeReminderPopup();
    // In a real app we'd set a timeout for 10 mins. For demo, we just dismiss it.
    alert("Reminder snoozed for 10 minutes.");
};

window.closeReminderPopup = function() {
    const overlay = document.getElementById("reminderOverlay");
    if (overlay) {
        gsap.to(overlay, { opacity: 0, duration: 0.3, onComplete: () => overlay.remove() });
    }
};

// Start clock
document.addEventListener("DOMContentLoaded", () => {
    reminderInterval = setInterval(checkReminders, 60000); // Check every minute
    // Initial check
    setTimeout(checkReminders, 2000);
});
