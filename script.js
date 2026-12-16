// ==========================================
// CPU SCHEDULING SIMULATOR
// FCFS, SJF, SRTF, ROUND ROBIN, dan HRN
// ==========================================

const algorithm = document.getElementById("algorithm");
const processCount = document.getElementById("processCount");
const quantum = document.getElementById("quantum");
const quantumGroup = document.getElementById("quantumGroup");
const processInputs = document.getElementById("processInputs");
const generateBtn = document.getElementById("generateBtn");
const calculateBtn = document.getElementById("calculateBtn");
const ganttChart = document.getElementById("ganttChart");
const results = document.getElementById("results");
const averages = document.getElementById("averages");
const message = document.getElementById("message");
const hrnLogs = document.getElementById("hrnLogs");
const ganttExplanation = document.getElementById("ganttExplanation");

const algoBadge = document.getElementById("algoBadge");

const colors = [
    "linear-gradient(135deg, #0284c7, #38bdf8)",
    "linear-gradient(135deg, #0d9488, #2dd4bf)",
    "linear-gradient(135deg, #7c3aed, #c084fc)",
    "linear-gradient(135deg, #d97706, #fbbf24)",
    "linear-gradient(135deg, #0891b2, #67e8f9)",
    "linear-gradient(135deg, #e11d48, #fb7185)"
];

const algoLabels = {
    fcfs: "MODE: FCFS • NON-PREEMPTIVE",
    sjf: "MODE: SJF • NON-PREEMPTIVE",
    srtf: "MODE: SRTF • PREEMPTIVE",
    rr: "MODE: ROUND ROBIN • PREEMPTIVE",
    hrn: "MODE: HRN • NON-PREEMPTIVE"
};

// ==========================================
// 1. MENAMPILKAN INPUT PROSES
// ==========================================

function generateInputs() {
    const count = Number(processCount.value);

    if (!Number.isInteger(count) || count < 1 || count > 6) {
        message.classList.remove("is-info");
        message.textContent = "Jumlah proses harus antara 1 sampai 6.";
        return;
    }

    message.textContent = "";
    message.classList.remove("is-info");
    processInputs.innerHTML = "";

    for (let i = 0; i < count; i++) {
        const row = document.createElement("div");
        row.className = "process-row";

        row.innerHTML = `
            <h3>Proses P${i + 1}</h3>

            <div>
                <label>Arrival Time (AT)</label>
                <input type="number" class="at"
                       min="0" step="1" value="${i}">
            </div>

            <div>
                <label>Burst Time (BT)</label>
                <input type="number" class="bt"
                       min="1" step="1" value="${i + 3}">
            </div>
        `;

        processInputs.appendChild(row);
    }
}

// ==========================================
// 2. MENGAMBIL DATA PROSES
// ==========================================

function getProcesses() {
    const atInputs = document.querySelectorAll(".at");
    const btInputs = document.querySelectorAll(".bt");

    const processes = [];

    for (let i = 0; i < atInputs.length; i++) {
        const at = Number(atInputs[i].value);
        const bt = Number(btInputs[i].value);

        if (
            atInputs[i].value.trim() === "" ||
            btInputs[i].value.trim() === "" ||
            !Number.isInteger(at) ||
            !Number.isInteger(bt) ||
            at < 0 ||
            bt <= 0
        ) {
            throw new Error(
                `Data P${i + 1} tidak valid. AT harus 0 atau lebih dan BT harus lebih dari 0.`
            );
        }

        processes.push({
            id: `P${i + 1}`,
            at: at,
            bt: bt,
            remaining: bt,
            firstStart: null,
            ct: 0,
            order: i
        });
    }

    return processes;
}

// ==========================================
// 3. MENAMBAHKAN SEGMENT GANTT CHART
// ==========================================

function addSegment(chart, id, start, end) {
    if (end <= start) return;

    const last = chart[chart.length - 1];

    // Gabungkan proses yang sama dan berurutan
    if (last && last.id === id && last.end === start) {
        last.end = end;
    } else {
        chart.push({
            id: id,
            start: start,
            end: end
        });
    }
}

// ==========================================
// 4. ALGORITMA FCFS
// ==========================================

function runFCFS(processes) {
    const chart = [];
    let time = 0;

    const queue = [...processes].sort(
        (a, b) => a.at - b.at || a.order - b.order
    );

    for (const p of queue) {
        if (time < p.at) {
            addSegment(chart, "Idle", time, p.at);
            time = p.at;
        }

        p.firstStart = time;

        const start = time;
        time += p.bt;

        addSegment(chart, p.id, start, time);
        p.ct = time;
    }

    return chart;
}

// ==========================================
// 5. ALGORITMA SJF NON-PREEMPTIVE
// ==========================================

function runSJF(processes) {
    const chart = [];
    let time = 0;
    let completed = 0;

    while (completed < processes.length) {
        const available = processes
            .filter(p => p.at <= time && p.ct === 0)
            .sort(
                (a, b) =>
                    a.bt - b.bt ||
                    a.at - b.at ||
                    a.order - b.order
            );

        if (available.length === 0) {
            const nextArrival = Math.min(
                ...processes
                    .filter(p => p.ct === 0)
                    .map(p => p.at)
            );

            addSegment(chart, "Idle", time, nextArrival);
            time = nextArrival;
            continue;
        }

        const p = available[0];

        p.firstStart = time;

        const start = time;
        time += p.bt;

        addSegment(chart, p.id, start, time);
        p.ct = time;
        completed++;
    }

    return chart;
}

// ==========================================
// 6. ALGORITMA SRTF PREEMPTIVE
// ==========================================

function runSRTF(processes) {
    const chart = [];
    let time = 0;
    let completed = 0;

    while (completed < processes.length) {
        const available = processes
            .filter(p => p.at <= time && p.remaining > 0)
            .sort(
                (a, b) =>
                    a.remaining - b.remaining ||
                    a.at - b.at ||
                    a.order - b.order
            );

        if (available.length === 0) {
            const nextArrival = Math.min(
                ...processes
                    .filter(p => p.remaining > 0)
                    .map(p => p.at)
            );

            addSegment(chart, "Idle", time, nextArrival);
            time = nextArrival;
            continue;
        }

        const p = available[0];

        if (p.firstStart === null) {
            p.firstStart = time;
        }

        addSegment(chart, p.id, time, time + 1);

        p.remaining--;
        time++;

        if (p.remaining === 0) {
            p.ct = time;
            completed++;
        }
    }

    return chart;
}

