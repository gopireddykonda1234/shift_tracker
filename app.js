let startTime = null;
let shifts = JSON.parse(localStorage.getItem("shifts")) || [];

function saveShifts() {
    localStorage.setItem("shifts", JSON.stringify(shifts));
}

function minutesDiff(start, end) {
    return Math.floor((end - start) / 60000);
}

document.getElementById("clockInBtn").onclick = () => {
    startTime = new Date();
    document.getElementById("status").textContent =
        "Clocked in at " + startTime.toLocaleTimeString();
};

document.getElementById("clockOutBtn").onclick = () => {
    if (!startTime) {
        alert("You must clock in first!");
        return;
    }

    const end = new Date();
    let duration = minutesDiff(startTime, end);
    let breakMinutes = duration >= 480 ? 30 : 0;

    let netMinutes = duration - breakMinutes;
    let netHours = netMinutes / 60;

    let pay = netHours * 15;

    shifts.push({
        date: startTime.toLocaleDateString(),
        start: startTime.toLocaleTimeString(),
        end: end.toLocaleTimeString(),
        hours: netHours.toFixed(2),
        holiday: false,
        pay: pay.toFixed(2)
    });

    saveShifts();
    renderShifts();

    document.getElementById("status").textContent = "Shift saved!";
    startTime = null;
};

document.getElementById("holidayBtn").onclick = () => {
    if (shifts.length === 0) {
        alert("No shifts available.");
        return;
    }

    let last = shifts[shifts.length - 1];
    last.holiday = true;
    last.pay = (last.hours * 15 * 2).toFixed(2);

    saveShifts();
    renderShifts();
};

function renderShifts() {
    const container = document.getElementById("shiftList");
    container.innerHTML = "";

    shifts.forEach(s => {
        container.innerHTML += `
            <div class="shift-item">
                <strong>${s.date}</strong><br>
                ${s.start} → ${s.end}<br>
                Hours: ${s.hours}<br>
                Pay: €${s.pay}<br>
                Holiday: ${s.holiday ? "Yes" : "No"}
            </div>
        `;
    });
}

function showTab(tab) {
    if (tab === "summary") {
        let totalHours = shifts.reduce((a, b) => a + parseFloat(b.hours), 0);
        let totalPay = shifts.reduce((a, b) => a + parseFloat(b.pay), 0);

        document.getElementById("totalHours").textContent = "Hours: " + totalHours.toFixed(2);
        document.getElementById("totalPay").textContent = "Pay: €" + totalPay.toFixed(2);

        document.getElementById("app").classList.add("hidden");
        document.getElementById("summaryTab").classList.remove("hidden");
    } else {
        backHome();
    }
}

function backHome() {
    document.getElementById("summaryTab").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
}

function exportCSV() {
    let csv = "Date,Start,End,Hours,Pay,Holiday\n";

    shifts.forEach(s => {
        csv += `${s.date},${s.start},${s.end},${s.hours},${s.pay},${s.holiday}\n`;
    });

    let blob = new Blob([csv], { type: "text/csv" });
    let url = URL.createObjectURL(blob);

    let a = document.createElement("a");
    a.href = url;
    a.download = "shift_data.csv";
    a.click();
}

renderShifts();
