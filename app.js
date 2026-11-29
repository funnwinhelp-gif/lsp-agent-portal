const API_BASE_URL = window.ADIJHAR_API_URL || "http://localhost:5000";
const DEFAULT_LOGO_SRC = "logo.png";

const KEYS = {
  LOGO: "adijhar_custom_brand_logo_v2",
  AGENTS: "adijhar_registered_agents_v2",
  CURRENT_AGENT: "adijhar_current_agent_id_v2",
  FILES: "adijhar_punched_files_v2",
  GRIEVANCE: "adijhar_grievance_details_v2",
};

// DOM Elements
const afLogoTrigger = document.getElementById("afLogoTrigger");
const brandLogoImg = document.getElementById("brandLogoImg");
const brandLogoFallback = document.getElementById("brandLogoFallback");
const adminLogoPreview = document.getElementById("adminLogoPreview");
const footerLogoImg = document.getElementById("footerLogoImg");
const logoUploadInput = document.getElementById("logoUploadInput");
const saveLogoBtn = document.getElementById("saveLogoBtn");
const resetLogoBtn = document.getElementById("resetLogoBtn");
const logoSaveStatus = document.getElementById("logoSaveStatus");

const adminControlPanel = document.getElementById("adminControlPanel");
const hideAdminBtn = document.getElementById("hideAdminBtn");
const adminEmployeeSearchInput = document.getElementById("adminEmployeeSearchInput");
const adminSearchBtn = document.getElementById("adminSearchBtn");
const adminEmployeeSearchResult = document.getElementById("adminEmployeeSearchResult");

const commissionModeEl = document.getElementById("commissionMode");
const fixedAmountGroup = document.getElementById("fixedAmountGroup");
const percentGroup = document.getElementById("percentGroup");
const exactCommissionAmountEl = document.getElementById("exactCommissionAmount");
const commissionPercentEl = document.getElementById("commissionPercent");
const commissionSummaryEl = document.getElementById("commissionSummary");

const grievanceAdminForm = document.getElementById("grievanceAdminForm");
const adminOfficerName = document.getElementById("adminOfficerName");
const adminOfficerEmail = document.getElementById("adminOfficerEmail");
const adminOfficerPhone = document.getElementById("adminOfficerPhone");
const adminOfficerAddress = document.getElementById("adminOfficerAddress");
const grievanceSaveMsg = document.getElementById("grievanceSaveMsg");

const dispOfficerName = document.getElementById("dispOfficerName");
const dispOfficerEmail = document.getElementById("dispOfficerEmail");
const dispOfficerPhone = document.getElementById("dispOfficerPhone");
const dispOfficerAddress = document.getElementById("dispOfficerAddress");

const agentAuthSection = document.getElementById("agentAuthSection");
const agentDashboardSection = document.getElementById("agentDashboardSection");
const tabSignInBtn = document.getElementById("tabSignInBtn");
const tabSignUpBtn = document.getElementById("tabSignUpBtn");
const agentSignInForm = document.getElementById("agentSignInForm");
const agentSignUpForm = document.getElementById("agentSignUpForm");
const authFeedback = document.getElementById("authFeedback");

const dashEmployeeId = document.getElementById("dashEmployeeId");
const dashAgentName = document.getElementById("dashAgentName");
const dashAgentMeta = document.getElementById("dashAgentMeta");
const dashAgentBank = document.getElementById("dashAgentBank");
const agentLogoutBtn = document.getElementById("agentLogoutBtn");

const partnerFileForm = document.getElementById("partnerFileForm");
const loanProductEl = document.getElementById("loanProduct");
const vehicleExtraField = document.getElementById("vehicleExtraField");
const loanAmountEl = document.getElementById("loanAmount");
const filesListEl = document.getElementById("filesList");