// ==========================================
// 7. ALGORITMA ROUND ROBIN
// ==========================================

function runRR(processes, tq) {
    const chart = [];
    const queue = [];

    const sorted = [...processes].sort(
        (a, b) => a.at - b.at || a.order - b.order
    );

    let time = 0;
    let index = 0;
    let completed = 0;

    while (completed < processes.length) {

        // Masukkan proses yang sudah tiba
        while (
            index < sorted.length &&
            sorted[index].at <= time
        ) {
            queue.push(sorted[index]);
            index++;
        }

        // Jika antrean kosong, CPU Idle
        if (queue.length === 0) {
            const nextArrival = sorted[index].at;

            addSegment(chart, "Idle", time, nextArrival);
            time = nextArrival;
            continue;
        }

        const p = queue.shift();

        if (p.firstStart === null) {
            p.firstStart = time;
        }

        const duration = Math.min(tq, p.remaining);
        const start = time;

        time += duration;
        p.remaining -= duration;

        addSegment(chart, p.id, start, time);

        // Masukkan proses baru yang tiba selama eksekusi
        while (
            index < sorted.length &&
            sorted[index].at <= time
        ) {
            queue.push(sorted[index]);
            index++;
        }

        if (p.remaining > 0) {
            // Proses yang belum selesai kembali ke antrean
            queue.push(p);
        } else {
            p.ct = time;
            completed++;
        }
    }

    return chart;
}

// ==========================================
// 8. ALGORITMA HRN (NON-PREEMPTIVE)
//    Response Ratio = (Waiting Time + Burst Time) / Burst Time
//    Proses dengan RR tertinggi dijalankan lebih dulu.
// ==========================================

function runHRN(processes, logs) {
    const chart = [];
    let time = 0;
    let completed = 0;
    let pendingIdle = null;

    while (completed < processes.length) {

        // Proses yang sudah tiba dan belum selesai
        const ready = processes.filter(
            p => p.at <= time && p.remaining > 0
        );

        // Jika belum ada yang tiba, CPU Idle
        if (ready.length === 0) {
            const nextArrival = Math.min(
                ...processes
                    .filter(p => p.remaining > 0)
                    .map(p => p.at)
            );

            addSegment(chart, "Idle", time, nextArrival);
            pendingIdle = {
                start: pendingIdle ? pendingIdle.start : time,
                end: nextArrival
            };
            time = nextArrival;
            continue;
        }

        // Hitung Response Ratio tiap kandidat
        const candidates = ready.map(p => {
            const waiting = time - p.at;
            const ratio = (waiting + p.bt) / p.bt;

            return { p, waiting, ratio };
        });

        // Pilih RR tertinggi; jika sama, AT lebih awal, lalu urutan input
        candidates.sort((a, b) => {
            if (Math.abs(a.ratio - b.ratio) > 1e-9) {
                return b.ratio - a.ratio;
            }

            return a.p.at - b.p.at || a.p.order - b.p.order;
        });

        const top = candidates[0];
        const selected = top.p;

        let reason = "";
        if (candidates.length === 1) {
            reason = `${selected.id} adalah satu-satunya proses yang sudah tiba pada waktu t = ${time} (AT = ${selected.at}), sehingga langsung dipilih dengan RR = ${top.ratio.toFixed(2)}.`;
        } else {
            const second = candidates[1];
            const isTie = Math.abs(top.ratio - second.ratio) <= 1e-9;
            if (!isTie) {
                const others = candidates
                    .slice(1)
                    .map(c => `${c.p.id}: ${c.ratio.toFixed(2)}`)
                    .join(", ");
                reason = `${selected.id} memiliki nilai RR tertinggi (${top.ratio.toFixed(2)}) dibandingkan kandidat lain (${others}).`;
            } else if (selected.at !== second.p.at) {
                reason = `${selected.id} memiliki RR tertinggi (${top.ratio.toFixed(2)}) yang seri dengan ${second.p.id}, lalu menang karena Arrival Time lebih awal (AT = ${selected.at} < ${second.p.at}).`;
            } else {
                reason = `${selected.id} memiliki RR tertinggi (${top.ratio.toFixed(2)}) dan AT yang sama dengan ${second.p.id}, lalu menang berdasarkan urutan input lebih awal.`;
            }
        }

        // Non-preemptive: jalan sampai selesai
        selected.firstStart = time;

        const start = time;
        time += selected.bt;

        addSegment(chart, selected.id, start, time);

        // Simpan langkah perhitungan lengkap untuk ditampilkan
        logs.push({
            time: start,
            start: start,
            end: time,
            bt: selected.bt,
            selected: selected.id,
            idleBefore: pendingIdle,
            reason: reason,
            ganttSnapshot: chart.map(seg => ({ ...seg })),
            candidates: candidates.map(c => ({
                id: c.p.id,
                at: c.p.at,
                waiting: c.waiting,
                bt: c.p.bt,
                ratio: c.ratio
            }))
        });

        pendingIdle = null;
        selected.remaining = 0;
        selected.ct = time;
        completed++;
    }

    return chart;
}

// ==========================================
// 9. MENGHITUNG CT, TAT, WT, DAN RT
// ==========================================

function calculateMetrics(processes) {
    for (const p of processes) {
        p.tat = p.ct - p.at;
        p.wt = p.tat - p.bt;
        p.rt = p.firstStart - p.at;
    }
}

// ==========================================
// 10. MENAMPILKAN GANTT CHART
// ==========================================

