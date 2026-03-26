chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== 'GET_CONTEXT') return;

  const context = extractPageContext(message.selectedText);
  sendResponse(context);
  return true;
});

function extractPageContext(selectedText) {
  const title = document.title || '';
  const url = window.location.href;

  // Meta description
  const metaDesc = document.querySelector('meta[name="description"]');
  const metaDescription = metaDesc ? metaDesc.getAttribute('content') || '' : '';

  // Detect page type
  let pageType = 'generic';
  if (url.includes('linkedin.com/in/')) pageType = 'linkedin_profile';
  else if (url.includes('linkedin.com')) pageType = 'linkedin';
  else if (document.querySelector('article')) pageType = 'article';
  else if (url.includes('mail.google.com') || url.includes('outlook.com')) pageType = 'email';

  // Find nearby text around the selection
  let nearbyText = '';
  try {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const container = range.commonAncestorContainer;
      const parentEl = container.nodeType === Node.TEXT_NODE ? container.parentElement : container;
      if (parentEl) {
        // Get parent and sibling paragraphs
        const parent = parentEl.closest('p, article, section, div[class], main') || parentEl;
        nearbyText = parent.textContent?.slice(0, 500) || '';
      }
    }
  } catch (e) {}

  // For LinkedIn profiles, try to get name and headline
  if (pageType === 'linkedin_profile') {
    const nameEl = document.querySelector('h1.text-heading-xlarge, h1[class*="name"]');
    const headlineEl = document.querySelector('.text-body-medium.break-words, [class*="headline"]');
    if (nameEl) nearbyText = `Name: ${nameEl.textContent?.trim()}\n` + nearbyText;
    if (headlineEl) nearbyText = nearbyText + `\nHeadline: ${headlineEl.textContent?.trim()}`;
  }

  return { title, url, metaDescription, nearbyText: nearbyText.slice(0, 600), pageType };
}
