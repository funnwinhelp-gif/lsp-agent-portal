const API_BASE = (window.ADIJHAR_API_URL || "https://adijhar-finance-backend.onrender.com").replace(/\/$/, "");
const ADMIN_PASSCODE = "Adijhar@2026";
const SESSION_KEY = "adijhar_agent_session_v1";
const LOGO_KEY = "adijhar_brand_logo_v1";

let currentAgent = null;
let brandTapCount = 0;
let brandTapTimer = null;

function $(id) {
  return document.getElementById(id);
}

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

// 1. Load Grievance Redressal Officer from Supabase Backend
async function loadGrievanceSettings() {
  try {
    const data = await apiRequest("/api/grievance");
    if (data.grievance) {
      $("groNameDisplay").textContent = data.grievance.name;
      $("groEmailDisplay").textContent = data.grievance.email;
      $("groPhoneDisplay").textContent = data.grievance.phone;
      $("groAddressDisplay").textContent = data.grievance.address;

      $("groNameInput").value = data.grievance.name;
      $("groEmailInput").value = data.grievance.email;
      $("groPhoneInput").value = data.grievance.phone;
      $("groAddressInput").value = data.grievance.address;
    }
  } catch (err) {
    console.warn("Could not load live grievance settings:", err.message);
  }
}

// 2. Load Saved Brand Logo
function loadSavedLogo() {
  const savedLogo = localStorage.getItem(LOGO_KEY);
  if (savedLogo) {
    const img = $("brandLogoImg");
    img.src = savedLogo;
    img.classList.remove("hidden");
  }
}

// 3. Render Logged-in Agent State & Load Files from Supabase
async function setAgentSession(agent) {
  currentAgent = agent;
  if (!agent) {
    localStorage.removeItem(SESSION_KEY);
    $("agentAuthBox").classList.remove("hidden");
    $("agentDashboardBox").classList.add("hidden");
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify(agent));
  $("agentAuthBox").classList.add("hidden");
  $("agentDashboardBox").classList.remove("hidden");

  $("dashEmpId").textContent = agent.employeeId;
  $("dashAgentName").textContent = agent.fullName;
  $("dashAgentMeta").textContent = `${agent.mobile} • ${agent.city} • Payout: ${agent.bankUpi}`;

  await loadAgentFiles(agent.employeeId);
}

async function loadAgentFiles(employeeId) {
  const tbody = $("agentFilesTableBody");
  tbody.innerHTML = `<tr><td colspan="6">Loading files from server...</td></tr>`;
  try {
    const data = await apiRequest(`/api/partner-files?employeeId=${encodeURIComponent(employeeId)}`);
    const files = data.files || [];
    if (files.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6">No files punched yet.</td></tr>`;
      return;
    }
    tbody.innerHTML = files
      .map(
        (f) => `
        <tr>
          <td><strong>${f.fileId}</strong></td>
          <td>${f.customerName}<br/><small>${f.customerMobile}</small></td>
          <td>${f.loanProduct}</td>
          <td>₹${Number(f.loanAmount || 0).toLocaleString("en-IN")}</td>
          <td>₹${Number(f.adminSetCommission || 0).toLocaleString("en-IN")}</td>
          <td>${f.status}</td>
        </tr>`
      )
      .join("");
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6">Error loading files: ${err.message}</td></tr>`;
  }
}

