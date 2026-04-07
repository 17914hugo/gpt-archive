// ChatGPT History Export - Content Script

(function() {
  'use strict';

  // State
  let isScanning = false;
  let isPaused = false;
  let shouldStop = false;
  let currentSettings = {};
  let sessionsList = [];
  let currentIndex = 0;

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Content script received:', message.action);
    
    switch (message.action) {
      case 'startScanning':
        handleStartScanning(message.settings, sendResponse);
        return true;
        
      case 'pauseDownload':
        handlePauseDownload(sendResponse);
        return true;
        
      case 'resumeDownload':
        handleResumeDownload(message.currentIndex, message.settings, sendResponse);
        return true;
        
      case 'stopDownload':
        handleStopDownload(sendResponse);
        return true;
        
      case 'getCurrentSession':
        handleGetCurrentSession(sendResponse);
        return true;
    }
  });

  // Start scanning sessions
  async function handleStartScanning(settings, sendResponse) {
    try {
      currentSettings = settings;
      isScanning = true;
      isPaused = false;
      shouldStop = false;
      currentIndex = parseInt(settings.skipCount) || 0;

      // Get current session info first
      const currentSession = getCurrentSessionInfo();
      
      if (settings.downloadRange === 'current') {
        // Export only current session
        sessionsList = currentSession ? [currentSession] : [];
      } else {
        // Scan all sessions from sidebar
        sessionsList = await scanAllSessions();
      }

      // Apply download count limit
      const maxCount = parseInt(settings.downloadCount) || 50;
      if (maxCount < 99999 && sessionsList.length > maxCount) {
        sessionsList = sessionsList.slice(0, maxCount);
      }

      // Apply skip count
      if (currentIndex > 0 && currentIndex < sessionsList.length) {
        sessionsList = sessionsList.slice(currentIndex);
      }

      console.log(`Found ${sessionsList.length} sessions to export`);
      
      sendResponse({
        success: true,
        totalCount: sessionsList.length,
        sessions: sessionsList
      });

      // Start downloading sessions
      if (sessionsList.length > 0) {
        processSessions();
      }
    } catch (error) {
      console.error('Error starting scan:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  // Pause download
  function handlePauseDownload(sendResponse) {
    isPaused = true;
    sendResponse({ success: true });
  }

  // Resume download
  function handleResumeDownload(index, settings, sendResponse) {
    isPaused = false;
    currentIndex = index || currentIndex;
    currentSettings = settings || currentSettings;
    sendResponse({ success: true });
    
    // Continue processing
    if (sessionsList.length > currentIndex) {
      processSessions();
    }
  }

  // Stop download
  function handleStopDownload(sendResponse) {
    shouldStop = true;
    isScanning = false;
    isPaused = false;
    sendResponse({ success: true });
  }

  // Get current session info
  function handleGetCurrentSession(sendResponse) {
    const session = getCurrentSessionInfo();
    sendResponse({ success: true, session });
  }

  // Get current session information
  function getCurrentSessionInfo() {
    try {
      // Try to get the current conversation title
      const titleElement = document.querySelector('title');
      const title = titleElement ? titleElement.textContent.replace(' - ChatGPT', '').trim() : 'Untitled';
      
      // Get current URL
      const url = window.location.href;
      const match = url.match(/\/c\/([a-zA-Z0-9-]+)/);
      const id = match ? match[1] : 'current';
      
      return {
        id: id,
        title: title || 'Untitled Conversation',
        url: url,
        isCurrent: true
      };
    } catch (error) {
      console.error('Error getting current session:', error);
      return null;
    }
  }

  // Scan all sessions from sidebar
  async function scanAllSessions() {
    const sessions = [];
    const processedIds = new Set();
    
    try {
      // Find the sidebar/nav element
      const sidebar = document.querySelector('nav') || 
                      document.querySelector('[class*="sidebar"]') ||
                      document.querySelector('[data-testid*="sidebar"]');
      
      if (!sidebar) {
        console.warn('Sidebar not found, using current session only');
        const current = getCurrentSessionInfo();
        return current ? [current] : [];
      }

      // Scroll to load all sessions
      await scrollSidebarToLoadAll(sidebar);

      // Find all conversation links
      const conversationSelectors = [
        'a[href*="/c/"]',
        'a[href*="/chat/"]',
        '[data-testid*="conversation"]',
        '[class*="conversation"]'
      ];

      let conversationElements = [];
      for (const selector of conversationSelectors) {
        conversationElements = document.querySelectorAll(selector);
        if (conversationElements.length > 0) break;
      }

      console.log(`Found ${conversationElements.length} conversation elements`);

      conversationElements.forEach((element, index) => {
        try {
          const href = element.getAttribute('href') || element.closest('a')?.getAttribute('href');
          if (!href) return;

          const match = href.match(/\/c\/([a-zA-Z0-9-]+)/) || href.match(/\/chat\/([a-zA-Z0-9-]+)/);
          if (!match) return;

          const id = match[1];
          if (processedIds.has(id)) return;
          processedIds.add(id);

          // Get title from element text
          let title = element.textContent?.trim() || `Conversation ${index + 1}`;
          // Clean up title
          title = title.replace(/\n/g, ' ').substring(0, 100);

          sessions.push({
            id: id,
            title: title,
            url: href.startsWith('http') ? href : `https://chatgpt.com${href}`,
            element: element
          });
        } catch (e) {
          console.warn('Error processing conversation element:', e);
        }
      });

      // TODO: Projects feature is temporarily disabled due to compatibility issues
      // Also check for Project folders if enabled
      // if (currentSettings.includeProjects) {
      //   const projectSessions = await scanProjectSessions();
      //   projectSessions.forEach(session => {
      //     if (!processedIds.has(session.id)) {
      //       sessions.push(session);
      //       processedIds.add(session.id);
      //     }
      //   });
      // }

    } catch (error) {
      console.error('Error scanning sessions:', error);
    }

    return sessions;
  }

  // Scroll sidebar to load all sessions
  async function scrollSidebarToLoadAll(sidebar) {
    return new Promise((resolve) => {
      let lastHeight = 0;
      let unchangedCount = 0;
      const maxAttempts = 20;
      
      const scrollInterval = setInterval(() => {
        const currentHeight = sidebar.scrollHeight;
        sidebar.scrollTop = currentHeight;
        
        if (currentHeight === lastHeight) {
          unchangedCount++;
          if (unchangedCount >= 3 || unchangedCount >= maxAttempts) {
            clearInterval(scrollInterval);
            resolve();
          }
        } else {
          unchangedCount = 0;
          lastHeight = currentHeight;
        }
      }, 500);
      
      // Timeout after 10 seconds
      setTimeout(() => {
        clearInterval(scrollInterval);
        resolve();
      }, 10000);
    });
  }

  // TODO: Projects feature is temporarily disabled - this function is not being called
  // Scan project sessions
  async function scanProjectSessions() {
    const sessions = [];
    
    try {
      // Find project folder elements
      const projectSelectors = [
        '[data-testid*="project"]',
        '[class*="project"]',
        'div[role="button"]'
      ];

      let projectElements = [];
      for (const selector of projectSelectors) {
        projectElements = document.querySelectorAll(selector);
        if (projectElements.length > 0) break;
      }

      // Click each project to expand and get its conversations
      for (const project of projectElements) {
        try {
          // Check if it's a project folder
          const text = project.textContent || '';
          if (!text.toLowerCase().includes('project')) continue;

          // Click to expand
          project.click();
          await delay(500);

          // Get conversations in this project
          const convElements = project.parentElement?.querySelectorAll('a[href*="/c/"]') || [];
          convElements.forEach(element => {
            const href = element.getAttribute('href');
            const match = href.match(/\/c\/([a-zA-Z0-9-]+)/);
            if (match) {
              sessions.push({
                id: match[1],
                title: `[Project] ${element.textContent?.trim() || 'Untitled'}`,
                url: href.startsWith('http') ? href : `https://chatgpt.com${href}`,
                element: element
              });
            }
          });
        } catch (e) {
          console.warn('Error processing project:', e);
        }
      }
    } catch (error) {
      console.error('Error scanning projects:', error);
    }

    return sessions;
  }

  // Process sessions one by one
  async function processSessions() {
    const interval = parseInt(currentSettings.requestInterval) || 5000;
    let exportedCount = 0;

    for (let i = 0; i < sessionsList.length; i++) {
      if (shouldStop) {
        console.log('Download stopped by user');
        break;
      }

      // Wait if paused
      while (isPaused && !shouldStop) {
        await delay(500);
      }

      if (shouldStop) break;

      const session = sessionsList[i];
      currentIndex = i;

      try {
        // Update progress
        await updateProgress(i + 1, sessionsList.length);

        // Navigate to session and extract content
        const htmlContent = await extractSessionContent(session);
        
        if (htmlContent) {
          // Export the session
          await exportSession(session, htmlContent, i + 1);
          exportedCount++;
        }

        // Wait before next session
        if (i < sessionsList.length - 1) {
          await delay(interval);
        }
      } catch (error) {
        console.error(`Error processing session ${session.title}:`, error);
        // Continue with next session
      }
    }

    // Download complete
    isScanning = false;
    chrome.runtime.sendMessage({
      action: 'downloadComplete',
      result: { exportedCount }
    });
  }

  // Extract session content
  async function extractSessionContent(session) {
    try {
      // Navigate to the session
      if (!session.isCurrent) {
        // Click on the session link or navigate
        if (session.element) {
          session.element.click();
        } else {
          window.location.href = session.url;
        }
        
        // Wait for page to load
        await delay(3000);
        
        // Wait for content to be ready
        await waitForContent();
      }

      // Scroll to load all messages
      await scrollToLoadAllMessages();

      // Extract messages (now async)
      const messages = await extractMessages();
      
      // Generate HTML
      const htmlContent = generateHTML(session, messages);
      
      return htmlContent;
    } catch (error) {
      console.error('Error extracting session content:', error);
      return null;
    }
  }

  // Wait for content to be ready
  async function waitForContent() {
    return new Promise((resolve) => {
      let attempts = 0;
      const maxAttempts = 30;
      
      const checkInterval = setInterval(() => {
        const messages = document.querySelectorAll('[data-message-author-role]');
        if (messages.length > 0 || attempts >= maxAttempts) {
          clearInterval(checkInterval);
          resolve();
        }
        attempts++;
      }, 500);
    });
  }

  // Scroll to load all messages
  async function scrollToLoadAllMessages() {
    return new Promise((resolve) => {
      const mainContent = document.querySelector('main') || 
                          document.querySelector('[class*="main"]') ||
                          document.documentElement;
      
      let lastHeight = 0;
      let unchangedCount = 0;
      const maxAttempts = 50;
      
      const scrollInterval = setInterval(() => {
        const currentHeight = mainContent.scrollHeight;
        mainContent.scrollTop = 0; // Scroll to top to load from beginning
        
        if (currentHeight === lastHeight) {
          unchangedCount++;
          if (unchangedCount >= 3) {
            clearInterval(scrollInterval);
            resolve();
          }
        } else {
          unchangedCount = 0;
          lastHeight = currentHeight;
        }
      }, 300);
      
      // Timeout after 15 seconds
      setTimeout(() => {
        clearInterval(scrollInterval);
        resolve();
      }, 15000);
    });
  }

  // Wait for all images to be fully loaded
  async function waitImagesLoaded(maxMs = 30000) {
    const deadline = Date.now() + maxMs;
    while (Date.now() < deadline) {
      const imgs = [...document.querySelectorAll('main img, [data-message-author-role] img')];
      const loading = imgs.filter(img => {
        if (!img.src || img.src.startsWith('data:')) return false;
        return !img.complete || img.naturalWidth === 0;
      });
      if (loading.length === 0) break;
      await delay(500);
    }
    await delay(800);
  }

  // Extract messages from the page
  async function extractMessages() {
    const messages = [];
    
    try {
      // Wait for images to load first
      await waitImagesLoaded(30000);
      
      // Find all conversation turns
      const turns = [...document.querySelectorAll('[data-testid^="conversation-turn"]')];
      
      if (turns.length === 0) {
        // Fallback: try to find messages directly
        const messageSelectors = [
          '[data-message-author-role]',
          '[data-testid*="message"]'
        ];
        
        let messageElements = [];
        for (const selector of messageSelectors) {
          messageElements = document.querySelectorAll(selector);
          if (messageElements.length > 0) break;
        }
        
        // Process each message
        for (let index = 0; index < messageElements.length; index++) {
          const element = messageElements[index];
          try {
            const role = element.getAttribute('data-message-author-role') || 'assistant';
            const content = await extractMessageContent(element, role);
            
            messages.push({
              index: index,
              role: role,
              content: content
            });
          } catch (e) {
            console.warn('Error extracting message:', e);
          }
        }
      } else {
        // Process conversation turns
        for (let index = 0; index < turns.length; index++) {
          const turn = turns[index];
          try {
            const roleEl = turn.querySelector('[data-message-author-role]');
            const role = roleEl?.getAttribute('data-message-author-role') || 'assistant';
            const content = await extractTurnContent(turn, role);
            
            messages.push({
              index: index,
              role: role,
              content: content
            });
          } catch (e) {
            console.warn('Error extracting turn:', e);
          }
        }
      }
    } catch (error) {
      console.error('Error extracting messages:', error);
    }

    return messages;
  }

  // Extract content from a message element (fallback method)
  async function extractMessageContent(element, role) {
    const isUser = role === 'user';
    
    // Clean up decorative elements
    cleanupDecorativeElements(element);
    
    // Process images
    await processImages(element);
    
    return element.innerHTML;
  }

  // Extract content from a conversation turn
  async function extractTurnContent(turn, role) {
    const isUser = role === 'user';
    
    if (isUser) {
      // User turn: extract images and text separately
      const parts = [];
      
      // Clean up decorative blur elements
      cleanupDecorativeElements(turn);
      
      // Extract images - look for images in buttons (zoom wrapper)
      const imgElements = [...turn.querySelectorAll('img')];
      const seenImg = new Set();
      
      for (const img of imgElements) {
        const rawSrc = img.getAttribute('src') || '';
        if (!rawSrc || seenImg.has(rawSrc)) continue;
        seenImg.add(rawSrc);
        
        const alt = img.getAttribute('alt') || 'uploaded image';
        const b64 = rawSrc.startsWith('data:') ? rawSrc : await imgToBase64(rawSrc);
        parts.push(`<img src="${b64}" alt="${alt}" style="max-width:500px;max-height:300px;height:auto;object-fit:contain;border-radius:10px;margin:3px 0;display:block;">`);
      }
      
      // Extract text
      const textEl = turn.querySelector('.whitespace-pre-wrap')
        || turn.querySelector('[class*="user-message"]')
        || turn.querySelector('[data-message-author-role="user"] > div > div');
      
      if (textEl) {
        const txt = (textEl.innerText || '').trim();
        if (txt) {
          const escaped = txt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          parts.push(`<p style="margin:6px 0 0;white-space:pre-wrap;">${escaped}</p>`);
        }
      }
      
      return parts.join('');
    } else {
      // Assistant turn: get markdown/prose content
      const contentEl = turn.querySelector('.markdown')
        || turn.querySelector('[class*="prose"]')
        || turn.querySelector('[class*="message-content"]')
        || turn;
      
      const clone = contentEl.cloneNode(true);
      
      // Remove action buttons, toolbars, etc.
      clone.querySelectorAll('button, [class*="action"], [class*="Action"], [class*="feedback"], [class*="copy"], [class*="toolbar"], form').forEach(el => el.remove());
      
      // Clean up decorative elements
      cleanupDecorativeElements(clone);
      
      // Process images in the clone
      const seenImg = new Set();
      for (const img of clone.querySelectorAll('img')) {
        const key = img.getAttribute('src') || img.getAttribute('alt') || '';
        if (key && seenImg.has(key)) {
          img.remove();
          continue;
        }
        if (key) seenImg.add(key);
        
        img.style.cssText = 'max-width:500px!important;max-height:300px!important;height:auto!important;object-fit:contain!important;display:inline-block;border-radius:6px;margin:3px 0;vertical-align:bottom;';
        img.removeAttribute('width');
        img.removeAttribute('height');
        
        const rawSrc = img.getAttribute('src');
        if (rawSrc && !rawSrc.startsWith('data:')) {
          img.src = await imgToBase64(rawSrc);
        }
      }
      
      return clone.innerHTML;
    }
  }

  // Clean up decorative blur divs used for background effects
  function cleanupDecorativeElements(root) {
    root.querySelectorAll('div').forEach(el => {
      if (el.querySelector('img')) return; // Keep if contains img
      if ((el.innerText || '').trim()) return; // Keep if has text
      const style = el.getAttribute('style') || '';
      const cls = el.className || '';
      // Remove if has blur filter or blur class
      if (style.includes('blur') || cls.includes('blur-') || 
          (style.includes('aspect-ratio') && style.includes('filter'))) {
        el.remove();
      }
    });
  }

  // Process images in content - convert to base64 with timeout
  async function processImages(element) {
    // Clean up decorative blur elements first
    cleanupDecorativeElements(element);
    
    const seen = new Set();
    for (const img of element.querySelectorAll('img')) {
      const key = img.getAttribute('src') || img.getAttribute('alt') || '';
      if (key && seen.has(key)) {
        img.remove();
        continue;
      }
      if (key) seen.add(key);
      
      img.style.cssText = 'max-width:100%!important;height:auto!important;object-fit:contain!important;display:inline-block;border-radius:6px;margin:3px 0;vertical-align:bottom;';
      img.removeAttribute('width');
      img.removeAttribute('height');
      
      const rawSrc = img.getAttribute('src');
      if (rawSrc && !rawSrc.startsWith('data:')) {
        img.src = await imgToBase64(rawSrc);
      }
    }
    
    return element.innerHTML;
  }

  // Convert image URL to base64 with timeout and retry
  async function imgToBase64(src, retries = 3) {
    if (!src || src.startsWith('data:')) return src;
    
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 15000); // 15s timeout
        
        const response = await fetch(src, { signal: controller.signal });
        clearTimeout(tid);
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const blob = await response.blob();
        const dataUrl = await new Promise((res, rej) => {
          const fr = new FileReader();
          fr.onload = () => res(fr.result);
          fr.onerror = () => rej(fr.error);
          fr.readAsDataURL(blob);
        });
        return dataUrl;
      } catch (e) {
        if (attempt < retries - 1) {
          await delay(2000 * (attempt + 1)); // 2s, 4s backoff
        }
      }
    }
    // Return original src if all retries failed
    return src;
  }

  // Generate HTML file content
  function generateHTML(session, messages) {
    const title = escapeHtml(session.title);
    const date = new Date().toLocaleString();
    
    let messagesHtml = '';
    messages.forEach(msg => {
      const isUser = msg.role === 'user';
      const msgClass = isUser ? 'msg-u' : 'msg-a';
      const roleLabel = isUser ? 'You' : 'ChatGPT';
      const roleIcon = isUser ? '👤' : '🤖';
      
      // msg.content is already processed HTML from extractTurnContent
      messagesHtml += `
        <div class="msg ${msgClass}">
          <div class="msg-role">${roleIcon} ${escapeHtml(roleLabel)}</div>
          <div class="msg-body">${msg.content}</div>
        </div>
      `;
    });

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    :root {
      --bg: #f4f4f5;
      --page-bg: #fff;
      --border: rgba(0,0,0,.08);
      --text: #0d0d0d;
      --muted: #6e6e80;
      --accent: #10a37f;
      --user-bg: #e8e8e8;
      --asst-bg: #fff;
      --code-bg: #1e1e2e;
      --code-text: #cdd6f4;
      --code-border: #313244;
      --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      --mono: "Fira Code", "Cascadia Code", "Consolas", monospace;
    }
    
    html { background: var(--bg); }
    
    body {
      font-family: var(--font);
      font-size: 15px;
      line-height: 1.8;
      color: var(--text);
      background: var(--bg);
      padding: 40px 20px 80px;
      -webkit-font-smoothing: antialiased;
    }
    
    .container {
      max-width: 960px;
      margin: 0 auto;
    }
    
    .page-header {
      padding: 20px 24px 18px;
      background: var(--page-bg);
      border-radius: 14px;
      border: 1px solid var(--border);
      margin-bottom: 24px;
      box-shadow: 0 1px 4px rgba(0,0,0,.06);
    }
    
    .page-header h1 {
      font-size: 20px;
      font-weight: 600;
      line-height: 1.3;
    }
    
    .page-meta {
      font-size: 11px;
      color: var(--muted);
      margin-top: 6px;
    }
    
    .msg {
      display: flex;
      flex-direction: column;
      margin-bottom: 8px;
      page-break-inside: avoid;
    }
    
    .msg-role {
      font-size: 10px;
      font-weight: 600;
      letter-spacing: .5px;
      text-transform: uppercase;
      color: var(--muted);
      margin-bottom: 5px;
      padding: 0 4px;
    }
    
    .msg-a {
      padding: 20px 24px;
      background: var(--asst-bg);
      border-radius: 14px;
      border: 1px solid var(--border);
    }
    
    .msg-a .msg-role { color: var(--accent); }
    
    .msg-u { align-items: flex-end; }
    .msg-u .msg-role { text-align: right; width: 100%; }
    .msg-u .msg-body {
      background: var(--user-bg);
      border-radius: 18px 18px 4px 18px;
      padding: 10px 14px;
      max-width: 85%;
      border: 1px solid rgba(0,0,0,.06);
      font-size: 15px;
    }
    
    /* User message images */
    .msg-u .msg-body img {
      max-width: 500px;
      max-height: 300px;
      height: auto;
      object-fit: contain;
      border-radius: 10px;
      margin: 3px 0;
      display: block;
    }
    
    /* User message text */
    .msg-u .msg-body p {
      margin: 6px 0 0;
      white-space: pre-wrap;
    }
    
    .msg-body p { margin: 0 0 10px; }
    .msg-body p:last-child { margin-bottom: 0; }
    
    .msg-body h1, .msg-body h2, .msg-body h3 {
      font-weight: 600;
      margin: 16px 0 8px;
      line-height: 1.3;
    }
    .msg-body h1 { font-size: 20px; }
    .msg-body h2 { font-size: 17px; border-bottom: 1px solid var(--border); padding-bottom: 5px; }
    .msg-body h3 { font-size: 15px; }
    
    .msg-body ul, .msg-body ol { padding-left: 22px; margin: 8px 0 10px; }
    .msg-body li { margin-bottom: 4px; }
    
    .msg-body a { color: #0070f3; text-decoration: underline; text-underline-offset: 2px; }
    .msg-body strong { font-weight: 600; }
    .msg-body em { font-style: italic; }
    
    .msg-body blockquote {
      border-left: 3px solid var(--accent);
      padding: 8px 14px;
      margin: 10px 0;
      background: rgba(16,163,127,.05);
      border-radius: 0 8px 8px 0;
      color: #444;
    }
    
    .msg-body table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 13px; }
    .msg-body th { background: #f4f4f5; font-weight: 600; padding: 8px 12px; border: 1px solid var(--border); font-size: 12px; }
    .msg-body td { padding: 8px 12px; border: 1px solid var(--border); vertical-align: top; }
    .msg-body tr:nth-child(even) td { background: #fafafa; }
    
    .msg-body code:not(pre code) {
      font-family: var(--mono);
      font-size: 12.5px;
      background: #f0f0f0;
      color: #c7533a;
      padding: 2px 6px;
      border-radius: 4px;
      border: 1px solid rgba(0,0,0,.08);
    }
    
    .msg-body pre {
      background: var(--code-bg);
      border: 1px solid var(--code-border);
      border-radius: 10px;
      padding: 16px 18px;
      margin: 12px 0;
      overflow-x: auto;
      font-family: var(--mono);
      font-size: 13px;
      line-height: 1.6;
      color: var(--code-text);
      page-break-inside: avoid;
    }
    
    .msg-body pre code {
      background: none !important;
      border: none !important;
      padding: 0 !important;
      color: inherit;
      white-space: pre-wrap;
      word-break: break-word;
    }
    
    .msg-body img {
      max-width: 500px !important;
      max-height: 300px !important;
      height: auto !important;
      object-fit: contain !important;
      border-radius: 6px;
      margin: 3px 0;
      display: inline-block;
      vertical-align: bottom;
    }
    
    /* Hide blur decoration elements */
    .relative.z-1.w-full.overflow-hidden { display: none; }
    .absolute.inset-0.z-0.scale-110.overflow-hidden.blur-2xl { display: none; }
    
    @media print {
      body { background: #fff !important; padding: 0 !important; }
      .container { max-width: 100% !important; }
      @page { size: A4; margin: 14mm; }
      .msg { page-break-inside: avoid; }
    }
    
    @media(max-width: 640px) {
      .msg-u .msg-body { max-width: 95%; }
      .container { padding: 0 10px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="page-header">
      <h1>${title}</h1>
      <div class="page-meta">Exported: ${date}</div>
    </div>
    ${messagesHtml}
  </div>
</body>
</html>`;
  }

  // Export session
  async function exportSession(session, htmlContent, index) {
    // Sanitize filename
    let filename = session.title || 'Untitled';
    filename = filename.replace(/[<>:"/\\|?*]/g, '_').substring(0, 50);
    filename = `${String(index).padStart(3, '0')}_${filename}.html`;

    // Send to background script for download
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        action: 'exportSession',
        sessionData: {
          filename: filename,
          htmlContent: htmlContent
        }
      }, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else if (response && response.success) {
          resolve(response);
        } else {
          reject(new Error(response?.error || 'Export failed'));
        }
      });
    });
  }

  // Update progress
  async function updateProgress(current, total) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({
        action: 'updateProgress',
        progress: {
          currentIndex: current,
          totalCount: total
        }
      }, () => resolve());
    });
  }

  // Utility: delay
  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Utility: escape HTML
  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  console.log('GPT-Archive content script loaded');
})();
