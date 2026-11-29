const API_BASE = (window.ADIJHAR_API_URL || "https://adijhar-finance-backend.onrender.com").replace(/\/$/, "");
const ADMIN_PASSCODE = "Adijhar@2026";
const SESSION_KEY = "adijhar_agent_session_v2";
const LOGO_KEY = "adijhar_brand_logo_v2";
const LOCAL_STORE_KEY = "adijhar_finance_store_v2";

// Category-wise commission % passed to agents from bank payouts (editable in Admin Dashboard)
const DEFAULT_CATEGORY_RATES = {
  "Personal Loan": { agentPct: 1.8, bankIndicativePct: 3.2, apr: "10.75% – 24%", tenure: "3 – 60 Mos" },
  "Business Loan": { agentPct: 2.0, bankIndicativePct: 3.8, apr: "12.0% – 26%", tenure: "6 – 60 Mos" },
  "Home Loan": { agentPct: 0.55, bankIndicativePct: 1.0, apr: "8.40% – 14%", tenure: "12 – 240 Mos" },
  "Loan Against Property": { agentPct: 0.75, bankIndicativePct: 1.4, apr: "9.0% – 15.5%", tenure: "12 – 180 Mos" },
  "Car Loan": { agentPct: 1.5, bankIndicativePct: 2.75, apr: "8.75% – 16.5%", tenure: "12 – 84 Mos" },
};

// Core Banks & NBFCs with original brand colours + auto-generated 180+ RBI-regulated partner list
const CORE_PARTNERS = [
  { name: "State Bank of India (SBI)", code: "SBI", type: "Public Bank", color: "#22409a", terms: "Up to ₹50L • 8.50%–14.5% • 12–84M" },
  { name: "HDFC Bank", code: "HDFC", type: "Private Bank", color: "#004c8f", terms: "Up to ₹75L • 10.5%–24% • 12–72M" },
  { name: "ICICI Bank", code: "ICICI", type: "Private Bank", color: "#b02a30", terms: "Up to ₹50L • 10.65%–16.5% • 12–72M" },
  { name: "Axis Bank", code: "AXIS", type: "Private Bank", color: "#97144d", terms: "Up to ₹40L • 11.25%–22% • 12–60M" },
  { name: "Kotak Mahindra Bank", code: "KOTAK", type: "Private Bank", color: "#ed1c24", terms: "Up to ₹35L • 10.99%–18% • 12–60M" },
  { name: "Punjab National Bank (PNB)", code: "PNB", type: "Public Bank", color: "#8c1d40", terms: "Up to ₹25L • 8.95%–15% • 12–84M" },
  { name: "Bank of Baroda", code: "BOB", type: "Public Bank", color: "#f26522", terms: "Up to ₹50L • 8.40%–16% • 12–84M" },
  { name: "Canara Bank", code: "CNR", type: "Public Bank", color: "#0072bc", terms: "Up to ₹30L • 8.60%–15.2% • 12–84M" },
  { name: "Union Bank of India", code: "UBI", type: "Public Bank", color: "#c8102e", terms: "Up to ₹25L • 8.75%–14.8% • 12–84M" },
  { name: "Indian Bank", code: "INB", type: "Public Bank", color: "#0033a0", terms: "Up to ₹25L • 8.65%–14.5% • 12–84M" },
  { name: "IndusInd Bank", code: "INDUS", type: "Private Bank", color: "#7a1c1c", terms: "Up to ₹40L • 10.49%–22% • 12–60M" },
  { name: "IDFC FIRST Bank", code: "IDFC", type: "Private Bank", color: "#9d1d24", terms: "Up to ₹50L • 10.99%–23% • 12–60M" },
  { name: "Yes Bank", code: "YES", type: "Private Bank", color: "#005696", terms: "Up to ₹40L • 11.25%–20% • 12–60M" },
  { name: "Federal Bank", code: "FED", type: "Private Bank", color: "#004b8d", terms: "Up to ₹30L • 10.99%–19% • 12–72M" },
  { name: "Bajaj Finserv", code: "BAJAJ", type: "NBFC", color: "#0066b2", terms: "Up to ₹40L • 11.0%–26% • 12–96M" },
  { name: "Tata Capital", code: "TATA", type: "NBFC", color: "#194988", terms: "Up to ₹35L • 10.99%–24% • 12–72M" },
  { name: "Cholamandalam Investment", code: "CHOLA", type: "NBFC", color: "#003087", terms: "Up to ₹1Cr • 9.5%–22% • 12–84M" },
  { name: "Mahindra Finance", code: "MMFSL", type: "NBFC", color: "#e31837", terms: "Up to ₹75L • 9.75%–21% • 12–84M" },
  { name: "Piramal Finance", code: "PIRAMAL", type: "NBFC", color: "#6b21a8", terms: "Up to ₹50L • 11.5%–24% • 12–72M" },
  { name: "L&T Finance", code: "LTF", type: "NBFC", color: "#00529b", terms: "Up to ₹50L • 10.5%–22% • 12–84M" },
];

const EXTRA_NBFC_NAMES = [
  "Sundaram Finance", "SMFG India Credit", "Hero FinCorp", "Aditya Birla Finance", "HDB Financial Services",
  "Muthoot Finance", "IIFL Finance", "Shriram Finance", "Poonawalla Fincorp", "Capri Global Capital",
  "Aavas Financiers", "Aptus Value Housing", "Can Fin Homes", "LIC Housing Finance", "PNB Housing Finance",
  "Bajaj Housing Finance", "Home First Finance", "India Shelter Finance", "Repco Home Finance", "GIC Housing Finance",
  "TVS Credit Services", "Kinara Capital", "FlexiLoans", "Lendingkart", "Indifi Technologies",
  "U GRO Capital", "Northern Arc Capital", "CreditAccess Grameen", "Satin Creditcare", "Fusion Microfinance",
  "Spandana Sphoorty", "Arohan Financial", "Annapurna Finance", "Navi Finserv", "KreditBee",
  "MoneyTap", "Stashfin", "Kissht", "CASHe", "Fibe (EarlySalary)",
  "Upwards Fintech", "Aye Finance", "Neogrowth Credit", "InCred Financial", "Ambit Finvest",
  "Clix Capital", "Kisetsu Saison Finance", "SMFG Grihashakti", "Godrej Housing Finance", "Muthoot Homefin",
  "Centrum Housing", "Vastu Housing", "Sammaan Capital", "JM Financial Credit", "Nuvama Wealth Finance",
  "Edelweiss Retail Finance", "JM Financial Home", "Auxilo Finserve", "Avanse Financial", "Credila Financial",
  "Profectus Capital", "Hinduja Leyland Finance", "Magma Fincorp", "Sundaram Home Finance", "SBFC Finance",
  "Five-Star Business Finance", "MAS Financial Services", "Arka Fincap", "Bhanix Finance", "DMI Finance",
  "Hero Housing Finance", "ICICI Home Finance", "Kotak Mahindra Prime", "Toyota Financial Services", "BMW Financial Services",
  "Mercedes-Benz Financial", "Volkswagen Finance", "Nissan Renault Financial", "Stellantis Financial", "Skoda Auto Volkswagen",
];