let adminUnlocked = false;
let logoTapCount = 0;
let logoTapTimer = null;
let pendingUploadedLogoDataUrl = null;

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// 1. Logo Management
function applyLogoSrc(src) {
  const targetSrc = src || DEFAULT_LOGO_SRC;
  if (brandLogoImg) {
    brandLogoImg.style.display = "block";
    brandLogoImg.src = targetSrc;
  }
  if (adminLogoPreview) adminLogoPreview.src = targetSrc;
  if (footerLogoImg) footerLogoImg.src = targetSrc;
  if (brandLogoFallback) brandLogoFallback.style.display = "none";
}

if (brandLogoImg) {
  brandLogoImg.addEventListener("error", () => {
    brandLogoImg.style.display = "none";
    if (brandLogoFallback) brandLogoFallback.style.display = "inline";
  });
}

function initLogo() {
  try {
    const saved = localStorage.getItem(KEYS.LOGO);
    if (saved) {
      applyLogoSrc(saved);
      if (logoSaveStatus) logoSaveStatus.textContent = "Custom logo active";
      return;
    }
  } catch (_) {}
  applyLogoSrc(DEFAULT_LOGO_SRC);
}

if (logoUploadInput) {
  logoUploadInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      pendingUploadedLogoDataUrl = String(reader.result || "");
      if (adminLogoPreview && pendingUploadedLogoDataUrl) {
        adminLogoPreview.src = pendingUploadedLogoDataUrl;
      }
      if (logoSaveStatus) {
        logoSaveStatus.textContent = `Selected: ${file.name} (Click "Save Logo")`;
      }
    };
    reader.readAsDataURL(file);
  });
}

if (saveLogoBtn) {
  saveLogoBtn.addEventListener("click", () => {
    const nextLogo =
      pendingUploadedLogoDataUrl || (adminLogoPreview ? adminLogoPreview.src : DEFAULT_LOGO_SRC);
    applyLogoSrc(nextLogo);
    try {
      if (pendingUploadedLogoDataUrl) {
        localStorage.setItem(KEYS.LOGO, pendingUploadedLogoDataUrl);
      }
    } catch (_) {}
    pendingUploadedLogoDataUrl = null;
    if (logoSaveStatus) logoSaveStatus.textContent = "Logo saved and applied across portal";
  });
}

if (resetLogoBtn) {
  resetLogoBtn.addEventListener("click", () => {
    pendingUploadedLogoDataUrl = null;
    if (logoUploadInput) logoUploadInput.value = "";
    try {
      localStorage.removeItem(KEYS.LOGO);
    } catch (_) {}
    applyLogoSrc(DEFAULT_LOGO_SRC);
    if (logoSaveStatus) logoSaveStatus.textContent = "Reset to logo.png";
  });
}

// 2. Hidden Admin Unlock (5 Taps on Top-Left Brand Logo)
function setAdminVisible(visible) {
  adminUnlocked = Boolean(visible);
  if (adminUnlocked) {
    adminControlPanel.classList.remove("is-hidden");
  } else {
    adminControlPanel.classList.add("is-hidden");
  }
  renderAgentFiles();
}

