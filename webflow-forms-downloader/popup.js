const API_BASE = "https://api.webflow.com/v2";

const apiKeyInput = document.getElementById("apiKey");
const siteIdInput = document.getElementById("siteId");
const rememberMeInput = document.getElementById("rememberMe");
const fetchBtn = document.getElementById("fetchBtn");
const statusEl = document.getElementById("status");

init();

async function init() {
  const stored = await chrome.storage.local.get(["apiKey", "siteId", "rememberMe"]);
  if (stored.rememberMe) {
    rememberMeInput.checked = true;
    if (stored.apiKey) apiKeyInput.value = stored.apiKey;
    if (stored.siteId) siteIdInput.value = stored.siteId;
  }
}

fetchBtn.addEventListener("click", handleFetch);

async function handleFetch() {
  const apiKey = apiKeyInput.value.trim();
  const siteId = siteIdInput.value.trim();
  const format = document.querySelector('input[name="format"]:checked').value;

  if (!apiKey || !siteId) {
    setStatus("Please enter both an API key and a Site ID.", "error");
    return;
  }

  if (rememberMeInput.checked) {
    await chrome.storage.local.set({ apiKey, siteId, rememberMe: true });
  } else {
    await chrome.storage.local.remove(["apiKey", "siteId"]);
    await chrome.storage.local.set({ rememberMe: false });
  }

  fetchBtn.disabled = true;
  try {
    setStatus("Fetching forms...");
    const forms = await getForms(apiKey, siteId);

    if (forms.length === 0) {
      setStatus("No forms found on this site.", "error");
      return;
    }

    const formsWithSubmissions = [];
    for (let i = 0; i < forms.length; i++) {
      const form = forms[i];
      setStatus(`Fetching submissions ${i + 1}/${forms.length}: ${form.displayName || form.id}...`);
      const submissions = await getAllSubmissions(apiKey, form.id);
      formsWithSubmissions.push({ form, submissions });
    }

    setStatus("Preparing download...");
    if (format === "json") {
      downloadJson(formsWithSubmissions, siteId);
    } else {
      await downloadCsvPerForm(formsWithSubmissions);
    }

    const totalSubmissions = formsWithSubmissions.reduce((sum, f) => sum + f.submissions.length, 0);
    setStatus(
      `Done. Downloaded ${forms.length} form(s) with ${totalSubmissions} total submission(s).`,
      "success"
    );
  } catch (err) {
    console.error(err);
    setStatus(err.message || "Something went wrong.", "error");
  } finally {
    fetchBtn.disabled = false;
  }
}

async function apiRequest(apiKey, path) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "accept-version": "2.0.0",
    },
  });

  if (res.status === 401) {
    throw new Error("Unauthorized: check that your API key is correct and has the forms:read scope.");
  }
  if (res.status === 404) {
    throw new Error("Not found: check that your Site ID is correct.");
  }
  if (res.status === 429) {
    throw new Error("Rate limited by Webflow's API. Wait a moment and try again.");
  }
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Webflow API error (${res.status}): ${body || res.statusText}`);
  }

  return res.json();
}

async function getForms(apiKey, siteId) {
  const forms = [];
  const limit = 100;
  let offset = 0;

  while (true) {
    const data = await apiRequest(apiKey, `/sites/${siteId}/forms?limit=${limit}&offset=${offset}`);
    const page = data.forms || [];
    forms.push(...page);
    if (page.length < limit) break;
    offset += limit;
  }

  return forms;
}

async function getAllSubmissions(apiKey, formId) {
  const submissions = [];
  const limit = 100;
  let offset = 0;

  while (true) {
    const data = await apiRequest(apiKey, `/forms/${formId}/submissions?limit=${limit}&offset=${offset}`);
    const page = data.submissions || [];
    submissions.push(...page);
    if (page.length < limit) break;
    offset += limit;
  }

  return submissions;
}

function downloadJson(formsWithSubmissions, siteId) {
  const payload = {
    siteId,
    exportedAt: new Date().toISOString(),
    forms: formsWithSubmissions.map(({ form, submissions }) => ({ form, submissions })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  triggerDownload(blob, `webflow-forms-${siteId}.json`);
}

async function downloadCsvPerForm(formsWithSubmissions) {
  for (const { form, submissions } of formsWithSubmissions) {
    const csv = buildCsv(submissions);
    const blob = new Blob([csv], { type: "text/csv" });
    const name = sanitizeFilename(form.displayName || form.id);
    await triggerDownload(blob, `webflow-form-${name}.csv`);
  }
}

function buildCsv(submissions) {
  if (submissions.length === 0) {
    return "dateSubmitted\n";
  }

  const fieldNames = new Set();
  for (const submission of submissions) {
    const responseData = submission.formResponse || submission.data || {};
    Object.keys(responseData).forEach((key) => fieldNames.add(key));
  }

  const columns = ["id", "dateSubmitted", ...Array.from(fieldNames)];
  const rows = submissions.map((submission) => {
    const responseData = submission.formResponse || submission.data || {};
    return columns.map((col) => {
      if (col === "id") return csvEscape(submission.id);
      if (col === "dateSubmitted") return csvEscape(submission.dateSubmitted);
      return csvEscape(responseData[col]);
    });
  });

  return [columns.map(csvEscape).join(","), ...rows.map((r) => r.join(","))].join("\n");
}

function csvEscape(value) {
  if (value === undefined || value === null) return "";
  const str = typeof value === "string" ? value : JSON.stringify(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function sanitizeFilename(name) {
  return String(name)
    .trim()
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function triggerDownload(blob, filename) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({ url, filename, saveAs: false }, (downloadId) => {
      URL.revokeObjectURL(url);
      if (chrome.runtime.lastError || downloadId === undefined) {
        reject(new Error(chrome.runtime.lastError?.message || "Download failed."));
      } else {
        resolve(downloadId);
      }
    });
  });
}

function setStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = "status" + (type ? ` ${type}` : "");
}