const EXTRA_BANK_NAMES = [
  "AU Small Finance Bank", "Equitas Small Finance Bank", "Ujjivan Small Finance Bank", "Jana Small Finance Bank",
  "ESAF Small Finance Bank", "Suryoday Small Finance Bank", "Capital Small Finance Bank", "Utkarsh Small Finance Bank",
  "Fincare Small Finance Bank", "North East Small Finance Bank", "Shivalik Small Finance Bank", "Unity Small Finance Bank",
  "Bandhan Bank", "RBL Bank", "South Indian Bank", "Karnataka Bank", "Karur Vysya Bank",
  "City Union Bank", "Tamilnad Mercantile Bank", "Jammu & Kashmir Bank", "Dhanlaxmi Bank", "CSB Bank",
  "Nainital Bank", "DBS Bank India", "Standard Chartered India", "Citibank India", "HSBC India",
  "Deutsche Bank India", "Barclays India", "Bank of America India", "JP Morgan Chase India", "MUFG Bank India",
  "Mizuho Bank India", "SMBC India", "Airtel Payments Bank", "India Post Payments Bank", "Fino Payments Bank",
  "Paytm Payments Bank", "NSDL Payments Bank", "Jio Payments Bank", "Saraswat Co-op Bank", "Cosmos Co-op Bank",
  "Abhyudaya Co-op Bank", "SVC Co-op Bank", "TJSB Sahakari Bank", "NKGSB Co-op Bank", "Bharat Co-op Bank",
  "Apna Sahakari Bank", "Bassein Catholic Co-op Bank", "Kalupur Commercial Co-op Bank", "Rajkot Nagarik Sahakari Bank",
  "Surat National Co-op Bank", "Ahmedabad Mercantile Co-op Bank", "Janata Sahakari Bank Pune", "Kalyan Janata Sahakari Bank",
  "Dombivli Nagari Sahakari Bank", "Gopinath Patil Parsik Janata", "Mahanagar Co-op Bank", "Zoroastrian Co-op Bank",
  "Chartered Sahakari Bank", "Aman Sahakari Bank", "Akola Janata Commercial Bank", "Wardha Mahila Urban Bank",
  "Indrayani Co-op Bank", "Vishweshwar Sahakari Bank", "Solapur Janata Sahakari Bank", "Kolhapur Urban Co-op Bank",
  "Sangli Urban Co-op Bank", "Satara Sahakari Bank", "Jalgaon Janata Sahakari Bank", "Nashik Merchant Co-op Bank",
  "Aurangabad District Central Bank", "Rajdhani Nagar Sahakari Bank", "Mahatma Fule Urban Bank", "Ranchi District Co-op Bank",
  "Patna Urban Co-op Bank", "Bihar State Co-op Bank", "Jharkhand State Co-op Bank", "Odisha State Co-op Bank",
];

const BRAND_PALETTE = ["#0f2942", "#0f766e", "#1d4ed8", "#991b1b", "#6d28d9", "#b45309", "#0369a1", "#047857"];

function build180PlusPartners() {
  const list = [...CORE_PARTNERS];
  EXTRA_BANK_NAMES.forEach((name, idx) => {
    const code = name.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase() || `BNK${idx}`;
    list.push({
      name,
      code,
      type: idx < 50 ? "Scheduled / SFB Bank" : "Co-op / Regional Bank",
      color: BRAND_PALETTE[idx % BRAND_PALETTE.length],
      terms: "RBI Regulated • Direct Bank Transfer • KFS Enabled",
    });
  });
  EXTRA_NBFC_NAMES.forEach((name, idx) => {
    const code = name.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase() || `NBF${idx}`;
    list.push({
      name,
      code,
      type: "RBI-Registered NBFC",
      color: BRAND_PALETTE[(idx + 2) % BRAND_PALETTE.length],
      terms: "RBI NBFC • Fast Sanction • Transparent APR",
    });
  });
  return list;
}

const PARTNERS_180_PLUS = build180PlusPartners();

// India State -> District -> City Cascading Data
const INDIA_GEO_DATA = {
  "Jharkhand": {
    "Ranchi": ["Ranchi", "Kanke", "Ormanjhi", "Bundu"],
    "East Singhbhum": ["Jamshedpur", "Ghatshila", "Jadugoda"],
    "Dhanbad": ["Dhanbad", "Jharia", "Sindri"],
    "Bokaro": ["Bokaro Steel City", "Phusro", "Bermo"],
    "Hazaribagh": ["Hazaribagh", "Barhi", "Ichak"],
    "Deoghar": ["Deoghar", "Madhupur", "Jasidih"],
  },
  "Bihar": {
    "Patna": ["Patna", "Danapur", "Barh", "Bihta"],
    "Gaya": ["Gaya", "Bodh Gaya", "Sherghati"],
    "Muzaffarpur": ["Muzaffarpur", "Motipur", "Kanti"],
    "Bhagalpur": ["Bhagalpur", "Naugachhia", "Kahalgaon"],
    "Darbhanga": ["Darbhanga", "Benipur", "Jale"],
    "Purnia": ["Purnia", "Banmankhi", "Kasba"],
  },
  "Uttar Pradesh": {
    "Lucknow": ["Lucknow", "Gomti Nagar", "Malihabad"],
    "Varanasi": ["Varanasi", "Sarnath", "Ramnagar"],
    "Noida (Gautam Buddha Nagar)": ["Noida", "Greater Noida", "Dadri"],
    "Prayagraj": ["Prayagraj", "Naini", "Phaphamau"],
    "Kanpur Nagar": ["Kanpur", "Kalyanpur", "Ghatampur"],
  },
  "Delhi NCR": {
    "New Delhi": ["Connaught Place", "Dwarka", "Saket", "Rohini"],
    "Central Delhi": ["Karol Bagh", "Paharganj", "Daryaganj"],
    "South Delhi": ["Nehru Place", "Greater Kailash", "Hauz Khas"],
  },
  "Maharashtra": {
    "Mumbai Suburban": ["Andheri", "Borivali", "Bandra", "Powai"],
    "Mumbai City": ["Fort", "Colaba", "Lower Parel"],
    "Pune": ["Pune", "Pimpri-Chinchwad", "Hinjewadi"],
    "Nagpur": ["Nagpur", "Hingna", "Kamptee"],
  },
  "West Bengal": {
    "Kolkata": ["Kolkata", "Salt Lake", "Howrah", "New Town"],
    "Darjeeling": ["Siliguri", "Darjeeling", "Kurseong"],
    "Paschim Bardhaman": ["Asansol", "Durgapur"],
  },
  "Karnataka": {
    "Bengaluru Urban": ["Bengaluru", "Whitefield", "Electronic City", "Yelahanka"],
    "Mysuru": ["Mysuru", "Nanjangud"],
    "Dakshina Kannada": ["Mangaluru", "Udupi"],
  },
  "Tamil Nadu": {
    "Chennai": ["Chennai", "Guindy", "Tambaram", "Velachery"],
    "Coimbatore": ["Coimbatore", "Pollachi"],
    "Madurai": ["Madurai", "Melur"],
  },
  "Telangana": {
    "Hyderabad": ["Hyderabad", "Secunderabad", "Gachibowli", "Madhapur"],
    "Warangal": ["Warangal", "Hanamkonda"],
  },
  "Rajasthan": {
    "Jaipur": ["Jaipur", "Malviya Nagar", "Vaishali Nagar"],
    "Jodhpur": ["Jodhpur", "Phalodi"],
    "Udaipur": ["Udaipur", "Nathdwara"],
  },
  "Gujarat": {
    "Ahmedabad": ["Ahmedabad", "SG Highway", "Maninagar"],
    "Surat": ["Surat", "Adajan", "Varachha"],
    "Vadodara": ["Vadodara", "Alkapuri"],
  },
};