// 4. Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  loadSavedLogo();
  loadGrievanceSettings();

  // Restore session if present
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (saved && saved.employeeId) {
      setAgentSession(saved);
    }
  } catch (_) {}

  // Tabs
  $("showLoginTabBtn").addEventListener("click", () => {
    $("showLoginTabBtn").classList.add("active");
    $("showSignupTabBtn").classList.remove("active");
    $("agentLoginForm").classList.remove("hidden");
    $("agentSignupForm").classList.add("hidden");
  });

  $("showSignupTabBtn").addEventListener("click", () => {
    $("showSignupTabBtn").classList.add("active");
    $("showLoginTabBtn").classList.remove("active");
    $("agentSignupForm").classList.remove("hidden");
    $("agentLoginForm").classList.add("hidden");
  });

  // Scroll shortcuts
  $("openPartnerModalBtn").addEventListener("click", () => {
    $("partner-portal").scrollIntoView({ behavior: "smooth" });
  });
  $("heroAgentBtn").addEventListener("click", () => {
    $("partner-portal").scrollIntoView({ behavior: "smooth" });
    $("showSignupTabBtn").click();
  });

  document.querySelectorAll(".apply-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prod = btn.getAttribute("data-product");
      $("partner-portal").scrollIntoView({ behavior: "smooth" });
      if ($("custProduct") && prod) {
        $("custProduct").value = prod;
      }
    });
  });

  // Agent Sign Up -> Supabase via Render
  $("agentSignupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const feedback = $("signupFeedback");
    feedback.textContent = "Creating your Employee ID on server...";
    try {
      const payload = {
        fullName: $("signupName").value.trim(),
        mobile: $("signupMobile").value.trim(),
        email: $("signupEmail").value.trim(),
        city: $("signupCity").value.trim(),
        pan: $("signupPan").value.trim().toUpperCase(),
        aadhaarRef: $("signupAadhaar").value.trim(),
        bankUpi: $("signupBankUpi").value.trim(),
        password: $("signupPassword").value,
      };
      const data = await apiRequest("/api/agents/signup", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      feedback.textContent = `Registered! Your Employee ID is ${data.agent.employeeId}`;
      $("agentSignupForm").reset();
      await setAgentSession(data.agent);
    } catch (err) {
      feedback.textContent = err.message;
    }
  });

  // Agent Sign In -> Supabase via Render
  $("agentLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const feedback = $("loginFeedback");
    feedback.textContent = "Signing in...";
    try {
      const data = await apiRequest("/api/agents/login", {
        method: "POST",
        body: JSON.stringify({
          identifier: $("loginIdentifier").value.trim(),
          password: $("loginPassword").value,
        }),
      });
      feedback.textContent = "";
      $("agentLoginForm").reset();
      await setAgentSession(data.agent);
    } catch (err) {
      feedback.textContent = err.message;
    }
  });

  // Logout
  $("agentLogoutBtn").addEventListener("click", () => {
    setAgentSession(null);
  });

  // Punch Partner File -> Supabase via Render
  $("punchFileForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentAgent) return;
    const feedback = $("punchFeedback");
    feedback.textContent = "Submitting loan file...";
    try {
      const payload = {
        employeeId: currentAgent.employeeId,
        agentName: currentAgent.fullName,
        agentMobile: currentAgent.mobile,
        customerName: $("custName").value.trim(),
        customerMobile: $("custMobile").value.trim(),
        customerPan: $("custPan").value.trim().toUpperCase(),
        loanProduct: $("custProduct").value,
        loanAmount: Number($("custAmount").value),
        rcOrDealer: $("custRcDealer").value.trim(),
        consentAccepted: $("custConsent").checked,
      };
      const data = await apiRequest("/api/partner-files", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      feedback.textContent = `File Punched Successfully! File ID: ${data.file.fileId}`;
      $("punchFileForm").reset();
      await loadAgentFiles(currentAgent.employeeId);
    } catch (err) {
      feedback.textContent = err.message;
    }
  });

  // 5-Tap Hidden Admin Trigger
  $("brandTapTarget").addEventListener("click", () => {
    brandTapCount += 1;
    clearTimeout(brandTapTimer);
    brandTapTimer = setTimeout(() => {
      brandTapCount = 0;
    }, 2000);

    if (brandTapCount >= 5) {
      brandTapCount = 0;
      $("adminModal").classList.remove("hidden");
    }
  });

  $("closeAdminModalBtn").addEventListener("click", () => {
    $("adminModal").classList.add("hidden");
  });

  // Admin Unlock
  $("unlockAdminBtn").addEventListener("click", () => {
    const val = $("adminPasscodeInput").value;
    if (val === ADMIN_PASSCODE) {
      $("adminPasscodeGate").classList.add("hidden");
      $("adminControlsBody").classList.remove("hidden");
      $("adminAuthFeedback").textContent = "";
    } else {
      $("adminAuthFeedback").textContent = "Incorrect Admin Passcode.";
    }
  });

  // Admin Logo Upload
  $("adminLogoInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      localStorage.setItem(LOGO_KEY, dataUrl);
      const img = $("brandLogoImg");
      img.src = dataUrl;
      img.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });

  // Admin Search Employee ID
  $("adminSearchEmpBtn").addEventListener("click", async () => {
    const empId = $("adminSearchEmpInput").value.trim().toUpperCase();
    const box = $("adminEmpResultBox");
    if (!empId) return;
    box.innerHTML = "Searching database...";
    try {
      const data = await apiRequest(`/api/agents/${encodeURIComponent(empId)}`);
      const a = data.agent;
      const files = data.files || [];
      box.innerHTML = `
        <p><strong>${a.fullName}</strong> (${a.employeeId})</p>
        <p>Mobile: ${a.mobile} | Email: ${a.email} | PAN: ${a.pan}</p>
        <p>City: ${a.city} | Payout: ${a.bankUpi}</p>
        <p><strong>Total Punched Files:</strong> ${files.length}</p>
      `;
    } catch (err) {
      box.innerHTML = `<p style="color:#b91c1c;">${err.message}</p>`;
    }
  });

  // Admin Grievance Officer Live Save
  $("adminGroForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const feedback = $("groSaveFeedback");
    feedback.textContent = "Saving to Supabase...";
    try {
      const payload = {
        name: $("groNameInput").value.trim(),
        email: $("groEmailInput").value.trim(),
        phone: $("groPhoneInput").value.trim(),
        address: $("groAddressInput").value.trim(),
      };
      await apiRequest("/api/grievance", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      await loadGrievanceSettings();
      feedback.textContent = "Saved live to database!";
    } catch (err) {
      feedback.textContent = err.message;
    }
  });
});
