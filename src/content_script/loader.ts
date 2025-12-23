// This loader runs as a plain script and dynamically imports the content script as a module
(async () => {
  try {
    await import(chrome.runtime.getURL('content_script/contentScript.js'));
  } catch (error) {
    console.error('[Loader] Failed to import content script:', error);
  }
})();