function displayGantt(chart) {
    ganttChart.innerHTML = "";

    const blocks = document.createElement("div");
    blocks.className = "gantt-blocks";

    const times = document.createElement("div");
    times.className = "gantt-time";

    chart.forEach((segment, index) => {
        const duration = segment.end - segment.start;

        const block = document.createElement("div");
        block.className = "gantt-block";
        block.style.flex = `${duration} 1 0%`;
        block.style.animationDelay = `${Math.min(index * 45, 500)}ms`;

        if (segment.id === "Idle") {
            block.classList.add("is-idle");
        } else {
            block.style.background =
                colors[Number(segment.id.slice(1)) - 1];
        }

        block.textContent = segment.id;
        blocks.appendChild(block);

        const timeLabel = document.createElement("span");
        timeLabel.textContent = segment.start;
        timeLabel.style.flex = `${duration} 1 0%`;
        times.appendChild(timeLabel);
    });

    if (chart.length > 0) {
        const endLabel = document.createElement("span");
        endLabel.textContent = chart[chart.length - 1].end;
        endLabel.className = "end-time";
        times.appendChild(endLabel);
    }

    ganttChart.appendChild(blocks);
    ganttChart.appendChild(times);
}

// ==========================================
// 11. MENAMPILKAN TABEL HASIL
// ==========================================

function displayGanttExplanation(chart, selected, processes, tq) {
    if (!ganttExplanation) return;
    if (selected === "hrn" || !chart || chart.length === 0) {
        ganttExplanation.innerHTML = "";
        return;
    }

    const procMap = Object.fromEntries(processes.map(p => [p.id, p]));
    const ruleSummary = {
        fcfs: "FCFS (First Come First Served) menjalankan proses sesuai urutan waktu kedatangan (AT) paling awal secara penuh (non-preemptive).",
        sjf: "SJF (Shortest Job First) memilih proses dengan Burst Time (BT) paling kecil di antara proses yang sudah datang, lalu menjalankannya sampai selesai (non-preemptive).",
        srtf: "SRTF (Shortest Remaining Time First) selalu memilih proses dengan sisa waktu (remaining time) paling kecil dan dapat menyela proses lain jika ada proses baru yang lebih singkat (preemptive).",
        rr: `Round Robin (Time Quantum = ${tq}) membagi giliran eksekusi CPU maksimal ${tq} satuan waktu per proses secara bergantian.`
    };

    let itemsHtml = "";
    chart.forEach((seg, idx) => {
        const dur = seg.end - seg.start;
        let desc = "";
        if (seg.id === "Idle") {
            desc = `Pada detik <strong>${seg.start} → ${seg.end}</strong>, belum ada proses yang datang sehingga CPU berada dalam kondisi <strong>Idle</strong> selama ${dur} satuan waktu.`;
        } else {
            const p = procMap[seg.id];
            if (selected === "fcfs") {
                desc = `<strong>${seg.id}</strong> (AT = ${p.at}, BT = ${p.bt}) giliran tiba berikutnya, sehingga jalan penuh dari detik <strong>${seg.start} → ${seg.end}</strong>.`;
            } else if (selected === "sjf") {
                desc = `Pada detik <strong>${seg.start}</strong>, <strong>${seg.id}</strong> dipilih karena memiliki BT terkecil (${p.bt}) di antara proses yang sudah tiba, lalu jalan penuh <strong>${seg.start} → ${seg.end}</strong>.`;
            } else if (selected === "srtf") {
                desc = `Pada detik <strong>${seg.start} → ${seg.end}</strong>, CPU mengeksekusi <strong>${seg.id}</strong> selama ${dur} satuan waktu karena memiliki sisa waktu paling kecil saat itu.`;
            } else {
                desc = `<strong>${seg.id}</strong> mendapat giliran antrean Round Robin pada detik <strong>${seg.start} → ${seg.end}</strong> (${dur} satuan waktu).`;
            }
        }
        itemsHtml += `<li><span class="step-num">Langkah ${idx + 1}:</span> ${desc}</li>`;
    });

    ganttExplanation.innerHTML = `
        <div class="hrn-cheat-sheet gantt-steps-card">
            <h3>Kenapa Gantt Chart Terbentuk Seperti Ini?</h3>
            <p class="hrn-rule-note">${ruleSummary[selected] || ""}</p>
            <ol class="gantt-narrative-list">${itemsHtml}</ol>
        </div>
    `;
}

