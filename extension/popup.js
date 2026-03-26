const TONES = ['Professional', 'Friendly', 'Direct', 'Persuasive'];
let currentTone = 'professional';
let currentDraft = null;

async function init() {
  const { currentDraft: draft, defaultTone, authToken, userPlan, usageCount } =
    await chrome.storage.local.get(['currentDraft', 'defaultTone', 'authToken', 'userPlan', 'usageCount']);

  currentTone = defaultTone || 'professional';

  // Update plan badge
  const planBadge = document.getElementById('planBadge');
  if (userPlan === 'pro' || userPlan === 'team') {
    planBadge.textContent = 'Pro';
    planBadge.classList.add('pro');
  }

  // Update usage
  const usageText = document.getElementById('usageText');
  if (userPlan === 'pro' || userPlan === 'team') {
    usageText.textContent = 'Unlimited drafts';
  } else if (typeof usageCount === 'number') {
    usageText.textContent = `${usageCount}/20 free drafts used`;
  }

  if (!draft) {
    renderEmpty();
  } else if (draft.loading) {
    renderLoading();
    // Poll for updates
    pollForDraft();
  } else if (draft.error) {
    renderError(draft.error);
  } else {
    currentDraft = draft;
    renderResult(draft);
  }
}

function pollForDraft() {
  const interval = setInterval(async () => {
    const { currentDraft: draft } = await chrome.storage.local.get(['currentDraft']);
    if (!draft || draft.loading) return;
    clearInterval(interval);
    if (draft.error) {
      renderError(draft.error);
    } else {
      currentDraft = draft;
      renderResult(draft);
    }
  }, 500);

  // Timeout after 30s
  setTimeout(() => {
    clearInterval(interval);
  }, 30000);
}

function renderEmpty() {
  document.getElementById('content').innerHTML = `
    <div class="empty-state">
      <div class="icon">✍️</div>
      <h3>No draft yet</h3>
      <p>Highlight any text on a webpage, right-click, and select<br><strong style="color:#f59e0b">✍️ Draft Email with QuickDraft</strong></p>
    </div>
  `;
}

function renderLoading() {
  document.getElementById('content').innerHTML = `
    <div class="loading-state">
      <div class="spinner"></div>
      <p>Drafting your email...</p>
    </div>
  `;
}

function renderError(errorType) {
  const content = document.getElementById('content');
  if (errorType === 'free_limit') {
    content.innerHTML = `
      <div class="error-state">
        <div class="error-icon">📊</div>
        <h3>Free limit reached</h3>
        <p>You've used all 20 free drafts this month.<br>Upgrade to Pro for unlimited drafts.</p>
        <a href="https://getquickdraft.com/#pricing" target="_blank" class="btn btn-primary" style="display:inline-block;text-decoration:none;padding:8px 20px;border-radius:6px;background:#f59e0b;color:#0f172a;font-weight:600;">Upgrade to Pro →</a>
      </div>
    `;
  } else if (errorType === 'auth_required') {
    content.innerHTML = `
      <div class="error-state">
        <div class="error-icon">🔐</div>
        <h3>Sign in required</h3>
        <p>Create a free account to start drafting emails instantly.</p>
        <a href="https://getquickdraft.com/login" target="_blank" class="btn btn-primary" style="display:inline-block;text-decoration:none;padding:8px 20px;border-radius:6px;background:#f59e0b;color:#0f172a;font-weight:600;">Sign In →</a>
      </div>
    `;
  } else {
    content.innerHTML = `
      <div class="error-state">
        <div class="error-icon">⚠️</div>
        <h3>Something went wrong</h3>
        <p>${errorType || 'Failed to generate draft. Please try again.'}</p>
        <button class="btn btn-secondary" onclick="clearAndClose()" style="margin-top:4px;">Dismiss</button>
      </div>
    `;
  }
}

function renderResult(draft) {
  const content = document.getElementById('content');
  content.innerHTML = `
    <div class="tone-selector" id="toneSelector">
      ${TONES.map(t => `
        <button class="tone-btn ${t.toLowerCase() === currentTone ? 'active' : ''}"
                data-tone="${t.toLowerCase()}">${t}</button>
      `).join('')}
    </div>

    <div class="subject-field">
      <div class="field-label">Subject</div>
      <input type="text" class="subject-input" id="subjectInput" value="${escapeHtml(draft.subject || '')}">
    </div>

    <div class="field-label">Body</div>
    <textarea class="draft-textarea" id="draftBody">${escapeHtml(draft.body || '')}</textarea>

    <div class="actions">
      <button class="btn btn-primary" onclick="copyDraft()">📋 Copy</button>
      <button class="btn btn-secondary" onclick="openInGmail()">Open in Gmail</button>
      <button class="btn btn-secondary" onclick="regenerate()">↺ Redo</button>
      <button class="btn btn-danger" onclick="clearAndClose()" title="Clear">✕</button>
    </div>
  `;

  // Tone selector events
  document.querySelectorAll('.tone-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentTone = btn.dataset.tone;
      document.querySelectorAll('.tone-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function copyDraft() {
  const subject = document.getElementById('subjectInput')?.value || '';
  const body = document.getElementById('draftBody')?.value || '';
  const text = subject ? `Subject: ${subject}\n\n${body}` : body;

  await navigator.clipboard.writeText(text);

  const feedback = document.getElementById('copyFeedback');
  feedback.classList.add('show');
  setTimeout(() => feedback.classList.remove('show'), 2000);
}

function openInGmail() {
  const subject = encodeURIComponent(document.getElementById('subjectInput')?.value || '');
  const body = encodeURIComponent(document.getElementById('draftBody')?.value || '');
  chrome.tabs.create({ url: `https://mail.google.com/mail/?view=cm&su=${subject}&body=${body}` });
}

async function regenerate() {
  const { currentDraft: draft } = await chrome.storage.local.get(['currentDraft']);
  // Store tone preference and trigger regeneration via background
  await chrome.storage.local.set({ defaultTone: currentTone });
  // Clear draft and show loading
  renderLoading();
  // The background will need the last context — for now show a message
  const content = document.getElementById('content');
  content.innerHTML = `
    <div class="loading-state">
      <div class="spinner"></div>
      <p>Highlight text and right-click to regenerate with new tone.</p>
    </div>
  `;
}

async function clearAndClose() {
  await chrome.storage.local.remove(['currentDraft']);
  renderEmpty();
}

window.copyDraft = copyDraft;
window.openInGmail = openInGmail;
window.regenerate = regenerate;
window.clearAndClose = clearAndClose;

init();