if (afLogoTrigger) {
  afLogoTrigger.addEventListener("click", () => {
    if (adminUnlocked) return;
    logoTapCount += 1;
    clearTimeout(logoTapTimer);
    if (logoTapCount >= 5) {
      logoTapCount = 0;
      setAdminVisible(true);
      adminControlPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    logoTapTimer = setTimeout(() => {
      logoTapCount = 0;
    }, 2000);
  });
}

if (hideAdminBtn) {
  hideAdminBtn.addEventListener("click", () => {
    logoTapCount = 0;
    setAdminVisible(false);
  });
}

// 3. Grievance Redressal Officer Live Sync
function initGrievanceDetails() {
  const saved = readJson(KEYS.GRIEVANCE, {
    name: "[Officer Name]",
    email: "grievance@adijhar.com",
    phone: "+91-XXXXXXXXXX",
    address: "[Registered Office Address, India]",
  });

  dispOfficerName.textContent = saved.name;
  dispOfficerEmail.textContent = saved.email;
  dispOfficerPhone.textContent = saved.phone;
  dispOfficerAddress.textContent = saved.address;

  adminOfficerName.value = saved.name === "[Officer Name]" ? "" : saved.name;
  adminOfficerEmail.value = saved.email;
  adminOfficerPhone.value = saved.phone === "+91-XXXXXXXXXX" ? "" : saved.phone;
  adminOfficerAddress.value = saved.address === "[Registered Office Address, India]" ? "" : saved.address;
}

if (grievanceAdminForm) {
  grievanceAdminForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const updated = {
      name: adminOfficerName.value.trim(),
      email: adminOfficerEmail.value.trim(),
      phone: adminOfficerPhone.value.trim(),
      address: adminOfficerAddress.value.trim(),
    };
    writeJson(KEYS.GRIEVANCE, updated);
    initGrievanceDetails();
    grievanceSaveMsg.textContent = "Saved! Updated live on website Compliance section.";
  });
}

// 4. Admin Commission Setter
function calculateAdminCommission(loanAmount) {
  const mode = commissionModeEl.value;
  if (mode === "PERCENT_OF_LOAN") {
    const pct = Math.max(0, Number(commissionPercentEl.value) || 0);
    return Math.round((Math.max(0, Number(loanAmount) || 0) * pct) / 100);
  }
  return Math.max(0, Number(exactCommissionAmountEl.value) || 0);
}

function refreshCommissionSummary() {
  const mode = commissionModeEl.value;
  if (mode === "PERCENT_OF_LOAN") {
    fixedAmountGroup.style.display = "none";
    percentGroup.style.display = "flex";
    const pct = Number(commissionPercentEl.value) || 0;
    commissionSummaryEl.innerHTML = `Set Commission Rate: <strong>${pct}% of loan amount</strong> (Applied to next punched file)`;
  } else {
    fixedAmountGroup.style.display = "flex";
    percentGroup.style.display = "none";
    const amt = Math.max(0, Number(exactCommissionAmountEl.value) || 0);
    commissionSummaryEl.innerHTML = `Set Commission for Next Punched File: <strong>₹${amt.toLocaleString("en-IN")}</strong> (Exact fixed payout set by Admin)`;
  }
}

commissionModeEl.addEventListener("change", refreshCommissionSummary);
exactCommissionAmountEl.addEventListener("input", refreshCommissionSummary);
commissionPercentEl.addEventListener("input", refreshCommissionSummary);

// 5. Admin Search by Employee ID
if (adminSearchBtn) {
  adminSearchBtn.addEventListener("click", () => {
    const queryId = adminEmployeeSearchInput.value.trim().toUpperCase();
    if (!queryId) {
      adminEmployeeSearchResult.innerHTML = "Please enter an Employee ID (e.g., AF-EMP-1001).";
      return;
    }

    const agents = readJson(KEYS.AGENTS, []);
    const found = agents.find((a) => a.employeeId.toUpperCase() === queryId);

    if (!found) {
      adminEmployeeSearchResult.innerHTML = `No agent/employee found with ID <strong>${escapeHtml(queryId)}</strong>.`;
      return;
    }

    const allFiles = readJson(KEYS.FILES, []);
    const agentFiles = allFiles.filter((f) => f.employeeId === found.employeeId);

    adminEmployeeSearchResult.innerHTML = `
      <strong>${escapeHtml(found.employeeId)}</strong> — ${escapeHtml(found.fullName)}<br/>
      Mobile: ${escapeHtml(found.mobile)} | Email: ${escapeHtml(found.email)} | City: ${escapeHtml(found.city)}<br/>
      PAN: ${escapeHtml(found.pan)} | Aadhaar Ref: ${escapeHtml(found.aadhaarRef)} | Payout: ${escapeHtml(found.bankUpi)}<br/>
      Total Punched Files: <strong>${agentFiles.length}</strong>
    `;
  });
}