function displayResults(processes) {
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Proses</th>
                    <th>AT</th>
                    <th>BT</th>
                    <th>CT</th>
                    <th>TAT</th>
                    <th>WT</th>
                    <th>RT</th>
                </tr>
            </thead>
            <tbody>
    `;

    let breakdownHtml = "";

    for (const p of processes) {
        html += `
            <tr>
                <td>${p.id}</td>
                <td>${p.at}</td>
                <td>${p.bt}</td>
                <td>${p.ct}</td>
                <td>${p.tat}</td>
                <td>${p.wt}</td>
                <td>${p.rt}</td>
            </tr>
        `;

        breakdownHtml += `
            <div class="calc-row-item">
                <span class="calc-pid">${p.id}</span>
                <span><strong>CT</strong> = <strong>${p.ct}</strong> <em>(selesai di t = ${p.ct} pada Gantt Chart)</em></span>
                <span><strong>TAT</strong> = CT - AT = ${p.ct} - ${p.at} = <strong>${p.tat}</strong></span>
                <span><strong>WT</strong> = TAT - BT = ${p.tat} - ${p.bt} = <strong>${p.wt}</strong></span>
                <span><strong>RT</strong> = First Start - AT = ${p.firstStart} - ${p.at} = <strong>${p.rt}</strong></span>
            </div>
        `;
    }

    html += `
            </tbody>
        </table>
        <div class="formula-guide-card">
            <div class="formula-guide-header">
                <span class="guide-badge">PENJELASAN ASAL ANGKA HASIL PERHITUNGAN</span>
                <span class="formula-chips">
                    <code>CT = Waktu Selesai di Gantt Chart</code>
                    <code>TAT = CT - AT</code>
                    <code>WT = TAT - BT</code>
                    <code>RT = Mulai Pertama - AT</code>
                </span>
            </div>
            <div class="calc-breakdown-list">
                ${breakdownHtml}
            </div>
        </div>
    `;
    results.innerHTML = html;
}

// ==========================================
// 12. MENAMPILKAN RATA-RATA
// ==========================================

function displayAverages(processes) {
    const tatList = processes.map(p => p.tat);
    const wtList = processes.map(p => p.wt);
    const rtList = processes.map(p => p.rt);

    const totalTAT = tatList.reduce((sum, v) => sum + v, 0);
    const totalWT = wtList.reduce((sum, v) => sum + v, 0);
    const totalRT = rtList.reduce((sum, v) => sum + v, 0);

    const count = processes.length;
    const avgTAT = (totalTAT / count).toFixed(2);
    const avgWT = (totalWT / count).toFixed(2);
    const avgRT = (totalRT / count).toFixed(2);

    averages.innerHTML = `
        <p>Average Turnaround Time
            <strong>${avgTAT}</strong>
            <small class="avg-formula">Semua nilai TAT dijumlahkan (${tatList.join(" + ")} = ${totalTAT}), lalu dibagi ${count} proses = ${avgTAT}</small>
        </p>

        <p>Average Waiting Time
            <strong>${avgWT}</strong>
            <small class="avg-formula">Semua nilai WT dijumlahkan (${wtList.join(" + ")} = ${totalWT}), lalu dibagi ${count} proses = ${avgWT}</small>
        </p>

        <p>Average Response Time
            <strong>${avgRT}</strong>
            <small class="avg-formula">Semua nilai RT dijumlahkan (${rtList.join(" + ")}) = ${totalRT}, lalu dibagi ${count} proses = ${avgRT}</small>
        </p>
    `;
}

// ==========================================
// 13. MENAMPILKAN LOG PERHITUNGAN HRN
// ==========================================

function displayHRNLogs(logs) {
    if (!logs || logs.length === 0) {
        hrnLogs.innerHTML = "";
        return;
    }

    let html = `
        <div class="hrn-cheat-sheet">
            <h3>Langkah Gantt Chart & Perhitungan HRN</h3>
            <p class="hrn-rule-note">
                <strong>Cara kerja HRN (Non-Preemptive):</strong>
                Satu proses jalan dulu penuh sampai selesai. Setelah selesai, cek proses yang sudah datang lalu hitung
                <code>WT = waktu sekarang - AT</code> dan
                <code>RR = (WT + BT) / BT</code>.
                Proses dengan <strong>RR tertinggi</strong> dipilih ke Gantt Chart berikutnya.
            </p>
        </div>
    `;

    logs.forEach((log, i) => {
        const idleNotice = log.idleBefore
            ? `<div class="hrn-idle-note">❄ <strong>CPU Idle [${log.idleBefore.start} → ${log.idleBefore.end}]:</strong> Tidak ada proses yang tiba pada t = ${log.idleBefore.start}, sehingga CPU menunggu hingga t = ${log.idleBefore.end}.</div>`
            : "";

        const candidateNames = log.candidates.map(c => c.id).join(", ");
        let stepStory = "";
        if (i === 0) {
            stepStory = log.candidates.length === 1
                ? `Pada detik ke-<strong>${log.time}</strong>, baru proses <strong>${log.selected}</strong> yang sudah datang (AT = ${log.candidates[0].at}, BT = ${log.bt}).`
                : `Pada detik ke-<strong>${log.time}</strong>, ada ${log.candidates.length} proses yang sudah datang (${candidateNames}). Sekarang kita hitung RR-nya:`;
        } else {
            const prev = logs[i - 1];
            stepStory = log.candidates.length === 1
                ? `Begitu <strong>${prev.selected}</strong> selesai di detik <strong>${log.time}</strong>, proses yang tersisa tinggal <strong>${log.selected}</strong>.`
                : `Begitu <strong>${prev.selected}</strong> selesai di detik <strong>${log.time}</strong>, ${log.candidates.length} proses lainnya (${candidateNames}) sudah datang. Sekarang baru kita hitung Waiting Time (<code>${log.time} - AT</code>) dan Response Ratio-nya:`;
        }

        const ganttTrackPills = log.ganttSnapshot
            .map(seg => {
                const cls = seg.id === "Idle" ? "step-pill is-idle" : "step-pill";
                return `<span class="${cls}">${seg.id} [${seg.start}–${seg.end}]</span>`;
            })
            .join(`<span class="step-arrow">→</span>`);

        html += `
            <div class="hrn-log-card">
                ${idleNotice}
                <div class="hrn-step-head">
                    <h4>Langkah ${i + 1} — Evaluasi pada Waktu t = ${log.time}</h4>
                    <span class="hrn-step-exec">Eksekusi: ${log.selected} (${log.start} → ${log.end})</span>
                </div>
                <p class="step-story">${stepStory}</p>
                <div class="hrn-table-scroll">
                    <table class="hrn-table">
                        <thead>
                            <tr>
                                <th>Proses</th>
                                <th>AT</th>
                                <th>WT = t - AT</th>
                                <th>BT</th>
                                <th>Perhitungan RR = (WT + BT) / BT</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

        for (const c of log.candidates) {
            const isWinner = c.id === log.selected;
            html += `
                <tr class="${isWinner ? "hrn-winner-row" : ""}">
                    <td>${c.id}${isWinner ? " ★" : ""}</td>
                    <td>${c.at}</td>
                    <td>${log.time} - ${c.at} = <strong>${c.waiting}</strong></td>
                    <td>${c.bt}</td>
                    <td>(${c.waiting} + ${c.bt}) / ${c.bt} = <strong>${c.ratio.toFixed(2)}</strong></td>
                </tr>
            `;
        }

        html += `
                        </tbody>
                    </table>
                </div>
                <div class="hrn-reason-box">
                    <p><strong>Kenapa ${log.selected} duluan?</strong> ${log.reason} Karena HRN non-preemptive, <strong>${log.selected}</strong> jalan penuh dari detik <code>${log.start} → ${log.end}</code>.</p>
                    <div class="hrn-gantt-progress">
                        <span class="progress-label">Gantt Chart s/d Langkah ${i + 1}:</span>
                        <div class="progress-pills">${ganttTrackPills}</div>
                    </div>
                </div>
            </div>
        `;
    });

    hrnLogs.innerHTML = html;
}

// ==========================================
// 14. MENJALANKAN PERHITUNGAN
// ==========================================

