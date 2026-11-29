const form = document.getElementById("agentFileForm");
const loanProductEl = document.getElementById("loanProduct");
const vehicleExtraField = document.getElementById("vehicleExtraField");
const agentShareEl = document.getElementById("agentShare");
const expectedPayoutEl = document.getElementById("expectedLenderPayout");
const payoutPreviewEl = document.getElementById("payoutPreview");
const filesListEl = document.getElementById("filesList");

const punchedFiles = [];

function updatePayoutPreview() {
  const sharePct = Math.max(0, Math.min(100, Number(agentShareEl.value) || 0));
  const lenderPayout = Math.max(0, Number(expectedPayoutEl.value) || 0);
  const agentAmount = Math.round((lenderPayout * sharePct) / 100);

  payoutPreviewEl.innerHTML = `Estimated Agent Gross Share (${sharePct}% of ₹${lenderPayout.toLocaleString("en-IN")}): <strong>₹${agentAmount.toLocaleString("en-IN")}</strong> (paid after lender settlement, subject to TDS/clawback)`;
}

loanProductEl.addEventListener("change", () => {
  const val = loanProductEl.value;
  vehicleExtraField.style.display = val.includes("Car") || val.includes("Bike") ? "flex" : "none";
});

agentShareEl.addEventListener("input", updatePayoutPreview);
expectedPayoutEl.addEventListener("input", updatePayoutPreview);

function renderFiles() {
  if (punchedFiles.length === 0) {
    filesListEl.innerHTML = `<p class="muted">No files punched yet. Submit the form above to test.</p>`;
    return;
  }

  filesListEl.innerHTML = punchedFiles
    .map(
      (item) => `
      <div class="file-item">
        <div>
          <strong>${item.fileId}</strong> — ${item.customerName} (${item.loanProduct})<br/>
          <small>Loan: ₹${Number(item.loanAmount).toLocaleString("en-IN")} | Agent: ${item.agentName} | Est. Share: ₹${item.agentEstShare.toLocaleString("en-IN")}</small>
        </div>
        <span class="status-pill">${item.status}</span>
      </div>
    `
    )
    .join("");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const sharePct = Number(agentShareEl.value) || 0;
  const lenderPayout = Number(expectedPayoutEl.value) || 0;
  const agentEstShare = Math.round((lenderPayout * sharePct) / 100);

  const newFile = {
    fileId: "FILE-" + Math.floor(100000 + Math.random() * 900000),
    agentName: document.getElementById("agentName").value.trim(),
    agentMobile: document.getElementById("agentMobile").value.trim(),
    customerName: document.getElementById("customerName").value.trim(),
    customerPan: document.getElementById("customerPan").value.trim().toUpperCase(),
    loanProduct: loanProductEl.value,
    loanAmount: document.getElementById("loanAmount").value,
    rcOrDealer: document.getElementById("rcOrDealer").value.trim(),
    agentEstShare,
    status: "Punched — Pending Lender Routing"
  };

  punchedFiles.unshift(newFile);
  renderFiles();
  form.reset();
  vehicleExtraField.style.display = "none";
  updatePayoutPreview();
});

updatePayoutPreview();