// 6. Agent One-Time Sign Up, Sign In & Dashboard
function showAuthMessage(msg, isSuccess = false) {
  authFeedback.textContent = msg;
  authFeedback.classList.remove("is-hidden", "success");
  if (isSuccess) authFeedback.classList.add("success");
}

function clearAuthMessage() {
  authFeedback.classList.add("is-hidden");
}

tabSignInBtn.addEventListener("click", () => {
  clearAuthMessage();
  tabSignInBtn.classList.add("active");
  tabSignUpBtn.classList.remove("active");
  agentSignInForm.classList.remove("is-hidden");
  agentSignUpForm.classList.add("is-hidden");
});

tabSignUpBtn.addEventListener("click", () => {
  clearAuthMessage();
  tabSignUpBtn.classList.add("active");
  tabSignInBtn.classList.remove("active");
  agentSignUpForm.classList.remove("is-hidden");
  agentSignInForm.classList.add("is-hidden");
});

function getCurrentAgent() {
  const currentId = localStorage.getItem(KEYS.CURRENT_AGENT);
  if (!currentId) return null;
  const agents = readJson(KEYS.AGENTS, []);
  return agents.find((a) => a.employeeId === currentId) || null;
}

function renderAgentSession() {
  const agent = getCurrentAgent();
  if (!agent) {
    agentAuthSection.classList.remove("is-hidden");
    agentDashboardSection.classList.add("is-hidden");
    return;
  }

  agentAuthSection.classList.add("is-hidden");
  agentDashboardSection.classList.remove("is-hidden");

  dashEmployeeId.textContent = `EMPLOYEE ID: ${agent.employeeId}`;
  dashAgentName.textContent = agent.fullName;
  dashAgentMeta.textContent = `${agent.mobile} • ${agent.email} • ${agent.city} • PAN: ${agent.pan}`;
  dashAgentBank.textContent = `Payout Account / UPI: ${agent.bankUpi}`;
  renderAgentFiles();
}

// One-Time Registration Check (Mobile, Email, PAN, Aadhaar Ref)
agentSignUpForm.addEventListener("submit", (e) => {
  e.preventDefault();
  clearAuthMessage();

  const fullName = document.getElementById("regFullName").value.trim();
  const mobile = document.getElementById("regMobile").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const city = document.getElementById("regCity").value.trim();
  const pan = document.getElementById("regPan").value.trim().toUpperCase();
  const aadhaarRef = document.getElementById("regAadhaarLast4").value.trim().toUpperCase();
  const bankUpi = document.getElementById("regBankUpi").value.trim();
  const password = document.getElementById("regPassword").value;

  const agents = readJson(KEYS.AGENTS, []);

  const duplicate = agents.find(
    (a) =>
      a.mobile === mobile ||
      a.email === email ||
      a.pan === pan ||
      a.aadhaarRef === aadhaarRef
  );

  if (duplicate) {
    showAuthMessage(
      `Duplicate KYC blocked: An account already exists with this Mobile, Email, PAN, or Aadhaar reference (Employee ID: ${duplicate.employeeId}). Please Sign In.`
    );
    return;
  }

  const nextNumber = 1001 + agents.length;
  const employeeId = `AF-EMP-${nextNumber}`;

  const newAgent = {
    employeeId,
    fullName,
    mobile,
    email,
    city,
    pan,
    aadhaarRef,
    bankUpi,
    password,
    createdAt: new Date().toISOString(),
  };

  agents.push(newAgent);
  writeJson(KEYS.AGENTS, agents);
  localStorage.setItem(KEYS.CURRENT_AGENT, employeeId);

  agentSignUpForm.reset();
  renderAgentSession();
});