function calculateScheduling() {
    try {
        message.textContent = "";
        message.classList.remove("is-info");
        hrnLogs.innerHTML = "";
        if (ganttExplanation) ganttExplanation.innerHTML = "";

        const processes = getProcesses();
        const selected = algorithm.value;

        let chart = [];
        let tqUsed = null;

        if (selected === "fcfs") {
            chart = runFCFS(processes);
        } else if (selected === "sjf") {
            chart = runSJF(processes);
        } else if (selected === "srtf") {
            chart = runSRTF(processes);
        } else if (selected === "hrn") {
            const logs = [];
            chart = runHRN(processes, logs);
            displayHRNLogs(logs);
        } else if (selected === "rr") {
            const tq = Number(quantum.value);

            if (
                quantum.value.trim() === "" ||
                !Number.isInteger(tq) ||
                tq <= 0
            ) {
                throw new Error("Time Quantum harus bilangan bulat lebih dari 0.");
            }

            tqUsed = tq;
            chart = runRR(processes, tq);
        }

        calculateMetrics(processes);

        displayGantt(chart);
        displayGanttExplanation(chart, selected, processes, tqUsed);
        displayResults(processes);
        displayAverages(processes);

    } catch (error) {
        message.textContent = error.message;
    }
}

// ==========================================
// 15. EVENT LISTENER
// ==========================================

function updateAlgoBadge() {
    if (!algoBadge) return;
    const label = algoLabels[algorithm.value] || "MODE: ACTIVE";
    algoBadge.innerHTML = `<span class="pulse-dot"></span>${label}`;
}

generateBtn.addEventListener("click", (e) => {
    generateInputs();
    if (window.spawnCryoBurst) {
        const rect = generateBtn.getBoundingClientRect();
        window.spawnCryoBurst(
            e.clientX || rect.left + rect.width / 2,
            e.clientY || rect.top + rect.height / 2,
            14
        );
    }
});

calculateBtn.addEventListener("click", (e) => {
    calculateScheduling();
    if (window.spawnCryoBurst) {
        const rect = calculateBtn.getBoundingClientRect();
        window.spawnCryoBurst(
            e.clientX || rect.left + rect.width / 2,
            e.clientY || rect.top + rect.height / 2,
            24
        );
    }
});

algorithm.addEventListener("change", () => {
    quantumGroup.hidden = algorithm.value !== "rr";
    updateAlgoBadge();
});

// Input awal otomatis ditampilkan
updateAlgoBadge();
generateInputs();

// ==========================================
// 15B. MEDIA PEMBELAJARAN HRN (TAB, LATIHAN ACAK & PENILAIAN)
// ==========================================

