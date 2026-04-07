// ChatGPT History Export - Background Service Worker

// Default settings
const DEFAULT_SETTINGS = {
  downloadRange: 'all', // 'current' or 'all'
  downloadCount: 50,
  skipCount: 0,
  requestInterval: 5000,
  includeProjects: true
};

// State management
let downloadState = {
  isDownloading: false,
  isPaused: false,
  currentIndex: 0,
  totalCount: 0,
  sessions: [],
  settings: { ...DEFAULT_SETTINGS },
  currentTabId: null
};

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('ChatGPT History Export extension installed');
  // Initialize storage with default settings
  chrome.storage.local.get(['settings'], (result) => {
    if (!result.settings) {
      chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
    }
  });
  // Initialize download state
  chrome.storage.local.set({ downloadState: {
    isDownloading: false,
    isPaused: false,
    currentIndex: 0,
    totalCount: 0
  }});
});

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message.action);
  
  switch (message.action) {
    case 'getSettings':
      handleGetSettings(sendResponse);
      return true; // Keep channel open for async
      
    case 'saveSettings':
      handleSaveSettings(message.settings, sendResponse);
      return true;
      
    case 'getDownloadState':
      handleGetDownloadState(sendResponse);
      return true;
      
    case 'startDownload':
      handleStartDownload(message.settings, sender.tab?.id, sendResponse);
      return true;
      
    case 'pauseDownload':
      handlePauseDownload(sendResponse);
      return true;
      
    case 'resumeDownload':
      handleResumeDownload(sendResponse);
      return true;
      
    case 'stopDownload':
      handleStopDownload(sendResponse);
      return true;
      
    case 'exportSession':
      handleExportSession(message.sessionData, sendResponse);
      return true;
      
    case 'updateProgress':
      handleUpdateProgress(message.progress, sendResponse);
      return true;
      
    case 'downloadComplete':
      handleDownloadComplete(message.result, sendResponse);
      return true;
      
    case 'downloadError':
      handleDownloadError(message.error, sendResponse);
      return true;
  }
});

