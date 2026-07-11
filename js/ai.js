// AI Prediction Logic based on Medication History

async function calculateRisk() {
    if (typeof syncMeds === 'function') {
        await syncMeds();
    }
    const meds = getMeds(); // Uses global from medication.js
    let totalMeds = meds.length;
    
    // Simulate some logic if no meds exist
    if (totalMeds === 0) {
        setRiskUI("Low", 5, "You haven't added any medications yet. Start by adding your schedule.", "bg-green-500", "text-green-500");
        return;
    }

    let missedCount = meds.filter(m => m.status === 'Missed').length;
    let takenCount = meds.filter(m => m.status === 'Taken').length;
    
    // Evaluate missed ratio (out of completed + missed)
    let evaluatedMeds = missedCount + takenCount;
    if (evaluatedMeds === 0) {
        setRiskUI("Unknown", 0, "Not enough data. Please mark medicines as taken or missed.", "bg-gray-400", "text-gray-400");
        return;
    }

    let missPercentage = (missedCount / evaluatedMeds) * 100;

    if (missPercentage <= 0) {
        setRiskUI("Low Risk", 10, "Great job! You are taking all your medicines on time. Keep up the good work.", "bg-green-500", "text-green-500");
    } else if (missPercentage > 0 && missPercentage <= 25) {
        setRiskUI("Low to Medium Risk", missPercentage + 15, "You missed a few doses. Try setting louder alarms or involve a caregiver to remind you.", "bg-yellow-400", "text-yellow-500");
    } else if (missPercentage > 25 && missPercentage <= 50) {
        setRiskUI("Medium Risk", missPercentage + 15, "Warning! You are missing a significant portion of your doses. Caregiver has been alerted automatically.", "bg-orange-500", "text-orange-500");
        triggerSimulatedAlert();
    } else {
        setRiskUI("High Risk", missPercentage, "CRITICAL: You are missing over half your prescribed meds! Immediate intervention required from your caregiver or doctor.", "bg-red-500", "text-red-500");
        triggerSimulatedAlert();
    }
}

function setRiskUI(title, percentage, recommendation, barColor, textColor) {
    const riskLevelText = document.getElementById("riskLevelText");
    const aiRecommendation = document.getElementById("aiRecommendation");
    const riskBar = document.getElementById("riskBar");
    const aiIcon = document.getElementById("aiIcon");

    // Update Text
    riskLevelText.textContent = title;
    riskLevelText.className = `text-4xl md:text-6xl font-black mb-8 italic ${textColor}`;
    
    // Update Advice
    aiRecommendation.innerHTML = `<strong>AI Advice:</strong> ${recommendation}`;

    // Animate Bar Color & Width
    riskBar.className = `h-6 rounded-full transition-all duration-1000 ease-out ${barColor}`;
    
    // Animate width from 0 to target
    gsap.to(riskBar, { width: `${percentage}%`, duration: 1.5, ease: "power3.out" });
    
    // Pop animation on text
    gsap.from(riskLevelText, { scale: 0.5, opacity: 0, duration: 0.8, ease: "back.out(2)" });
    
    // Change Icon container color
    const bgMap = {
        "text-green-500": "bg-green-100",
        "text-yellow-500": "bg-yellow-100",
        "text-orange-500": "bg-orange-100",
        "text-red-500": "bg-red-100",
        "text-gray-400": "bg-gray-100"
    };
    aiIcon.className = `w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-colors duration-500 ${bgMap[textColor]}`;
    
    // Update Lucide SVG color
    const svgIcon = aiIcon.querySelector("svg");
    if(svgIcon) {
        svgIcon.setAttribute('class', `lucide lucide-brain-circuit w-12 h-12 ${textColor}`);
    }
}

function triggerSimulatedAlert() {
    setTimeout(() => {
        // Just mock an alert for realism
        const hasAlerted = localStorage.getItem("ai_alerted_today");
        if (!hasAlerted) {
            alert("AI SYSTEM MESSAGE: Caregiver has been notified of high missed doses.");
            localStorage.setItem("ai_alerted_today", "true");
        }
    }, 2000);
}