(function initLearningMedia() {
    const toggleBtn = document.getElementById("toggleLearningBtn");
    const learningBody = document.getElementById("learningBody");
    const tabBtns = document.querySelectorAll(".tab-btn");
    const tabPanels = document.querySelectorAll(".tab-panel");

    const quizRandNoIdleBtn = document.getElementById("quizRandNoIdle");
    const quizRandIdleBtn = document.getElementById("quizRandIdle");
    const quizPreset1Btn = document.getElementById("quizPreset1");
    const quizPreset2Btn = document.getElementById("quizPreset2");
    const loadQuizToSimBtn = document.getElementById("loadQuizToSimBtn");
    const checkQuizBtn = document.getElementById("checkQuizBtn");
    const resetQuizBtn = document.getElementById("resetQuizBtn");
    const toggleQuizSolutionBtn = document.getElementById("toggleQuizSolutionBtn");

    const quizModeBadge = document.getElementById("quizModeBadge");
    const quizProblemTitle = document.getElementById("quizProblemTitle");
    const quizTableContainer = document.getElementById("quizTableContainer");
    const quizOrderGrid = document.getElementById("quizOrderGrid");
    const quizAvgTatInput = document.getElementById("quizAvgTatInput");
    const quizAvgWtInput = document.getElementById("quizAvgWtInput");
    const quizAvgTatStatus = document.getElementById("quizAvgTatStatus");
    const quizAvgWtStatus = document.getElementById("quizAvgWtStatus");
    const quizFeedback = document.getElementById("quizFeedback");
    const quizSolutionBox = document.getElementById("quizSolutionBox");

    const fixedPresets = {
        latihan1: {
            badge: "SOAL TETAP 1 • TANPA IDLE",
            isIdleMode: false,
            title: "Latihan HRN 6 Proses — Kasus Standar (Ada Tie-Breaker RR)",
            items: [
                { at: 0, bt: 4 },
                { at: 1, bt: 2 },
                { at: 2, bt: 5 },
                { at: 3, bt: 1 },
                { at: 4, bt: 4 },
                { at: 5, bt: 2 }
            ]
        },
        latihan2: {
            badge: "SOAL TETAP 2 • ADA IDLE",
            isIdleMode: true,
            title: "Latihan HRN 6 Proses — Kasus AT Acak & CPU Idle",
            items: [
                { at: 3, bt: 4 },
                { at: 0, bt: 1 },
                { at: 5, bt: 5 },
                { at: 4, bt: 2 },
                { at: 15, bt: 2 },
                { at: 10, bt: 3 }
            ]
        }
    };

    let currentQuiz = null;
    let currentSolution = null;
    let randomCounter = 0;

    function randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function solveQuizItems(items) {
        const procs = items.map((x, idx) => ({
            id: `P${idx + 1}`,
            at: x.at,
            bt: x.bt,
            remaining: x.bt,
            firstStart: null,
            ct: 0,
            order: idx
        }));
        const logs = [];
        const chart = runHRN(procs, logs);
        calculateMetrics(procs);

        const n = procs.length;
        const totalTAT = procs.reduce((sum, p) => sum + p.tat, 0);
        const totalWT = procs.reduce((sum, p) => sum + p.wt, 0);
        const totalRT = procs.reduce((sum, p) => sum + p.rt, 0);

        return {
            chart,
            logs,
            processes: procs,
            order: logs.map((l) => l.selected),
            hasIdle: chart.some((seg) => seg.id === "Idle"),
            totalTAT,
            totalWT,
            totalRT,
            avgTAT: totalTAT / n,
            avgWT: totalWT / n,
            avgRT: totalRT / n
        };
    }

    function generateRandomProblem(wantIdle) {
        randomCounter++;
        for (let attempt = 0; attempt < 40; attempt++) {
            let items = [];
            if (!wantIdle) {
                const ats = [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
                items = [
                    { at: 0, bt: randInt(3, 6) },
                    ...ats.map((at) => ({ at, bt: randInt(1, 6) }))
                ];
            } else {
                const earlyBt = randInt(1, 2);
                const afterIdle = earlyBt + randInt(1, 3);
                const rawAts = [
                    0,
                    afterIdle,
                    afterIdle + randInt(1, 2),
                    afterIdle + randInt(2, 4),
                    afterIdle + randInt(5, 8),
                    afterIdle + randInt(9, 13)
                ];
                // Acak posisi proses selain P2 atau acak seluruh urutan P1..P6
                const paired = rawAts.map((at, idx) => ({
                    at,
                    bt: idx === 0 ? earlyBt : randInt(1, 6)
                }));
                items = paired.sort(() => Math.random() - 0.5);
            }

            const sol = solveQuizItems(items);
            if (sol.hasIdle === wantIdle) {
                return {
                    badge: wantIdle
                        ? `SOAL ACAK #${randomCounter} • ADA IDLE`
                        : `SOAL ACAK #${randomCounter} • TANPA IDLE`,
                    isIdleMode: wantIdle,
                    title: wantIdle
                        ? "Latihan Acak 6 Proses — Ada Jeda CPU Idle & AT Acak"
                        : "Latihan Acak 6 Proses — Tanpa CPU Idle",
                    items
                };
            }
        }

        return wantIdle ? fixedPresets.latihan2 : fixedPresets.latihan1;
    }

    function clearQuizFeedback() {
        if (quizFeedback) {
            quizFeedback.hidden = true;
            quizFeedback.className = "quiz-feedback";
            quizFeedback.innerHTML = "";
        }
        document.querySelectorAll(".quiz-order-select").forEach((sel) => {
            sel.classList.remove("is-input-correct", "is-input-wrong");
        });
        document.querySelectorAll(".quiz-slot-status").forEach((st) => {
            st.textContent = "";
            st.className = "field-status quiz-slot-status";
        });
        [quizAvgTatInput, quizAvgWtInput].forEach((inp) => {
            if (inp) inp.classList.remove("is-input-correct", "is-input-wrong");
        });
        [quizAvgTatStatus, quizAvgWtStatus].forEach((st) => {
            if (st) {
                st.textContent = "";
                st.className = "field-status";
            }
        });
    }

    function renderSolutionBox(sol) {
        if (!quizSolutionBox) return;
        const ganttStr = sol.chart.map((c) => `${c.id}[${c.start}-${c.end}]`).join(" | ");
        const stepLines = sol.logs
            .map((l, idx) => {
                const idleTxt = l.idleBefore
                    ? `<li><strong>t = ${l.idleBefore.start} → ${l.idleBefore.end} (CPU Idle):</strong> Belum ada proses tiba.</li>`
                    : "";
                const candTxt = l.candidates
                    .map((c) => `${c.id}=${c.ratio.toFixed(2)}`)
                    .join(", ");
                return `${idleTxt}<li><strong>Langkah ${idx + 1} (t = ${l.time}):</strong> ${candTxt} → pilih <strong>${l.selected}</strong> (<code>${l.start} → ${l.end}</code>)</li>`;
            })
            .join("");

        quizSolutionBox.innerHTML = `
            <p><strong>Gantt Chart:</strong> <code>${ganttStr}</code></p>
            <p><strong>Urutan Eksekusi:</strong> <code>${sol.order.join(" → ")}</code></p>
            <ul>${stepLines}</ul>
            <p class="quiz-avg-line">
                <strong>Rata-rata:</strong>
                Avg TAT = <code>${sol.totalTAT} / 6 = ${sol.avgTAT.toFixed(2)}</code> |
                Avg WT = <code>${sol.totalWT} / 6 = ${sol.avgWT.toFixed(2)}</code> |
                Avg RT = <code>${sol.avgRT.toFixed(2)}</code>
            </p>
        `;
    }

    function renderQuizProblem(problem) {
        currentQuiz = problem;
        currentSolution = solveQuizItems(problem.items);

        if (quizModeBadge) {
            quizModeBadge.textContent = problem.badge;
            quizModeBadge.classList.toggle("quiz-badge-idle", Boolean(problem.isIdleMode));
        }
        if (quizProblemTitle) {
            quizProblemTitle.textContent = problem.title;
        }

        if (quizTableContainer) {
            const heads = problem.items.map((_, i) => `<th>P${i + 1}</th>`).join("");
            const ats = problem.items.map((x) => `<td>${x.at}</td>`).join("");
            const bts = problem.items.map((x) => `<td>${x.bt}</td>`).join("");
            quizTableContainer.innerHTML = `
                <table class="quiz-table">
                    <thead>
                        <tr><th>Proses</th>${heads}</tr>
                    </thead>
                    <tbody>
                        <tr><td><strong>AT</strong></td>${ats}</tr>
                        <tr><td><strong>BT</strong></td>${bts}</tr>
                    </tbody>
                </table>
            `;
        }

        if (quizOrderGrid) {
            const options = problem.items
                .map((_, i) => `<option value="P${i + 1}">P${i + 1}</option>`)
                .join("");
            quizOrderGrid.innerHTML = problem.items
                .map(
                    (_, i) => `
                    <div class="quiz-order-slot">
                        <label for="quizOrder${i}">Urutan Ke-${i + 1}</label>
                        <select id="quizOrder${i}" class="quiz-order-select" data-slot="${i}">
                            <option value="">-- Pilih --</option>
                            ${options}
                        </select>
                        <span class="field-status quiz-slot-status" id="quizSlotStatus${i}"></span>
                    </div>
                `
                )
                .join("");
        }

        if (quizAvgTatInput) quizAvgTatInput.value = "";
        if (quizAvgWtInput) quizAvgWtInput.value = "";
        clearQuizFeedback();

        renderSolutionBox(currentSolution);
        if (quizSolutionBox) quizSolutionBox.hidden = true;
        if (toggleQuizSolutionBtn) {
            toggleQuizSolutionBtn.setAttribute("aria-expanded", "false");
            toggleQuizSolutionBtn.textContent = "❄ Lihat Kunci Jawaban";
        }
    }

    function resetQuizInputs() {
        document.querySelectorAll(".quiz-order-select").forEach((sel) => {
            sel.value = "";
        });
        if (quizAvgTatInput) quizAvgTatInput.value = "";
        if (quizAvgWtInput) quizAvgWtInput.value = "";
        clearQuizFeedback();
    }

    function checkQuizAnswers(e) {
        if (!currentSolution) return;
        clearQuizFeedback();

        const selects = Array.from(document.querySelectorAll(".quiz-order-select"));
        let score = 0;
        const totalQuestions = selects.length + 2;
        let hasEmpty = false;

        selects.forEach((sel, idx) => {
            const expected = currentSolution.order[idx];
            const statusEl = document.getElementById(`quizSlotStatus${idx}`);
            if (!sel.value) {
                hasEmpty = true;
                sel.classList.add("is-input-wrong");
                if (statusEl) {
                    statusEl.classList.add("is-wrong");
                    statusEl.textContent = "Belum dipilih";
                }
            } else if (sel.value === expected) {
                score++;
                sel.classList.add("is-input-correct");
                if (statusEl) {
                    statusEl.classList.add("is-correct");
                    statusEl.textContent = "✔ Benar";
                }
            } else {
                sel.classList.add("is-input-wrong");
                if (statusEl) {
                    statusEl.classList.add("is-wrong");
                    statusEl.textContent = `✘ Seharusnya ${expected}`;
                }
            }
        });

        const checkNumeric = (inputEl, statusEl, expectedVal) => {
            if (!inputEl) return;
            const raw = inputEl.value.trim();
            const parsed = Number(raw);
            if (raw === "" || Number.isNaN(parsed)) {
                hasEmpty = true;
                inputEl.classList.add("is-input-wrong");
                if (statusEl) {
                    statusEl.classList.add("is-wrong");
                    statusEl.textContent = "Belum diisi";
                }
            } else if (Math.abs(parsed - expectedVal) <= 0.02) {
                score++;
                inputEl.classList.add("is-input-correct");
                if (statusEl) {
                    statusEl.classList.add("is-correct");
                    statusEl.textContent = `✔ Tepat (${expectedVal.toFixed(2)})`;
                }
            } else {
                inputEl.classList.add("is-input-wrong");
                if (statusEl) {
                    statusEl.classList.add("is-wrong");
                    statusEl.textContent = `✘ Seharusnya ${expectedVal.toFixed(2)}`;
                }
            }
        };

        checkNumeric(quizAvgTatInput, quizAvgTatStatus, currentSolution.avgTAT);
        checkNumeric(quizAvgWtInput, quizAvgWtStatus, currentSolution.avgWT);

        if (quizFeedback) {
            const pct = Math.round((score / totalQuestions) * 100);
            quizFeedback.hidden = false;
            if (score === totalQuestions) {
                quizFeedback.classList.add("is-perfect");
                quizFeedback.innerHTML = `<strong>🏆 Skor ${score}/${totalQuestions} (${pct}%): SEMPURNA!</strong> Semua urutan eksekusi HRN serta Average TAT &amp; WT benar semua!`;
                if (window.spawnCryoBurst) {
                    const rect = checkQuizBtn.getBoundingClientRect();
                    window.spawnCryoBurst(
                        (e && e.clientX) || rect.left + rect.width / 2,
                        (e && e.clientY) || rect.top + rect.height / 2,
                        28
                    );
                }
            } else if (hasEmpty && score === 0) {
                quizFeedback.classList.add("is-error");
                quizFeedback.innerHTML = `<strong>⚠ Lengkapi dulu isiannya!</strong> Pilih urutan <code>P1</code>–<code>P6</code> dan isi perkiraan Average TAT &amp; WT, lalu cek lagi.`;
            } else {
                quizFeedback.classList.add("is-partial");
                quizFeedback.innerHTML = `<strong>❄ Skor ${score}/${totalQuestions} (${pct}%)</strong> — Kotak merah menunjukkan jawaban yang masih perlu dikoreksi. Klik <strong>Lihat Kunci Jawaban</strong> atau <strong>Isi Soal Ini ke Simulator</strong> untuk melihat pembahasan lengkapnya.`;
            }
        }
    }

    if (toggleBtn && learningBody) {
        toggleBtn.addEventListener("click", () => {
            const willHide = !learningBody.hidden;
            learningBody.hidden = willHide;
            toggleBtn.setAttribute("aria-expanded", String(!willHide));
            toggleBtn.innerHTML = `<span>${willHide ? "Tampilkan Materi" : "Sembunyikan Materi"}</span>`;
        });
    }

    tabBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetName = btn.dataset.tab;
            tabBtns.forEach((b) => {
                const active = b === btn;
                b.classList.toggle("is-active", active);
                b.setAttribute("aria-selected", String(active));
            });
            tabPanels.forEach((panel) => {
                const active = panel.id === `tab-${targetName}`;
                panel.classList.toggle("is-active", active);
                panel.hidden = !active;
            });
        });
    });

    if (quizRandNoIdleBtn) {
        quizRandNoIdleBtn.addEventListener("click", () => renderQuizProblem(generateRandomProblem(false)));
    }
    if (quizRandIdleBtn) {
        quizRandIdleBtn.addEventListener("click", () => renderQuizProblem(generateRandomProblem(true)));
    }
    if (quizPreset1Btn) {
        quizPreset1Btn.addEventListener("click", () => renderQuizProblem(fixedPresets.latihan1));
    }
    if (quizPreset2Btn) {
        quizPreset2Btn.addEventListener("click", () => renderQuizProblem(fixedPresets.latihan2));
    }
    if (checkQuizBtn) {
        checkQuizBtn.addEventListener("click", checkQuizAnswers);
    }
    if (resetQuizBtn) {
        resetQuizBtn.addEventListener("click", resetQuizInputs);
    }
    if (toggleQuizSolutionBtn && quizSolutionBox) {
        toggleQuizSolutionBtn.addEventListener("click", () => {
            const willShow = quizSolutionBox.hidden;
            quizSolutionBox.hidden = !willShow;
            toggleQuizSolutionBtn.setAttribute("aria-expanded", String(willShow));
            toggleQuizSolutionBtn.textContent = willShow
                ? "❄ Sembunyikan Kunci Jawaban"
                : "❄ Lihat Kunci Jawaban";
        });
    }
    if (loadQuizToSimBtn) {
        loadQuizToSimBtn.addEventListener("click", (e) => {
            if (!currentQuiz) return;

            algorithm.value = "hrn";
            quantumGroup.hidden = true;
            updateAlgoBadge();

            processCount.value = String(currentQuiz.items.length);
            generateInputs();

            const atInputs = document.querySelectorAll(".at");
            const btInputs = document.querySelectorAll(".bt");
            currentQuiz.items.forEach((item, idx) => {
                if (atInputs[idx]) atInputs[idx].value = String(item.at);
                if (btInputs[idx]) btInputs[idx].value = String(item.bt);
            });

            message.classList.add("is-info");
            message.textContent = `${currentQuiz.badge} berhasil diisikan ke input! Klik "Hitung Penjadwalan" untuk melihat Gantt Chart & pembahasannya.`;

            const inputPanel = document.getElementById("inputPanel");
            if (inputPanel && typeof inputPanel.scrollIntoView === "function") {
                inputPanel.scrollIntoView({ behavior: "smooth", block: "start" });
            }

            if (window.spawnCryoBurst) {
                const rect = loadQuizToSimBtn.getBoundingClientRect();
                window.spawnCryoBurst(
                    (e && e.clientX) || rect.left + rect.width / 2,
                    (e && e.clientY) || rect.top + rect.height / 2,
                    18
                );
            }
        });
    }

    // Muat soal latihan awal
    renderQuizProblem(fixedPresets.latihan1);
})();

