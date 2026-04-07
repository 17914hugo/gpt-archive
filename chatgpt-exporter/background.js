// background.js — Service Worker (MV3)
chrome.runtime.onInstalled.addListener(() => {});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {

  if (msg.action === 'downloadBlob') {
    // content script が生成した Blob URL + filename を受け取ってダウンロード
    // Blob URL は macOS でもファイル名が正しく設定される
    chrome.storage.local.get(['savePath'], (data) => {
      const folder = (data.savePath || '').trim().replace(/[\/]+$/, '');
      const rawName = msg.filename || 'export.html';
      const filename = folder ? `${folder}/${rawName}` : rawName;

      chrome.downloads.download(
        { url: msg.blobUrl, filename, saveAs: false, conflictAction: 'uniquify' },
        (downloadId) => {
          if (chrome.runtime.lastError) {
            chrome.downloads.download(
              { url: msg.blobUrl, filename: rawName, saveAs: false, conflictAction: 'uniquify' },
              (id2) => sendResponse({ ok: !chrome.runtime.lastError, downloadId: id2 })
            );
          } else {
            sendResponse({ ok: true, downloadId });
          }
        }
      );
    });
    return true;
  }

  if (msg.action === 'downloadHTML') {
    // 後方互換用（旧フロー）
    chrome.storage.local.get(['savePath'], (data) => {
      const folder = (data.savePath || '').trim().replace(/[\/]+$/, '');
      const rawName = (msg.filename || 'export.html');
      const filename = folder ? `${folder}/${rawName}` : rawName;
      const base64  = btoa(unescape(encodeURIComponent(msg.html)));
      const dataUrl = 'data:text/html;charset=utf-8;base64,' + base64;
      chrome.downloads.download(
        { url: dataUrl, filename, saveAs: false, conflictAction: 'uniquify' },
        (downloadId) => {
          if (chrome.runtime.lastError) {
            chrome.downloads.download(
              { url: dataUrl, filename: rawName, saveAs: false, conflictAction: 'uniquify' },
              (id2) => sendResponse({ ok: !chrome.runtime.lastError, downloadId: id2 })
            );
          } else {
            sendResponse({ ok: true, downloadId });
          }
        }
      );
    });
    return true;
  }

  if (msg.action === 'setSavePath') {
    chrome.storage.local.set({ savePath: msg.path }, () => sendResponse({ ok: true }));
    return true;
  }

  if (msg.action === 'getSavePath') {
    chrome.storage.local.get(['savePath'], (data) => sendResponse({ path: data.savePath || '' }));
    return true;
  }
});
