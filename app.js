// Backend URL: Local ya deployed Node.js/Express server ka base URL yahan set karein
const API_BASE_URL = window.ADIJHAR_API_URL || "http://localhost:5000";

const form = document.getElementById("partnerFileForm");
const loanProductEl = document.getElementById("loanProduct");
const vehicleExtraField = document.getElementById("vehicleExtraField");
const commissionModeEl = document.getElementById("commissionMode");
const fixedAmountGroup = document.getElementById("fixedAmountGroup");
const percentGroup = document.getElementById("percentGroup");
const exactCommissionAmountEl = document.getElementById("exactCommissionAmount");
const commissionPercentEl = document.getElementById("commissionPercent");
const loanAmountEl = document.getElementById("loanAmount");
const commissionSummaryEl = document.getElementById("commissionSummary");
const filesListEl = document.getElementById("filesList");

let punchedFiles = [];

function calculateAdminSetCommission() {
  const mode = commissionModeEl.value;
  if (mode === "PERCENT_OF_LOAN") {
    const loanAmt = Math.max(0, Number(loanAmountEl.value) || 0);
    const pct = Math.max(0, Number(commissionPercentEl.value) || 0);
    return Math.round((loanAmt * pct) / 100);
  }
  return Math.max(0, Number(exactCommissionAmountEl.value) || 0);
}

function refreshCommissionSummary() {
  const mode = commissionModeEl.value;
  const setAmount = calculateAdminSetCommission();

  if (mode === "PERCENT_OF_LOAN") {
    fixedAmountGroup.style.display = "none";
    percentGroup.style.display = "flex";
    const pct = Number(commissionPercentEl.value) || 0;
    commissionSummaryEl.innerHTML = `Set Commission for This File: <strong>₹${setAmount.toLocaleString("en-IN")}</strong> (${pct}% of loan amount set by Admin — paid post lender settlement, subject to TDS/clawback)`;
  } else {
    fixedAmountGroup.style.display = "flex";
    percentGroup.style.display = "none";
    commissionSummaryEl.innerHTML = `Set Commission for This File: <strong>₹${setAmount.toLocaleString("en-IN")}</strong> (Exact fixed payout set by Admin — paid post lender settlement, subject to TDS/clawback)`;
  }
}

loanProductEl.addEventListener("change", () => {
  const val = loanProductEl.value;
  vehicleExtraField.style.display =
    val.includes("Car") || val.includes("Bike") ? "flex" : "none";
});

commissionModeEl.addEventListener("change", refreshCommissionSummary);
exactCommissionAmountEl.addEventListener("input", refreshCommissionSummary);
commissionPercentEl.addEventListener("input", refreshCommissionSummary);
loanAmountEl.addEventListener("input", refreshCommissionSummary);

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderFiles() {
  if (!punchedFiles.length) {
    filesListEl.innerHTML = `<p class="muted">No files punched yet. Punch a file above to see it in the tracker.</p>`;
    return;
  }

  filesListEl.innerHTML = punchedFiles
    .map((item) => {
      const loanNum = Number(item.loanAmount) || 0;
      const commNum = Number(item.adminSetCommission) || 0;
      const rcText = item.rcOrDealer ? ` | Ref/RC: ${escapeHtml(item.rcOrDealer)}` : "";

      return `
        <div class="file-item" data-id="${escapeHtml(item.id || "")}">
          <div>
            <strong>${escapeHtml(item.fileId)}</strong> • ${escapeHtml(item.customerName)} (${escapeHtml(item.loanProduct)})<br/>
            <small>
              Loan: ₹${loanNum.toLocaleString("en-IN")} |
              Partner: ${escapeHtml(item.agentName)} (${escapeHtml(item.agentMobile)}) |
              PAN: ${escapeHtml(item.customerPan)}${rcText}<br/>
              <strong>Admin Set Commission: ₹${commNum.toLocaleString("en-IN")}</strong>
            </small>
          </div>
          <span class="status-pill">${escapeHtml(item.status || "Punched • Adijhar Partner Desk")}</span>
        </div>
      `;
    })
    .join("");
}

async function loadFilesFromBackend() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/partner-files`);
    if (!res.ok) throw new Error("Failed to load files");
    const data = await res.json();
    if (Array.isArray(data.files)) {
      punchedFiles = data.files;
      renderFiles();
    }
  } catch (_) {
    renderFiles();
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    agentName: document.getElementById("agentName").value.trim(),
    agentMobile: document.getElementById("agentMobile").value.trim(),
    customerName: document.getElementById("customerName").value.trim(),
    customerMobile: document.getElementById("customerMobile").value.trim(),
    customerPan: document.getElementById("customerPan").value.trim().toUpperCase(),
    loanProduct: loanProductEl.value,
    loanAmount: Number(loanAmountEl.value) || 0,
    rcOrDealer: document.getElementById("rcOrDealer").value.trim(),
    commissionMode: commissionModeEl.value,
    exactCommissionAmount: Number(exactCommissionAmountEl.value) || 0,
    commissionPercent: Number(commissionPercentEl.value) || 0,
    consentAccepted: document.getElementById("explicitConsent").checked,
  };

  try {
    const res = await fetch(`${API_BASE_URL}/api/partner-files`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Backend save failed");
    }

    const data = await res.json();
    if (data.file) {
      punchedFiles.unshift(data.file);
      renderFiles();
    }
  } catch (_) {
    // Fallback agar backend abhi start nahi hua hai
    const localFile = {
      id: "local-" + Date.now(),
      fileId: "AF-" + Math.floor(100000 + Math.random() * 900000),
      agentName: payload.agentName,
      agentMobile: payload.agentMobile,
      customerName: payload.customerName,
      customerPan: payload.customerPan,
      loanProduct: payload.loanProduct,
      loanAmount: payload.loanAmount,
      rcOrDealer: payload.rcOrDealer,
      adminSetCommission: calculateAdminSetCommission(),
      status: "Punched (Local Preview — Start Backend)",
    };
    punchedFiles.unshift(localFile);
    renderFiles();
  }

  form.reset();
  vehicleExtraField.style.display = "none";
  refreshCommissionSummary();
});

refreshCommissionSummary();
loadFilesFromBackend();