// ==========================================
// 16. CRYO-ANIME ICE PARTICLE ENGINE
// ==========================================

(function initIceCanvas() {
    const canvas = document.getElementById("iceCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakes = [];
    const shards = [];
    const bursts = [];

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener("resize", resize);

    function createFlake(randomY = false) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -12,
            r: 1.2 + Math.random() * 2.8,
            vy: 0.45 + Math.random() * 1.15,
            vx: (Math.random() - 0.5) * 0.5,
            alpha: 0.25 + Math.random() * 0.65,
            sway: Math.random() * Math.PI * 2,
            isCrystal: Math.random() > 0.78
        };
    }

    function createShard(randomY = false) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : height + 20,
            size: 5 + Math.random() * 8,
            vy: -(0.22 + Math.random() * 0.48),
            vx: (Math.random() - 0.5) * 0.28,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.014,
            alpha: 0.14 + Math.random() * 0.24
        };
    }

    const flakeCount = prefersReducedMotion ? 24 : Math.min(72, Math.floor(width / 18));
    const shardCount = prefersReducedMotion ? 6 : 16;

    for (let i = 0; i < flakeCount; i++) flakes.push(createFlake(true));
    for (let i = 0; i < shardCount; i++) shards.push(createShard(true));

    function spawnCryoBurst(x, y, count = 16) {
        if (prefersReducedMotion) return;
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
            const speed = 1.6 + Math.random() * 3.8;
            bursts.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 2 + Math.random() * 4,
                life: 1,
                decay: 0.02 + Math.random() * 0.02,
                angle: Math.random() * Math.PI
            });
        }
    }

    window.spawnCryoBurst = spawnCryoBurst;

    let lastTrail = 0;
    window.addEventListener("mousemove", (e) => {
        if (prefersReducedMotion) return;
        const now = performance.now();
        if (now - lastTrail < 38) return;
        lastTrail = now;

        bursts.push({
            x: e.clientX + (Math.random() - 0.5) * 10,
            y: e.clientY + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 0.7,
            vy: 0.35 + Math.random() * 0.8,
            size: 1.8 + Math.random() * 2.5,
            life: 0.85,
            decay: 0.03,
            angle: Math.random() * Math.PI
        });
    });

    function drawDiamond(x, y, size, angle, alpha, fillStyle) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(size * 0.58, 0);
        ctx.lineTo(0, size);
        ctx.lineTo(-size * 0.58, 0);
        ctx.closePath();
        ctx.fillStyle = fillStyle;
        ctx.fill();
        ctx.strokeStyle = "rgba(224, 242, 254, 0.7)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
    }

    function drawSnowStar(x, y, r, alpha) {
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(-r * 1.6, 0);
            ctx.lineTo(r * 1.6, 0);
            ctx.stroke();
        }
        ctx.restore();
    }

    function tick() {
        ctx.clearRect(0, 0, width, height);

        for (const f of flakes) {
            if (!prefersReducedMotion) {
                f.sway += 0.015;
                f.y += f.vy;
                f.x += f.vx + Math.sin(f.sway) * 0.25;
            }

            if (f.y > height + 14) {
                f.y = -10;
                f.x = Math.random() * width;
            }
            if (f.x > width + 14) f.x = -10;
            if (f.x < -14) f.x = width + 10;

            if (f.isCrystal) {
                drawSnowStar(f.x, f.y, f.r, f.alpha);
            } else {
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(186, 230, 253, ${f.alpha})`;
                ctx.fill();
            }
        }

        for (const s of shards) {
            if (!prefersReducedMotion) {
                s.y += s.vy;
                s.x += s.vx;
                s.angle += s.spin;
            }

            if (s.y < -25) {
                s.y = height + 25;
                s.x = Math.random() * width;
            }

            drawDiamond(
                s.x,
                s.y,
                s.size,
                s.angle,
                s.alpha,
                "rgba(103, 232, 249, 0.25)"
            );
        }

        for (let i = bursts.length - 1; i >= 0; i--) {
            const b = bursts[i];
            b.x += b.vx;
            b.y += b.vy;
            b.life -= b.decay;
            b.angle += 0.06;

            if (b.life <= 0) {
                bursts.splice(i, 1);
                continue;
            }

            drawDiamond(
                b.x,
                b.y,
                b.size,
                b.angle,
                b.life,
                "rgba(165, 243, 252, 0.85)"
            );
        }

        if (!prefersReducedMotion) {
            requestAnimationFrame(tick);
        }
    }

    tick();
})();
