async function loadSettings() {
  const settings = await chrome.storage.local.get([
    'userName', 'userEmail', 'userCompany', 'defaultTone', 'authToken'
  ]);

  if (settings.userName) document.getElementById('userName').value = settings.userName;
  if (settings.userEmail) document.getElementById('userEmail').value = settings.userEmail;
  if (settings.userCompany) document.getElementById('userCompany').value = settings.userCompany;
  if (settings.defaultTone) document.getElementById('defaultTone').value = settings.defaultTone;

  if (settings.authToken) {
    document.getElementById('authLink').textContent = 'Dashboard →';
    document.getElementById('authLink').href = 'https://getquickdraft.com/dashboard';
  }
}

async function saveSettings() {
  const settings = {
    userName: document.getElementById('userName').value.trim(),
    userEmail: document.getElementById('userEmail').value.trim(),
    userCompany: document.getElementById('userCompany').value.trim(),
    defaultTone: document.getElementById('defaultTone').value
  };

  await chrome.storage.local.set(settings);

  const savedMsg = document.getElementById('savedMsg');
  savedMsg.style.display = 'inline';
  setTimeout(() => { savedMsg.style.display = 'none'; }, 2000);
}

window.saveSettings = saveSettings;
loadSettings();