// Get settings from storage
async function handleGetSettings(sendResponse) {
  try {
    const result = await chrome.storage.local.get(['settings']);
    sendResponse({ 
      success: true, 
      settings: result.settings || DEFAULT_SETTINGS 
    });
  } catch (error) {
    console.error('Error getting settings:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Save settings to storage
async function handleSaveSettings(settings, sendResponse) {
  try {
    await chrome.storage.local.set({ settings });
    downloadState.settings = { ...settings };
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error saving settings:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Get current download state
async function handleGetDownloadState(sendResponse) {
  try {
    const result = await chrome.storage.local.get(['downloadState']);
    sendResponse({ 
      success: true, 
      state: result.downloadState || {
        isDownloading: false,
        isPaused: false,
        currentIndex: 0,
        totalCount: 0
      }
    });
  } catch (error) {
    console.error('Error getting download state:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Start download process
async function handleStartDownload(settings, tabId, sendResponse) {
  try {
    if (downloadState.isDownloading) {
      sendResponse({ success: false, error: 'Download already in progress' });
      return;
    }

    // Update settings
    downloadState.settings = { ...settings };
    await chrome.storage.local.set({ settings });

    // Get the active tab if not provided
    if (!tabId) {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tabs || tabs.length === 0) {
        sendResponse({ success: false, error: 'No active tab found' });
        return;
      }
      tabId = tabs[0].id;
    }

    downloadState.currentTabId = tabId;
    downloadState.isDownloading = true;
    downloadState.isPaused = false;
    downloadState.currentIndex = parseInt(settings.skipCount) || 0;
    downloadState.totalCount = 0;
    downloadState.sessions = [];

    // Save state to storage
    await updateStorageState();

    // Send message to content script to start scanning
    try {
      chrome.tabs.sendMessage(tabId, {
        action: 'startScanning',
        settings: downloadState.settings
      }, (response) => {
        if (chrome.runtime.lastError) {
          console.error('Error sending message to content script:', chrome.runtime.lastError);
          downloadState.isDownloading = false;
          updateStorageState();
          sendResponse({ success: false, error: 'Cannot communicate with page. Please make sure you are on ChatGPT page and refresh if needed.' });
        } else if (response && response.success) {
          downloadState.totalCount = response.totalCount || 0;
          downloadState.sessions = response.sessions || [];
          updateStorageState();
          sendResponse({ success: true, totalCount: downloadState.totalCount });
        } else {
          downloadState.isDownloading = false;
          updateStorageState();
          sendResponse({ success: false, error: response?.error || 'Failed to start scanning' });
        }
      });
    } catch (error) {
      console.error('Exception sending message:', error);
      downloadState.isDownloading = false;
      updateStorageState();
      sendResponse({ success: false, error: 'Extension communication error. Please refresh the page.' });
    }
  } catch (error) {
    console.error('Error starting download:', error);
    downloadState.isDownloading = false;
    await updateStorageState();
    sendResponse({ success: false, error: error.message });
  }
}

// Pause download
async function handlePauseDownload(sendResponse) {
  try {
    downloadState.isPaused = true;
    await updateStorageState();
    
    // Notify content script
    if (downloadState.currentTabId) {
      chrome.tabs.sendMessage(downloadState.currentTabId, {
        action: 'pauseDownload'
      });
    }
    
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error pausing download:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Resume download
async function handleResumeDownload(sendResponse) {
  try {
    downloadState.isPaused = false;
    await updateStorageState();
    
    // Notify content script to continue
    if (downloadState.currentTabId) {
      chrome.tabs.sendMessage(downloadState.currentTabId, {
        action: 'resumeDownload',
        currentIndex: downloadState.currentIndex,
        settings: downloadState.settings
      });
    }
    
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error resuming download:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Stop download
async function handleStopDownload(sendResponse) {
  try {
    downloadState.isDownloading = false;
    downloadState.isPaused = false;
    await updateStorageState();
    
    // Notify content script
    if (downloadState.currentTabId) {
      chrome.tabs.sendMessage(downloadState.currentTabId, {
        action: 'stopDownload'
      });
    }
    
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error stopping download:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Handle session export (save HTML file)
async function handleExportSession(sessionData, sendResponse) {
  try {
    const { filename, htmlContent } = sessionData;
    
    // Convert HTML content to base64 data URL
    // This is necessary because Service Worker cannot use Blob URLs with downloads API
    const encodedContent = btoa(unescape(encodeURIComponent(htmlContent)));
    const dataUrl = `data:text/html;charset=utf-8;base64,${encodedContent}`;
    
    // Use Chrome downloads API to save the file
    const downloadId = await chrome.downloads.download({
      url: dataUrl,
      filename: filename,
      saveAs: false
    });
    
    sendResponse({ success: true, downloadId });
  } catch (error) {
    console.error('Error exporting session:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Update progress
async function handleUpdateProgress(progress, sendResponse) {
  try {
    downloadState.currentIndex = progress.currentIndex;
    downloadState.totalCount = progress.totalCount;
    await updateStorageState();
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error updating progress:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Handle download completion
async function handleDownloadComplete(result, sendResponse) {
  try {
    downloadState.isDownloading = false;
    downloadState.isPaused = false;
    await updateStorageState();
    
    // Show notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: chrome.i18n.getMessage('extensionName'),
      message: chrome.i18n.getMessage('exportComplete', [result.exportedCount.toString()])
    });
    
    sendResponse({ success: true });
  } catch (error) {
    console.error('Error handling download complete:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Handle download error
async function handleDownloadError(error, sendResponse) {
  try {
    downloadState.isDownloading = false;
    downloadState.isPaused = false;
    await updateStorageState();
    
    // Show notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: chrome.i18n.getMessage('extensionName'),
      message: chrome.i18n.getMessage('exportError', [error])
    });
    
    sendResponse({ success: true });
  } catch (err) {
    console.error('Error handling download error:', err);
    sendResponse({ success: false, error: err.message });
  }
}

// Helper function to update storage state
async function updateStorageState() {
  const stateToStore = {
    isDownloading: downloadState.isDownloading,
    isPaused: downloadState.isPaused,
    currentIndex: downloadState.currentIndex,
    totalCount: downloadState.totalCount
  };
  await chrome.storage.local.set({ downloadState: stateToStore });
}

// Listen for tab updates to restore state
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  // Check if we're on a ChatGPT page
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url && (tab.url.includes('chat.openai.com') || tab.url.includes('chatgpt.com'))) {
      // Restore state if needed
      const result = await chrome.storage.local.get(['downloadState']);
      if (result.downloadState && result.downloadState.isDownloading) {
        downloadState = { ...downloadState, ...result.downloadState };
      }
    }
  } catch (error) {
    // Tab might not be accessible, ignore
  }
});

// Handle download changes (for cleanup)
chrome.downloads.onChanged.addListener((delta) => {
  if (delta.state && delta.state.current === 'complete') {
    // Download completed
    console.log('Download completed:', delta.id);
  }
});
