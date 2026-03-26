chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'quickdraft',
    title: '✍️ Draft Email with QuickDraft',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'quickdraft') return;

  const selectedText = info.selectionText;
  if (!selectedText) return;

  // Set loading state
  await chrome.storage.local.set({ currentDraft: { loading: true } });

  try {
    // Get page context from content script
    let pageContext = { title: tab.title, url: tab.url, metaDescription: '', nearbyText: '', pageType: 'generic' };
    try {
      pageContext = await chrome.tabs.sendMessage(tab.id, { type: 'GET_CONTEXT', selectedText });
    } catch (e) {
      // Content script might not be loaded, use basic context
    }

    // Get auth token and tone preference
    const { authToken, defaultTone } = await chrome.storage.local.get(['authToken', 'defaultTone']);
    const tone = defaultTone || 'professional';

    const headers = { 'Content-Type': 'application/json' };
    if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

    // Call backend
    const response = await fetch('https://api.getquickdraft.com/api/draft', {
      method: 'POST',
      headers,
      body: JSON.stringify({ selectedText, pageContext, tone })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      if (response.status === 402) {
        await chrome.storage.local.set({ currentDraft: { error: 'free_limit', loading: false } });
      } else if (response.status === 401) {
        await chrome.storage.local.set({ currentDraft: { error: 'auth_required', loading: false } });
      } else {
        await chrome.storage.local.set({ currentDraft: { error: err.error || 'Failed to generate draft', loading: false } });
      }
      return;
    }

    const data = await response.json();
    await chrome.storage.local.set({
      currentDraft: {
        subject: data.subject,
        body: data.draft || data.body,
        usage: data.usage,
        loading: false
      }
    });
  } catch (error) {
    await chrome.storage.local.set({ currentDraft: { error: error.message || 'Network error', loading: false } });
  }
});