agentSignInForm.addEventListener("submit", (e) => {
  e.preventDefault();
  clearAuthMessage();

  const identifier = document.getElementById("loginIdentifier").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  const agents = readJson(KEYS.AGENTS, []);
  const matched = agents.find(
    (a) =>
      (a.employeeId.toLowerCase() === identifier ||
        a.mobile === identifier ||
        a.email === identifier) &&
      a.password === password
  );

  if (!matched) {
    showAuthMessage("Invalid Employee ID / Mobile / Email or Password.");
    return;
  }

  localStorage.setItem(KEYS.CURRENT_AGENT, matched.employeeId);
  agentSignInForm.reset();
  renderAgentSession();
});

agentLogoutBtn.addEventListener("click", () => {
  localStorage.removeItem(KEYS.CURRENT_AGENT);
  renderAgentSession();
});

// 7. File Punching Under Logged-in Employee ID
loanProductEl.addEventListener("change", () => {
  const val = loanProductEl.value;
  vehicleExtraField.style.display =
    val.includes("Car") || val.includes("Bike") ? "flex" : "none";
});

function renderAgentFiles() {
  const agent = getCurrentAgent();
  if (!agent) return;

  const allFiles = readJson(KEYS.FILES, []);
  const myFiles = allFiles.filter((f) => f.employeeId === agent.employeeId);

  if (!myFiles.length) {
    filesListEl.innerHTML = `<p class="muted">No files punched under ${escapeHtml(agent.employeeId)} yet.</p>`;
    return;
  }

  filesListEl.innerHTML = myFiles
    .map((item) => {
      const loanNum = Number(item.loanAmount) || 0;
      const commNum = Number(item.adminSetCommission) || 0;
      const rcText = item.rcOrDealer ? ` | Ref/RC: ${escapeHtml(item.rcOrDealer)}` : "";
      const commBadge = adminUnlocked
        ? `<br/><strong>Admin Set Commission: ₹${commNum.toLocaleString("en-IN")}</strong>`
        : "";

      return `
        <div class="file-item">
          <div>
            <strong>${escapeHtml(item.fileId)}</strong> • ${escapeHtml(item.customerName)} (${escapeHtml(item.loanProduct)})<br/>
            <small>
              Emp ID: ${escapeHtml(item.employeeId)} | Loan: ₹${loanNum.toLocaleString("en-IN")} |
              PAN: ${escapeHtml(item.customerPan)}${rcText}${commBadge}
            </small>
          </div>
          <span class="status-pill">${escapeHtml(item.status)}</span>
        </div>
      `;
    })
    .join("");
}

partnerFileForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const agent = getCurrentAgent();
  if (!agent) return;

  const loanAmount = Number(loanAmountEl.value) || 0;
  const adminSetCommission = calculateAdminCommission(loanAmount);

  const fileRecord = {
    fileId: "AF-" + Math.floor(100000 + Math.random() * 900000),
    employeeId: agent.employeeId,
    agentName: agent.fullName,
    agentMobile: agent.mobile,
    customerName: document.getElementById("customerName").value.trim(),
    customerMobile: document.getElementById("customerMobile").value.trim(),
    customerPan: document.getElementById("customerPan").value.trim().toUpperCase(),
    loanProduct: loanProductEl.value,
    loanAmount,
    rcOrDealer: document.getElementById("rcOrDealer").value.trim(),
    adminSetCommission,
    status: "Punched • Adijhar Partner Desk",
    createdAt: new Date().toISOString(),
  };

  // Optional live backend sync
  try {
    await fetch(`${API_BASE_URL}/api/partner-files`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...fileRecord,
        commissionMode: commissionModeEl.value,
        exactCommissionAmount: adminSetCommission,
        consentAccepted: true,
      }),
    });
  } catch (_) {}

  const allFiles = readJson(KEYS.FILES, []);
  allFiles.unshift(fileRecord);
  writeJson(KEYS.FILES, allFiles);

  partnerFileForm.reset();
  vehicleExtraField.style.display = "none";
  renderAgentFiles();
});

// Initialize Portal
initLogo();
initGrievanceDetails();
refreshCommissionSummary();
renderAgentSession();
