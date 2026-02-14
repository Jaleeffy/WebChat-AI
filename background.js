// 后台服务脚本
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'OPEN_CHAT') {
    // 在当前标签页注入配置文件、优化模块和聊天框 UI
    chrome.scripting.executeScript({
      target: { tabId: sender.tab.id },
      files: ['config.js', 'cache-manager.js', 'context-manager.js', 'stream-handler.js', 'chatbox.js']
    }).catch(err => console.error('注入聊天框失败:', err));
  }
  
  if (msg.type === 'GET_PAGE_CONTENT') {
    // 获取页面内容
    chrome.scripting.executeScript({
      target: { tabId: sender.tab.id },
      func: () => document.body.innerText
    }).then(results => {
      sendResponse({ content: results[0].result });
    }).catch(err => {
      sendResponse({ error: err.message });
    });
    return true; // 保持消息通道开启
  }
});

// 初始化存储
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['ai_chat_history'], (result) => {
    if (!result.ai_chat_history) {
      chrome.storage.local.set({ ai_chat_history: [] });
    }
  });
});