// Car Loan Manufacturer & Model Catalogue
const CAR_CATALOGUE = {
  "Maruti Suzuki": ["Swift", "Baleno", "Dzire", "Brezza", "Grand Vitara", "Ertiga", "XL6", "Wagon R", "Fronx", "Jimny"],
  "Hyundai": ["Creta", "Venue", "i20", "Grand i10 Nios", "Verna", "Tucson", "Exter", "Alcazar"],
  "Tata Motors": ["Nexon", "Punch", "Harrier", "Safari", "Altroz", "Tiago", "Tigor", "Curvv"],
  "Mahindra": ["Scorpio-N", "Scorpio Classic", "Thar", "Thar Roxx", "XUV700", "XUV 3XO", "Bolero", "Bolero Neo"],
  "Toyota": ["Innova Hycross", "Innova Crysta", "Fortuner", "Fortuner Legender", "Urban Cruiser Hyryder", "Glanza", "Hilux"],
  "Kia": ["Seltos", "Sonet", "Carens", "EV6"],
  "Honda": ["City", "Amaze", "Elevate"],
  "MG Motor": ["Hector", "Hector Plus", "Astor", "ZS EV", "Comet EV"],
  "Volkswagen": ["Virtus", "Taigun", "Tiguan"],
  "Skoda": ["Slavia", "Kushaq", "Kylaq"],
};

const FILE_STAGES = [
  "Total Punched",
  "In Process",
  "Cancelled",
  "CIBIL Check",
  "Approved",
  "Disbursed",
];
let appState = {
  rates: JSON.parse(JSON.stringify(DEFAULT_CATEGORY_RATES)),
  agents: [],
  files: [],
  withdrawals: [],
  selectedPartner: PARTNERS_180_PLUS[0],
  selectedCarMake: Object.keys(CAR_CATALOGUE)[0],
  selectedCarModel: CAR_CATALOGUE[Object.keys(CAR_CATALOGUE)[0]][0],
  activeAgentStageFilter: "ALL",
  activeAdminStageFilter: "ALL",
};

let currentAgent = null;
let brandTapCount = 0;
let brandTapTimer = null;

function $(id) {
  return document.getElementById(id);
}

function formatINR(num) {
  return "₹" + Number(num || 0).toLocaleString("en-IN");
}

function loadLocalStore() {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      appState = {
        ...appState,
        ...parsed,
        rates: { ...JSON.parse(JSON.stringify(DEFAULT_CATEGORY_RATES)), ...(parsed.rates || {}) },
      };
    }
  } catch (_) {}
}

function saveLocalStore() {
  try {
    localStorage.setItem(
      LOCAL_STORE_KEY,
      JSON.stringify({
        rates: appState.rates,
        agents: appState.agents,
        files: appState.files,
        withdrawals: appState.withdrawals,
      })
    );
  } catch (_) {}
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

function getAgentRatePct(category) {
  const r = appState.rates[category] || DEFAULT_CATEGORY_RATES["Personal Loan"];
  return Number(r.agentPct || 1.0);
}

function calcAgentCommission(category, loanAmount) {
  const pct = getAgentRatePct(category);
  return Math.round(((Number(loanAmount) || 0) * pct) / 100);
}

// Page View Switcher (Home / Separate Agent Page / Separate Admin Page)
function showPageView(viewName) {
  $("homeView").classList.toggle("hidden", viewName !== "home");
  $("agentPageView").classList.toggle("hidden", viewName !== "agent");
  $("adminPageView").classList.toggle("hidden", viewName !== "admin");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (viewName === "agent" && currentAgent) renderAgentPortal();
  if (viewName === "admin") renderAdminPortal();
}

// 1. Render 180+ Partners (Scrolling Strip + Searchable Grid)
function renderPartners180Plus(filterText = "") {
  const q = String(filterText || "").trim().toLowerCase();
  const filtered = PARTNERS_180_PLUS.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.type.toLowerCase().includes(q)
  );

  const marqueeItems = PARTNERS_180_PLUS.slice(0, 36);
  const marqueeHtml = [...marqueeItems, ...marqueeItems]
    .map(
      (p) => `
      <span class="bank-pill-chip" style="background:${p.color};" onclick="openBankWizard('${p.name.replace(/'/g, "\\'")}')">
        <span class="bank-code-badge">${p.code}</span>
        <span>${p.name}</span>
      </span>`
    )
    .join("");
  $("partnersMarqueeTrack").innerHTML = marqueeHtml;

  $("partnersDirectoryGrid").innerHTML = filtered
    .map(
      (p) => `
      <div class="partner-card" style="border-left-color:${p.color};" onclick="openBankWizard('${p.name.replace(/'/g, "\\'")}')">
        <div class="partner-card-top">
          <span class="partner-logo-mark" style="background:${p.color};">${p.code}</span>
          <div>
            <strong>${p.name}</strong>
            <small>${p.type}</small>
          </div>
        </div>
        <small>${p.terms}</small>
      </div>`
    )
    .join("");

  // Populate partner dropdown inside Agent Punch tab
  const select = $("apPartnerSelect");
  if (select) {
    select.innerHTML = PARTNERS_180_PLUS.map((p) => `<option value="${p.name}">${p.name} (${p.type})</option>`).join("");
  }
}

