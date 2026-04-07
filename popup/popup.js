// ChatGPT History Export - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  // DOM Elements
  const elements = {
    rangeCurrent: document.getElementById('rangeCurrent'),
    rangeAll: document.getElementById('rangeAll'),
    downloadCount: document.getElementById('downloadCount'),
    skipCount: document.getElementById('skipCount'),
    requestInterval: document.getElementById('requestInterval'),
    // TODO: Projects feature is temporarily disabled
    // includeProjects: document.getElementById('includeProjects'),
    saveSettingsBtn: document.getElementById('saveSettingsBtn'),
    startBtn: document.getElementById('startBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    resumeBtn: document.getElementById('resumeBtn'),
    stopBtn: document.getElementById('stopBtn'),
    statusText: document.getElementById('statusText'),
    progressFill: document.getElementById('progressFill'),
    progressText: document.getElementById('progressText'),
    sessionName: document.getElementById('sessionName'),
    notification: document.getElementById('notification')
  };

  // State
  let isDownloading = false;
  let isPaused = false;
  let currentSettings = {};

  // Initialize
  await init();

  // Event Listeners
  elements.saveSettingsBtn.addEventListener('click', saveSettings);
  elements.startBtn.addEventListener('click', startDownload);
  elements.pauseBtn.addEventListener('click', pauseDownload);
  elements.resumeBtn.addEventListener('click', resumeDownload);
  elements.stopBtn.addEventListener('click', stopDownload);

  // Radio button change handlers
  elements.rangeCurrent.addEventListener('change', () => {
    if (elements.rangeCurrent.checked) {
      elements.downloadCount.disabled = true;
      elements.skipCount.disabled = true;
      // TODO: Projects feature is temporarily disabled
      // elements.includeProjects.disabled = true;
    }
  });

  elements.rangeAll.addEventListener('change', () => {
    if (elements.rangeAll.checked) {
      elements.downloadCount.disabled = false;
      elements.skipCount.disabled = false;
      // TODO: Projects feature is temporarily disabled
      // elements.includeProjects.disabled = false;
    }
  });

  // Initialize popup
  async function init() {
    try {
      // Set initial disabled state based on default selection (current is checked by default)
      if (elements.rangeCurrent.checked) {
        elements.downloadCount.disabled = true;
        elements.skipCount.disabled = true;
        // TODO: Projects feature is temporarily disabled
        // elements.includeProjects.disabled = true;
      }
      
      // Load settings
      await loadSettings();
      
      // Load download state
      await loadDownloadState();
      
      // Get current session info
      await getCurrentSessionInfo();
      
      // Apply translations
      applyTranslations();
    } catch (error) {
      console.error('Initialization error:', error);
      showNotification('Error initializing: ' + error.message, 'error');
    }
  }

  // Load settings from storage
  async function loadSettings() {
    try {
      const response = await sendMessage({ action: 'getSettings' });
      if (response && response.success) {
        currentSettings = response.settings;
        applySettingsToUI(currentSettings);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  }

  // Apply settings to UI
  function applySettingsToUI(settings) {
    // Default to 'current' if no setting exists
    const downloadRange = settings.downloadRange || 'current';
    elements.rangeCurrent.checked = downloadRange === 'current';
    elements.rangeAll.checked = downloadRange === 'all';
    elements.downloadCount.value = settings.downloadCount || 50;
    elements.skipCount.value = settings.skipCount || 0;
    elements.requestInterval.value = settings.requestInterval || 5000;
    // TODO: Projects feature is temporarily disabled
    // elements.includeProjects.checked = settings.includeProjects !== false;

    // Update disabled states
    if (downloadRange === 'current') {
      elements.downloadCount.disabled = true;
      elements.skipCount.disabled = true;
      // TODO: Projects feature is temporarily disabled
      // elements.includeProjects.disabled = true;
    } else {
      elements.downloadCount.disabled = false;
      elements.skipCount.disabled = false;
      // TODO: Projects feature is temporarily disabled
      // elements.includeProjects.disabled = false;
    }
  }

  // Get settings from UI
  function getSettingsFromUI() {
    return {
      downloadRange: elements.rangeCurrent.checked ? 'current' : 'all',
      downloadCount: parseInt(elements.downloadCount.value) || 50,
      skipCount: parseInt(elements.skipCount.value) || 0,
      requestInterval: parseInt(elements.requestInterval.value) || 5000,
      // TODO: Projects feature is temporarily disabled - always return false
      includeProjects: false
    };
  }

  // Save settings
  async function saveSettings() {
    try {
      const settings = getSettingsFromUI();
      const response = await sendMessage({ 
        action: 'saveSettings', 
        settings: settings 
      });
      
      if (response && response.success) {
        currentSettings = settings;
        showNotification(getMessage('settingsSaved'), 'success');
      } else {
        showNotification('Failed to save settings', 'error');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      showNotification('Error: ' + error.message, 'error');
    }
  }

  // Load download state
  async function loadDownloadState() {
    try {
      const response = await sendMessage({ action: 'getDownloadState' });
      if (response && response.success && response.state) {
        const state = response.state;
        isDownloading = state.isDownloading;
        isPaused = state.isPaused;
        
        updateUIState();
        updateProgress(state.currentIndex || 0, state.totalCount || 0);
      }
    } catch (error) {
      console.error('Error loading download state:', error);
    }
  }

  // Get current session info
  async function getCurrentSessionInfo() {
    try {
      // Query the active tab
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tabs || tabs.length === 0) return;

      const activeTab = tabs[0];
      
      // Check if we're on ChatGPT
      if (!activeTab.url || (!activeTab.url.includes('chat.openai.com') && !activeTab.url.includes('chatgpt.com'))) {
        elements.sessionName.textContent = getMessage('noSessionFound');
        return;
      }

      // Try to get current session from content script
      try {
        const response = await chrome.tabs.sendMessage(activeTab.id, { action: 'getCurrentSession' });
        if (response && response.success && response.session) {
          elements.sessionName.textContent = response.session.title || 'Untitled';
        } else {
          // Fallback: extract from title
          elements.sessionName.textContent = activeTab.title?.replace(' - ChatGPT', '') || 'Untitled';
        }
      } catch (e) {
        // Content script might not be loaded
        elements.sessionName.textContent = activeTab.title?.replace(' - ChatGPT', '') || 'Untitled';
      }
    } catch (error) {
      console.error('Error getting current session:', error);
      elements.sessionName.textContent = '-';
    }
  }

  // Start download
  async function startDownload() {
    try {
      const settings = getSettingsFromUI();
      
      // Check if we're on ChatGPT
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tabs || tabs.length === 0) {
        showNotification('No active tab found', 'error');
        return;
      }

      const activeTab = tabs[0];
      if (!activeTab.url || (!activeTab.url.includes('chat.openai.com') && !activeTab.url.includes('chatgpt.com'))) {
        showNotification(getMessage('noSessionFound'), 'error');
        return;
      }

      // Update UI
      isDownloading = true;
      isPaused = false;
      updateUIState();
      updateStatus('statusDownloading');

      // Send message to background script
      const response = await sendMessage({ 
        action: 'startDownload', 
        settings: settings 
      });

      if (response && response.success) {
        updateProgress(0, response.totalCount || 0);
      } else {
        isDownloading = false;
        updateUIState();
        updateStatus('statusError');
        showNotification(response?.error || 'Failed to start download', 'error');
      }
    } catch (error) {
      console.error('Error starting download:', error);
      isDownloading = false;
      updateUIState();
      updateStatus('statusError');
      showNotification('Error: ' + error.message, 'error');
    }
  }

  // Pause download
  async function pauseDownload() {
    try {
      const response = await sendMessage({ action: 'pauseDownload' });
      if (response && response.success) {
        isPaused = true;
        updateUIState();
        updateStatus('statusPaused');
      }
    } catch (error) {
      console.error('Error pausing download:', error);
      showNotification('Error: ' + error.message, 'error');
    }
  }

  // Resume download
  async function resumeDownload() {
    try {
      const response = await sendMessage({ action: 'resumeDownload' });
      if (response && response.success) {
        isPaused = false;
        updateUIState();
        updateStatus('statusDownloading');
      }
    } catch (error) {
      console.error('Error resuming download:', error);
      showNotification('Error: ' + error.message, 'error');
    }
  }

  // Stop download
  async function stopDownload() {
    try {
      const response = await sendMessage({ action: 'stopDownload' });
      if (response && response.success) {
        isDownloading = false;
        isPaused = false;
        updateUIState();
        updateStatus('statusIdle');
        updateProgress(0, 0);
      }
    } catch (error) {
      console.error('Error stopping download:', error);
      showNotification('Error: ' + error.message, 'error');
    }
  }

  // Update UI state based on download status
  function updateUIState() {
    if (isDownloading) {
      elements.startBtn.classList.add('hidden');
      elements.stopBtn.classList.remove('hidden');
      
      if (isPaused) {
        elements.pauseBtn.classList.add('hidden');
        elements.resumeBtn.classList.remove('hidden');
      } else {
        elements.pauseBtn.classList.remove('hidden');
        elements.resumeBtn.classList.add('hidden');
      }
      
      // Disable settings during download
      elements.rangeCurrent.disabled = true;
      elements.rangeAll.disabled = true;
      elements.downloadCount.disabled = true;
      elements.skipCount.disabled = true;
      elements.requestInterval.disabled = true;
      // TODO: Projects feature is temporarily disabled
      // elements.includeProjects.disabled = true;
      elements.saveSettingsBtn.disabled = true;
    } else {
      elements.startBtn.classList.remove('hidden');
      elements.pauseBtn.classList.add('hidden');
      elements.resumeBtn.classList.add('hidden');
      elements.stopBtn.classList.add('hidden');
      
      // Enable settings
      elements.rangeCurrent.disabled = false;
      elements.rangeAll.disabled = false;
      elements.requestInterval.disabled = false;
      
      if (elements.rangeAll.checked) {
        elements.downloadCount.disabled = false;
        elements.skipCount.disabled = false;
        // TODO: Projects feature is temporarily disabled
        // elements.includeProjects.disabled = false;
      }
      elements.saveSettingsBtn.disabled = false;
    }
  }

  // Update status text
  function updateStatus(statusKey) {
    elements.statusText.textContent = getMessage(statusKey);
    elements.statusText.className = '';
    
    if (statusKey === 'statusError') {
      elements.statusText.classList.add('status-error');
    } else if (statusKey === 'statusPaused') {
      elements.statusText.classList.add('status-paused');
    }
  }

  // Update progress
  function updateProgress(current, total) {
    const percentage = total > 0 ? (current / total) * 100 : 0;
    elements.progressFill.style.width = percentage + '%';
    elements.progressText.textContent = getMessage('progressText', [current.toString(), total.toString()]);
  }

  // Show notification
  function showNotification(message, type) {
    elements.notification.textContent = message;
    elements.notification.className = 'notification ' + type;
    
    setTimeout(() => {
      elements.notification.classList.add('hidden');
    }, 3000);
  }

  // Send message to background script
  function sendMessage(message) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(response);
        }
      });
    });
  }

  // Get localized message
  function getMessage(key, substitutions = []) {
    return chrome.i18n.getMessage(key, substitutions) || key;
  }

  // Apply translations to UI
  function applyTranslations() {
    const elementsToTranslate = document.querySelectorAll('[data-i18n]');
    elementsToTranslate.forEach(el => {
      const key = el.getAttribute('data-i18n');
      const message = getMessage(key);
      if (message && message !== key) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          el.placeholder = message;
        } else {
          el.textContent = message;
        }
      }
    });
  }

  // Listen for state updates from background script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'stateUpdate') {
      const state = message.state;
      isDownloading = state.isDownloading;
      isPaused = state.isPaused;
      updateUIState();
      updateProgress(state.currentIndex || 0, state.totalCount || 0);
      
      if (!isDownloading) {
        updateStatus('statusCompleted');
      } else if (isPaused) {
        updateStatus('statusPaused');
      } else {
        updateStatus('statusDownloading');
      }
    }
    sendResponse({ received: true });
  });

  // Poll for state updates while popup is open
  setInterval(async () => {
    if (isDownloading) {
      await loadDownloadState();
    }
  }, 1000);
});
