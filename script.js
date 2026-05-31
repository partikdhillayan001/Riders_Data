const form = document.getElementById('riderForm');
const summaryContainer = document.getElementById('submissionSummary');
const toast = document.getElementById('toast');
const clearButton = document.getElementById('clearButton');

const FIELD_CONFIG = [
  { key: 'brandName', label: 'Brand Name' },
  { key: 'storeName', label: 'Store Name' },
  { key: 'employeeNo', label: 'Employee No' },
  { key: 'employeeName', label: 'Name of the Employee' },
  { key: 'employeeEmail', label: "Employee's Email Address" },
  { key: 'employeeMobile', label: "Employee's Mobile Number" },
  { key: 'employeeGender', label: "Employee's Gender" },
  { key: 'employeeDob', label: "Employee's Date of Birth" },
  { key: 'panNumber', label: "Employee's PAN Number" },
  { key: 'address', label: "Employee's Address" },
  { key: 'city', label: "Employee's City" },
  { key: 'state', label: "Employee's State" },
  { key: 'pinCode', label: "Employee's Pin Code" },
  { key: 'nomineeName', label: 'Nominee Name' },
  { key: 'nomineeGender', label: "Nominee's Gender" },
  { key: 'nomineeDob', label: 'Nominee Date of Birth' },
  { key: 'nomineeRelationship', label: 'Nominee Relationship with the Employee' }
];

const STORAGE_KEY = 'riderFormLastSubmission';

function showToast(message, isError = false) {
  toast.innerHTML = `<div class="toast__message ${isError ? 'error' : ''}">${message}</div>`;
  window.clearTimeout(toast.dismissTimeout);
  toast.dismissTimeout = window.setTimeout(() => {
    toast.innerHTML = '';
  }, 4200);
}

function getFormData() {
  const formData = new FormData(form);
  const payload = {};

  FIELD_CONFIG.forEach(field => {
    payload[field.key] = formData.get(field.key)?.trim() || '';
  });

  return payload;
}

function validateFields(payload) {
  for (const field of FIELD_CONFIG) {
    if (!payload[field.key]) {
      return `Please complete ${field.label}.`;
    }
  }
  return '';
}

function renderSummary(payload) {
  summaryContainer.innerHTML = '';

  const fragment = document.createDocumentFragment();

  FIELD_CONFIG.forEach(field => {
    const item = document.createElement('div');
    item.className = 'summary-item';
    item.innerHTML = `
      <strong>${field.label}</strong>
      <span>${escapeHtml(payload[field.key])}</span>
    `;
    fragment.appendChild(item);
  });

  summaryContainer.appendChild(fragment);
}

function saveSubmission(payload) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    console.warn('Unable to save preview data locally.', error);
  }
}

function loadLastSubmission() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

form.addEventListener('submit', event => {
  event.preventDefault();

  const payload = getFormData();
  const validationError = validateFields(payload);

  if (validationError) {
    showToast(validationError, true);
    return;
  }

  renderSummary(payload);
  saveSubmission(payload);
  showToast('Form submitted successfully. Preview is shown on the right.');
  form.classList.add('submitted');
});

clearButton.addEventListener('click', () => {
  form.reset();
  form.querySelector('input, textarea, select').focus();
  showToast('Form fields cleared.');
});

window.addEventListener('DOMContentLoaded', () => {
  const existing = loadLastSubmission();
  if (existing) {
    renderSummary(existing);
    showToast('Loaded the last previewed submission.', false);
  }
});