// 2. Render Loan Categories & Live Agent Payout %
function renderCategoryRates() {
  $("categoryRatesGrid").innerHTML = Object.entries(appState.rates)
    .map(([cat, info]) => {
      return `
        <div class="product-card">
          <span class="rate-highlight">Agent Payout: ${info.agentPct}%</span>
          <h4>${cat}</h4>
          <p class="muted-text">Bank Indicative Payout: ${info.bankIndicativePct}% • APR: ${info.apr} • Tenure: ${info.tenure}</p>
          <button type="button" class="btn btn-outline btn-sm" onclick="startCategoryWizard('${cat.replace(/'/g, "\\'")}')">
            Punch ${cat} File
          </button>
        </div>`;
    })
    .join("");
}

// 3. Car Company & Model Dropdown + Search
function initCarFinder() {
  const makeSel = $("carMakeSelect");
  const modelSel = $("carModelSelect");
  const searchInp = $("carModelSearchInput");

  makeSel.innerHTML = Object.keys(CAR_CATALOGUE)
    .map((make) => `<option value="${make}">${make}</option>`)
    .join("");

  function refreshModels() {
    const make = makeSel.value;
    const query = (searchInp.value || "").trim().toLowerCase();
    appState.selectedCarMake = make;

    let models = CAR_CATALOGUE[make] || [];
    if (query) {
      // Search across all car companies & models when typing in search bar
      const allMatches = [];
      Object.entries(CAR_CATALOGUE).forEach(([mName, mList]) => {
        mList.forEach((mod) => {
          if (mod.toLowerCase().includes(query) || mName.toLowerCase().includes(query)) {
            allMatches.push({ make: mName, model: mod });
          }
        });
      });
      if (allMatches.length > 0) {
        modelSel.innerHTML = allMatches
          .map((item) => `<option value="${item.make} — ${item.model}">${item.make} — ${item.model}</option>`)
          .join("");
        appState.selectedCarModel = modelSel.value;
      } else {
        modelSel.innerHTML = `<option value="">No matching car model found</option>`;
        appState.selectedCarModel = "";
      }
    } else {
      modelSel.innerHTML = models.map((mod) => `<option value="${make} ${mod}">${make} ${mod}</option>`).join("");
      appState.selectedCarModel = modelSel.value;
    }

    const preview = $("carModelPreview");
    if (appState.selectedCarModel) {
      preview.classList.remove("hidden");
      preview.innerHTML = `
        <div><strong>Selected Vehicle:</strong> ${appState.selectedCarModel} • <strong>Car Loan Agent Payout:</strong> ${getAgentRatePct("Car Loan")}%</div>
        <button type="button" class="btn btn-primary btn-sm" onclick="openCarLoanWizard()">Proceed to Car Loan Form</button>
      `;
    } else {
      preview.classList.add("hidden");
    }
  }

  makeSel.addEventListener("change", refreshModels);
  searchInp.addEventListener("input", refreshModels);
  modelSel.addEventListener("change", () => {
    appState.selectedCarModel = modelSel.value;
    refreshModels();
  });

  refreshModels();
}

window.openCarLoanWizard = function () {
  openBankWizard(appState.selectedPartner?.name || "HDFC Bank", "Car Loan", appState.selectedCarModel);
};

window.startCategoryWizard = function (category) {
  openBankWizard(appState.selectedPartner?.name || "State Bank of India (SBI)", category, "");
};

// 4. Step-by-Step Loan Wizard + PDF Generation
window.openBankWizard = function (partnerName, preCategory = "", preCar = "") {
  const partner = PARTNERS_180_PLUS.find((p) => p.name === partnerName) || PARTNERS_180_PLUS[0];
  appState.selectedPartner = partner;

  $("bankWizardSection").classList.remove("hidden");
  $("wizardPartnerBadge").textContent = `${partner.code} • ${partner.type}`;
  $("wizardBankTitle").textContent = `${partner.name} — Step-by-Step Loan File`;
  $("wizardBankMeta").textContent = partner.terms;

  if (preCategory) $("wizLoanCategory").value = preCategory;
  if (preCar || appState.selectedCarModel) {
    $("wizCarSelection").value = preCar || appState.selectedCarModel;
    if (!preCategory) $("wizLoanCategory").value = "Car Loan";
  }
  if (currentAgent) $("wizAgentEmpId").value = currentAgent.employeeId;

  updateWizardPayoutPreview();
  setWizardStep(1);
  $("bankWizardSection").scrollIntoView({ behavior: "smooth" });
};

function setWizardStep(stepNum) {
  [1, 2, 3].forEach((n) => {
    $(`wizardStep${n}`).classList.toggle("hidden", n !== stepNum);
    document.querySelector(`[data-step-btn="${n}"]`)?.classList.toggle("active", n === stepNum);
  });
}

function updateWizardPayoutPreview() {
  const cat = $("wizLoanCategory").value;
  const amt = Number($("wizLoanAmount").value || 0);
  const pct = getAgentRatePct(cat);
  const est = calcAgentCommission(cat, amt);
  $("wizExpectedPayout").value = `${pct}% Agent Rate • Est. Earning: ${formatINR(est)}`;
}

function generateApplicationPdf(record) {
  try {
    const jspdfLib = window.jspdf;
    if (!jspdfLib || !jspdfLib.jsPDF) return;
    const doc = new jspdfLib.jsPDF();
    doc.setFontSize(16);
    doc.text("ADIJHAR FINANCE — LOAN FILE DOSSIER", 14, 18);
    doc.setFontSize(10);
    doc.text("Adijhar India Private Limited (adijhar.com)", 14, 25);
    doc.line(14, 29, 196, 29);

    const lines = [
      `File ID: ${record.fileId}`,
      `Partner Bank / NBFC: ${record.partnerName}`,
      `Agent Employee ID: ${record.employeeId || "Direct / Unassigned"}`,
      `Borrower Name: ${record.customerName}`,
      `Borrower Mobile: ${record.customerMobile}`,
      `Borrower PAN: ${record.customerPan}`,
      `Loan Category: ${record.loanProduct}`,
      `Loan Amount: ${formatINR(record.loanAmount)}`,
      `Car / Reference Note: ${record.carOrRef || "N/A"}`,
      `Agent Commission Rate: ${record.commissionPct}% (${formatINR(record.adminSetCommission)})`,
      `Current Stage: ${record.stage}`,
      `Uploaded Docs: ${(record.docs || []).join(", ") || "None"}`,
      `Generated On: ${new Date().toLocaleString("en-IN")}`,
    ];

    let y = 38;
    lines.forEach((line) => {
      doc.text(line, 14, y);
      y += 8;
    });
    doc.save(`${record.fileId}_Adijhar_Finance.pdf`);
  } catch (err) {
    console.warn("PDF export notice:", err.message);
  }
}

// 5. State -> District -> City Cascading Selector for Agent Registration
function initGeoDropdowns() {
  const stateSel = $("signupState");
  const distSel = $("signupDistrict");
  const citySel = $("signupCity");

  stateSel.innerHTML = Object.keys(INDIA_GEO_DATA)
    .map((st) => `<option value="${st}">${st}</option>`)
    .join("");

  function updateDistricts() {
    const st = stateSel.value;
    const districts = Object.keys(INDIA_GEO_DATA[st] || {});
    distSel.innerHTML = districts.map((d) => `<option value="${d}">${d}</option>`).join("");
    updateCities();
  }

  function updateCities() {
    const st = stateSel.value;
    const dist = distSel.value;
    const cities = (INDIA_GEO_DATA[st] && INDIA_GEO_DATA[st][dist]) || [];
    citySel.innerHTML = cities.map((c) => `<option value="${c}">${c}</option>`).join("");
  }

  stateSel.addEventListener("change", updateDistricts);
  distSel.addEventListener("change", updateCities);
  updateDistricts();
}

// 6. Agent Portal Rendering (Profile, KYC Status, 6 Stage Cards, Earnings & Locked KYC Withdrawal)
function switchAgentSubTab(tabName) {
  ["dashboard", "punch", "earnings", "profile"].forEach((t) => {
    const cap = t.charAt(0).toUpperCase() + t.slice(1);
    $(`agentSub${cap}`).classList.toggle("hidden", t !== tabName);
    document.querySelector(`[data-agent-tab="${t}"]`)?.classList.toggle("active", t === tabName);
  });
}

function getAgentComputedStats(empId) {
  const myFiles = appState.files.filter((f) => f.employeeId === empId);
  const myWithdrawals = appState.withdrawals.filter((w) => w.employeeId === empId);
  const totalEarned = myFiles
    .filter((f) => f.stage === "Approved" || f.stage === "Disbursed")
    .reduce((sum, f) => sum + Number(f.adminSetCommission || 0), 0);
  const totalWithdrawn = myWithdrawals
    .filter((w) => w.status === "Settled / Paid")
    .reduce((sum, w) => sum + Number(w.amount || 0), 0);
  const availableBalance = Math.max(0, totalEarned - totalWithdrawn);
  return { myFiles, myWithdrawals, totalEarned, totalWithdrawn, availableBalance };
}

function renderAgentPortal() {
  if (!currentAgent) {
    $("agentAuthCard").classList.remove("hidden");
    $("agentWorkspaceShell").classList.add("hidden");
    $("agentPageLogoutBtn").classList.add("hidden");
    return;
  }

  const freshAgent = appState.agents.find((a) => a.employeeId === currentAgent.employeeId) || currentAgent;
  currentAgent = freshAgent;

  $("agentAuthCard").classList.add("hidden");
  $("agentWorkspaceShell").classList.remove("hidden");
  $("agentPageLogoutBtn").classList.remove("hidden");

  $("agentEmpBadge").textContent = freshAgent.employeeId;
  $("agentSideName").textContent = freshAgent.fullName;
  if (freshAgent.photoData) $("agentAvatarImg").src = freshAgent.photoData;

  const kycBadge = $("agentKycStatusBadge");
  kycBadge.textContent = `KYC Status: ${freshAgent.kycStatus || "Pending Approval"}`;
  kycBadge.className = `kyc-pill ${freshAgent.kycStatus === "Approved" ? "kyc-approved" : "kyc-pending"}`;

  $("agentPunchLockNote").textContent =
    freshAgent.kycStatus === "Approved"
      ? "KYC Approved — You can punch loan files and upload salary slips / KYC docs."
      : "KYC Pending Admin Verification — Files can be prepared, and full partner payout activates once Admin approves KYC.";

  const { myFiles, myWithdrawals, totalEarned, totalWithdrawn, availableBalance } = getAgentComputedStats(freshAgent.employeeId);

  const counts = {
    "Total Punched": myFiles.length,
    "In Process": myFiles.filter((f) => f.stage === "In Process").length,
    "Cancelled": myFiles.filter((f) => f.stage === "Cancelled").length,
    "CIBIL Check": myFiles.filter((f) => f.stage === "CIBIL Check").length,
    "Approved": myFiles.filter((f) => f.stage === "Approved").length,
    "Disbursed": myFiles.filter((f) => f.stage === "Disbursed").length,
  };

  $("agentStageCardsGrid").innerHTML = FILE_STAGES.map(
    (st) => `
      <div class="stat-card" onclick="filterAgentByStage('${st}')">
        <span>${st}</span>
        <strong>${counts[st] ?? 0}</strong>
      </div>`
  ).join("");

  const visibleFiles =
    appState.activeAgentStageFilter === "ALL" || appState.activeAgentStageFilter === "Total Punched"
      ? myFiles
      : myFiles.filter((f) => f.stage === appState.activeAgentStageFilter);

  $("agentFilesBody").innerHTML =
    visibleFiles.length === 0
      ? `<tr><td colspan="7">No files in this view.</td></tr>`
      : visibleFiles
          .map(
            (f) => `
            <tr>
              <td><strong>${f.fileId}</strong></td>
              <td>${f.customerName}<br/><small>${f.customerMobile}</small></td>
              <td>${f.partnerName}<br/><small>${f.loanProduct}</small></td>
              <td>${formatINR(f.loanAmount)}</td>
              <td>${formatINR(f.adminSetCommission)} <small>(${f.commissionPct}%)</small></td>
              <td><strong>${f.stage}</strong></td>
              <td>
                <button type="button" class="btn btn-outline btn-sm" onclick="generateApplicationPdfById('${f.fileId}')">PDF</button>
              </td>
            </tr>`
          )
          .join("");

  // Earnings & Locked KYC Bank
  $("agentAvailableBalance").textContent = formatINR(availableBalance);
  $("agentTotalEarnedText").textContent = `Total Earned: ${formatINR(totalEarned)} • Settled: ${formatINR(totalWithdrawn)}`;
  $("agentLockedBankText").textContent = freshAgent.bankUpi || "Not Set";
  $("withdrawLockedAccountField").value = `${freshAgent.bankUpi || ""} (Locked from KYC)`;

  $("agentEarningsTableBody").innerHTML =
    myFiles.length === 0
      ? `<tr><td colspan="6">No earnings records yet.</td></tr>`
      : myFiles
          .map(
            (f) => `
            <tr>
              <td>${f.fileId}</td>
              <td>${f.loanProduct}</td>
              <td>${formatINR(f.loanAmount)}</td>
              <td>${f.commissionPct}%</td>
              <td><strong>${formatINR(f.adminSetCommission)}</strong></td>
              <td>${f.stage}</td>
            </tr>`
          )
          .join("");

  $("agentWithdrawHistoryBody").innerHTML =
    myWithdrawals.length === 0
      ? `<tr><td colspan="5">No withdrawal or payout entries yet.</td></tr>`
      : myWithdrawals
          .map(
            (w) => `
            <tr>
              <td>${w.dateStr}</td>
              <td>${formatINR(w.amount)}</td>
              <td>${w.account}</td>
              <td>${w.type || "Withdrawal Request"}</td>
              <td><strong>${w.status}</strong></td>
            </tr>`
          )
          .join("");

  // Profile form prefill
  $("profName").value = freshAgent.fullName || "";
  $("profMobile").value = freshAgent.mobile || "";
  $("profEmail").value = freshAgent.email || "";
  $("profPan").value = freshAgent.pan || "";
  $("profAadhaar").value = freshAgent.aadhaarRef || "";
  $("profBankUpi").value = freshAgent.bankUpi || "";
}

window.filterAgentByStage = function (stage) {
  appState.activeAgentStageFilter = stage;
  renderAgentPortal();
};

window.generateApplicationPdfById = function (fileId) {
  const rec = appState.files.find((f) => f.fileId === fileId);
  if (rec) generateApplicationPdf(rec);
};

// 7. Admin Portal Rendering
function renderAdminPortal() {
  const files = appState.files;
  const counts = {
    "Total Punched": files.length,
    "In Process": files.filter((f) => f.stage === "In Process").length,
    "Cancelled": files.filter((f) => f.stage === "Cancelled").length,
    "CIBIL Check": files.filter((f) => f.stage === "CIBIL Check").length,
    "Approved": files.filter((f) => f.stage === "Approved").length,
    "Disbursed": files.filter((f) => f.stage === "Disbursed").length,
  };

  $("adminStageCardsGrid").innerHTML = FILE_STAGES.map(
    (st) => `
      <div class="stat-card">
        <span>${st}</span>
        <strong>${counts[st] ?? 0}</strong>
      </div>`
  ).join("");

  $("adminKycTableBody").innerHTML =
    appState.agents.length === 0
      ? `<tr><td colspan="6">No registered agents yet.</td></tr>`
      : appState.agents
          .map(
            (a) => `
            <tr>
              <td><strong>${a.employeeId}</strong></td>
              <td>${a.fullName}<br/><small>${a.mobile}</small></td>
              <td>${a.city || ""}, ${a.district || ""}, ${a.state || ""}</td>
              <td>PAN: ${a.pan}<br/><small>Bank: ${a.bankUpi}</small></td>
              <td><strong>${a.kycStatus || "Pending Approval"}</strong></td>
              <td>
                <button type="button" class="btn btn-primary btn-sm" onclick="approveAgentKyc('${a.employeeId}')">Approve KYC</button>
              </td>
            </tr>`
          )
          .join("");

  $("adminFilesTableBody").innerHTML =
    files.length === 0
      ? `<tr><td colspan="8">No punched files yet.</td></tr>`
      : files
          .map(
            (f) => `
            <tr>
              <td><strong>${f.fileId}</strong></td>
              <td>${f.employeeId || "-"}</td>
              <td>${f.customerName}<br/><small>${f.customerMobile}</small></td>
              <td>${f.partnerName}<br/><small>${f.loanProduct}</small></td>
              <td>${formatINR(f.loanAmount)}</td>
              <td>${formatINR(f.adminSetCommission)}</td>
              <td>
                <select onchange="adminUpdateFileStage('${f.fileId}', this.value)">
                  ${["In Process", "CIBIL Check", "Approved", "Disbursed", "Cancelled"]
                    .map((st) => `<option value="${st}" ${f.stage === st ? "selected" : ""}>${st}</option>`)
                    .join("")}
                </select>
              </td>
              <td>
                <button type="button" class="btn btn-outline btn-sm" onclick="generateApplicationPdfById('${f.fileId}')">Download PDF</button>
              </td>
            </tr>`
          )
          .join("");

  $("adminCommissionControlsGrid").innerHTML = Object.entries(appState.rates)
    .map(
      ([cat, info]) => `
        <div class="form-group">
          <label>${cat} — Agent Payout (%)</label>
          <input type="number" step="0.05" min="0" max="25" id="rateInput_${encodeURIComponent(cat)}" value="${info.agentPct}" />
        </div>`
    )
    .join("");

  $("adminWithdrawalsBody").innerHTML =
    appState.withdrawals.length === 0
      ? `<tr><td colspan="6">No withdrawal requests yet.</td></tr>`
      : appState.withdrawals
          .map(
            (w) => `
            <tr>
              <td>${w.dateStr}</td>
              <td>${w.employeeId}</td>
              <td>${w.account}</td>
              <td>${formatINR(w.amount)}</td>
              <td><strong>${w.status}</strong></td>
              <td>
                ${
                  w.status === "Settled / Paid"
                    ? "Paid"
                    : `<button type="button" class="btn btn-primary btn-sm" onclick="settleWithdrawal('${w.id}')">Mark Paid &amp; Settle</button>`
                }
              </td>
            </tr>`
          )
          .join("");
}

window.approveAgentKyc = function (empId) {
  appState.agents = appState.agents.map((a) => (a.employeeId === empId ? { ...a, kycStatus: "Approved" } : a));
  saveLocalStore();
  renderAdminPortal();
};

window.adminUpdateFileStage = function (fileId, newStage) {
  appState.files = appState.files.map((f) => (f.fileId === fileId ? { ...f, stage: newStage } : f));
  saveLocalStore();
  renderAdminPortal();
};

window.settleWithdrawal = function (wdId) {
  appState.withdrawals = appState.withdrawals.map((w) => (w.id === wdId ? { ...w, status: "Settled / Paid" } : w));
  saveLocalStore();
  renderAdminPortal();
};

// 8. Wire All Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  loadLocalStore();
  renderPartners180Plus();
  renderCategoryRates();
  initCarFinder();
  initGeoDropdowns();

  const savedLogo = localStorage.getItem(LOGO_KEY);
  if (savedLogo) {
    $("brandLogoImg").src = savedLogo;
    $("brandLogoImg").classList.remove("hidden");
  }

  // Navigation buttons
  $("openAgentPortalBtn").addEventListener("click", () => showPageView("agent"));
  $("heroJoinAgentBtn").addEventListener("click", () => showPageView("agent"));
  $("openAdminPortalBtn").addEventListener("click", () => showPageView("admin"));
  $("agentBackHomeBtn").addEventListener("click", () => showPageView("home"));
  $("adminBackHomeBtn").addEventListener("click", () => showPageView("home"));

  $("partnerSearchInput").addEventListener("input", (e) => renderPartners180Plus(e.target.value));

  // Wizard step navigation
  $("closeWizardBtn").addEventListener("click", () => $("bankWizardSection").classList.add("hidden"));
  $("nextToStep2Btn").addEventListener("click", () => setWizardStep(2));
  $("backToStep1Btn").addEventListener("click", () => setWizardStep(1));
  $("nextToStep3Btn").addEventListener("click", () => setWizardStep(3));
  $("backToStep2Btn").addEventListener("click", () => setWizardStep(2));
  document.querySelectorAll("[data-step-btn]").forEach((btn) => {
    btn.addEventListener("click", () => setWizardStep(Number(btn.getAttribute("data-step-btn"))));
  });
  $("wizLoanCategory").addEventListener("change", updateWizardPayoutPreview);
  $("wizLoanAmount").addEventListener("input", updateWizardPayoutPreview);

  $("stepLoanWizardForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const category = $("wizLoanCategory").value;
    const amount = Number($("wizLoanAmount").value || 0);
    const pct = getAgentRatePct(category);
    const comm = calcAgentCommission(category, amount);
    const docs = [];
    if ($("wizDocIncome").files?.[0]) docs.push($("wizDocIncome").files[0].name);
    if ($("wizDocKyc").files?.[0]) docs.push($("wizDocKyc").files[0].name);

    const record = {
      fileId: "AF-" + Math.floor(100000 + Math.random() * 900000),
      partnerName: appState.selectedPartner?.name || "Regulated Bank",
      employeeId: ($("wizAgentEmpId").value || currentAgent?.employeeId || "DIRECT-LSP").trim().toUpperCase(),
      customerName: $("wizCustName").value.trim(),
      customerMobile: $("wizCustMobile").value.trim(),
      customerPan: $("wizCustPan").value.trim().toUpperCase(),
      loanProduct: category,
      loanAmount: amount,
      carOrRef: $("wizCarSelection").value.trim(),
      commissionPct: pct,
      adminSetCommission: comm,
      stage: "In Process",
      docs,
    };

    appState.files.unshift(record);
    saveLocalStore();
    generateApplicationPdf(record);

    $("wizardResultBox").classList.remove("hidden");
    $("wizardResultBox").innerHTML = `
      <strong>File Punched &amp; PDF Ready!</strong> File ID: <strong>${record.fileId}</strong> • Partner: ${record.partnerName} • Est. Payout: ${formatINR(comm)}.
      PDF downloaded automatically and sent to Admin queue.
    `;
    $("stepLoanWizardForm").reset();
  });

  // Agent Auth Tabs
  $("tabAgentLogin").addEventListener("click", () => {
    $("tabAgentLogin").classList.add("active");
    $("tabAgentSignup").classList.remove("active");
    $("agentLoginForm").classList.remove("hidden");
    $("agentSignupForm").classList.add("hidden");
  });
  $("tabAgentSignup").addEventListener("click", () => {
    $("tabAgentSignup").classList.add("active");
    $("tabAgentLogin").classList.remove("active");
    $("agentSignupForm").classList.remove("hidden");
    $("agentLoginForm").classList.add("hidden");
  });

  // Agent Sign Up
  $("agentSignupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const empId = `AF-EMP-${1001 + appState.agents.length}`;
    const agentObj = {
      employeeId: empId,
      fullName: $("signupName").value.trim(),
      mobile: $("signupMobile").value.trim(),
      email: $("signupEmail").value.trim().toLowerCase(),
      state: $("signupState").value,
      district: $("signupDistrict").value,
      city: $("signupCity").value,
      pan: $("signupPan").value.trim().toUpperCase(),
      aadhaarRef: $("signupAadhaar").value.trim(),
      bankUpi: $("signupBankUpi").value.trim(),
      password: $("signupPassword").value,
      kycStatus: "Pending Approval",
    };

    try {
      const apiRes = await apiRequest("/api/agents/signup", {
        method: "POST",
        body: JSON.stringify({
          fullName: agentObj.fullName,
          mobile: agentObj.mobile,
          email: agentObj.email,
          city: `${agentObj.city}, ${agentObj.state}`,
          pan: agentObj.pan,
          aadhaarRef: agentObj.aadhaarRef,
          bankUpi: agentObj.bankUpi,
          password: agentObj.password,
        }),
      });
      if (apiRes?.agent?.employeeId) agentObj.employeeId = apiRes.agent.employeeId;
    } catch (_) {}

    appState.agents.push(agentObj);
    currentAgent = agentObj;
    saveLocalStore();
    $("signupFeedback").textContent = `Registered ${agentObj.employeeId}! KYC sent to Admin for approval.`;
    $("agentSignupForm").reset();
    renderAgentPortal();
  });

  // Agent Sign In
  $("agentLoginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const idVal = $("loginIdentifier").value.trim().toLowerCase();
    const found = appState.agents.find(
      (a) =>
        a.employeeId.toLowerCase() === idVal ||
        a.mobile.toLowerCase() === idVal ||
        a.email.toLowerCase() === idVal
    );
    if (!found) {
      $("loginFeedback").textContent = "Account not found. Please register first or check Employee ID / Mobile.";
      return;
    }
    currentAgent = found;
    $("loginFeedback").textContent = "";
    renderAgentPortal();
  });

  $("agentPageLogoutBtn").addEventListener("click", () => {
    currentAgent = null;
    renderAgentPortal();
  });

  // Agent sub-tabs & reset filter
  document.querySelectorAll("[data-agent-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchAgentSubTab(btn.getAttribute("data-agent-tab")));
  });
  $("agentFilterResetBtn").addEventListener("click", () => {
    appState.activeAgentStageFilter = "ALL";
    renderAgentPortal();
  });

  // Agent Punch File with Commission Preview & Docs
  function refreshAgentPunchPreview() {
    const cat = $("apCategorySelect").value;
    const amt = Number($("apLoanAmount").value || 0);
    $("apCommissionPreview").value = `${getAgentRatePct(cat)}% • Est. Earning: ${formatINR(calcAgentCommission(cat, amt))}`;
  }
  $("apCategorySelect").addEventListener("change", refreshAgentPunchPreview);
  $("apLoanAmount").addEventListener("input", refreshAgentPunchPreview);

  $("agentPunchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!currentAgent) return;
    const cat = $("apCategorySelect").value;
    const amt = Number($("apLoanAmount").value || 0);
    const docs = [];
    if ($("apDocSalary").files?.[0]) docs.push($("apDocSalary").files[0].name);
    if ($("apDocExtra").files?.[0]) docs.push($("apDocExtra").files[0].name);

    const record = {
      fileId: "AF-" + Math.floor(100000 + Math.random() * 900000),
      partnerName: $("apPartnerSelect").value,
      employeeId: currentAgent.employeeId,
      customerName: $("apCustName").value.trim(),
      customerMobile: $("apCustMobile").value.trim(),
      customerPan: $("apCustPan").value.trim().toUpperCase(),
      loanProduct: cat,
      loanAmount: amt,
      carOrRef: $("apCarModel").value.trim(),
      commissionPct: getAgentRatePct(cat),
      adminSetCommission: calcAgentCommission(cat, amt),
      stage: "In Process",
      docs,
    };

    appState.files.unshift(record);
    saveLocalStore();
    generateApplicationPdf(record);
    $("apFeedback").textContent = `File ${record.fileId} punched & PDF downloaded!`;
    $("agentPunchForm").reset();
    renderAgentPortal();
    switchAgentSubTab("dashboard");
  });

  // Agent Withdrawal Request using Locked KYC Account
  $("agentWithdrawForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!currentAgent) return;
    const amt = Number($("withdrawAmountInput").value || 0);
    const { availableBalance } = getAgentComputedStats(currentAgent.employeeId);
    if (amt <= 0 || amt > availableBalance) {
      $("withdrawFeedback").textContent = `Insufficient available balance (Available: ${formatINR(availableBalance)}).`;
      return;
    }

    appState.withdrawals.unshift({
      id: "WD-" + Date.now(),
      employeeId: currentAgent.employeeId,
      amount: amt,
      account: currentAgent.bankUpi,
      type: "Agent Withdrawal Request",
      status: "Pending Admin Payout",
      dateStr: new Date().toLocaleString("en-IN"),
    });
    saveLocalStore();
    $("withdrawAmountInput").value = "";
    $("withdrawFeedback").textContent = "Withdrawal request recorded and sent to Admin payout queue.";
    renderAgentPortal();
  });

  // Agent Profile, Photo & KYC Resubmission
  $("agentPhotoInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file || !currentAgent) return;
    const reader = new FileReader();
    reader.onload = () => {
      currentAgent.photoData = String(reader.result || "");
      appState.agents = appState.agents.map((a) => (a.employeeId === currentAgent.employeeId ? currentAgent : a));
      saveLocalStore();
      renderAgentPortal();
    };
    reader.readAsDataURL(file);
  });

  $("agentProfileKycForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!currentAgent) return;
    currentAgent.fullName = $("profName").value.trim();
    currentAgent.mobile = $("profMobile").value.trim();
    currentAgent.email = $("profEmail").value.trim().toLowerCase();
    if ($("profNewPassword").value.trim()) currentAgent.password = $("profNewPassword").value.trim();
    currentAgent.pan = $("profPan").value.trim().toUpperCase();
    currentAgent.aadhaarRef = $("profAadhaar").value.trim();
    currentAgent.bankUpi = $("profBankUpi").value.trim();
    currentAgent.kycStatus = "Pending Approval";

    appState.agents = appState.agents.map((a) => (a.employeeId === currentAgent.employeeId ? currentAgent : a));
    saveLocalStore();
    $("profileSaveFeedback").textContent = "Profile & KYC submitted! Status set to Pending Approval for Admin review.";
    renderAgentPortal();
  });

  // 5-Tap Header Shortcut to Admin Page
  $("brandTapTarget").addEventListener("click", () => {
    brandTapCount += 1;
    clearTimeout(brandTapTimer);
    brandTapTimer = setTimeout(() => (brandTapCount = 0), 2000);
    if (brandTapCount >= 5) {
      brandTapCount = 0;
      showPageView("admin");
    }
  });

  // Admin Unlock & Controls
  $("unlockAdminBtn").addEventListener("click", () => {
    if ($("adminPasscodeInput").value === ADMIN_PASSCODE) {
      $("adminLoginCard").classList.add("hidden");
      $("adminDashboardShell").classList.remove("hidden");
      $("adminPageLockBtn").classList.remove("hidden");
      $("adminAuthFeedback").textContent = "";
      renderAdminPortal();
    } else {
      $("adminAuthFeedback").textContent = "Incorrect Admin Passcode.";
    }
  });

  $("adminPageLockBtn").addEventListener("click", () => {
    $("adminLoginCard").classList.remove("hidden");
    $("adminDashboardShell").classList.add("hidden");
    $("adminPageLockBtn").classList.add("hidden");
  });

  $("saveCommissionRatesBtn").addEventListener("click", () => {
    Object.keys(appState.rates).forEach((cat) => {
      const inp = $(`rateInput_${encodeURIComponent(cat)}`);
      if (inp) appState.rates[cat].agentPct = Number(inp.value || 0);
    });
    saveLocalStore();
    renderCategoryRates();
    refreshAgentPunchPreview();
    $("commissionSaveFeedback").textContent = "Updated commission % saved for agents!";
  });

  $("adminLogoInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      localStorage.setItem(LOGO_KEY, dataUrl);
      $("brandLogoImg").src = dataUrl;
      $("brandLogoImg").classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });

  $("adminGroForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      name: $("groNameInput").value.trim(),
      email: $("groEmailInput").value.trim(),
      phone: $("groPhoneInput").value.trim(),
      address: $("groAddressInput").value.trim(),
    };
    $("groNameDisplay").textContent = payload.name;
    $("groEmailDisplay").textContent = payload.email;
    $("groPhoneDisplay").textContent = payload.phone;
    $("groAddressDisplay").textContent = payload.address;
    try {
      await apiRequest("/api/grievance", { method: "PUT", body: JSON.stringify(payload) });
    } catch (_) {}
    $("groSaveFeedback").textContent = "GRO details updated.";
  });
});
