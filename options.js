// 设置页面脚本
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('configForm');
  const apiKeyInput = document.getElementById('apiKey');
  const modelInput = document.getElementById('model');
  const endpointInput = document.getElementById('endpoint');
  const summaryPromptInput = document.getElementById('summaryPrompt');
  const chatPromptInput = document.getElementById('chatPrompt');
  const opacityInput = document.getElementById('opacity');
  const opacityValue = document.getElementById('opacityValue');
  const enableStreamInput = document.getElementById('enableStream');
  const testBtn = document.getElementById('testBtn');
  const statusDiv = document.getElementById('status');
  const resetSummaryBtn = document.getElementById('resetSummaryBtn');
  const resetChatBtn = document.getElementById('resetChatBtn');
  const clearCacheBtn = document.getElementById('clearCacheBtn');
  const cacheStatus = document.getElementById('cacheStatus');

  // 从配置文件获取默认值
  const config = window.WebChatConfig;
  const DEFAULT_SUMMARY_PROMPT = config.DEFAULT_CONFIG.summaryPrompt;
  const DEFAULT_CHAT_PROMPT = config.DEFAULT_CONFIG.chatPrompt;

  // 加载已保存的配置
  chrome.storage.sync.get(['ai_cfg'], (result) => {
    if (result.ai_cfg) {
      const cfg = result.ai_cfg;
      apiKeyInput.value = cfg.apiKey || config.DEFAULT_CONFIG.apiKey;
      modelInput.value = cfg.model || config.DEFAULT_CONFIG.model;
      endpointInput.value = cfg.apiEndpoint || config.DEFAULT_CONFIG.apiEndpoint;
      summaryPromptInput.value = cfg.summaryPrompt || DEFAULT_SUMMARY_PROMPT;
      chatPromptInput.value = cfg.chatPrompt || DEFAULT_CHAT_PROMPT;
      opacityInput.value = cfg.opacity || config.DEFAULT_CONFIG.opacity;
      opacityValue.textContent = (cfg.opacity || config.DEFAULT_CONFIG.opacity) + '%';
      enableStreamInput.checked = typeof cfg.enableStream === 'boolean'
        ? cfg.enableStream
        : config.DEFAULT_CONFIG.enableStream;
    } else {
      // 首次使用，设置默认值
      apiKeyInput.value = config.DEFAULT_CONFIG.apiKey;
      modelInput.value = config.DEFAULT_CONFIG.model;
      endpointInput.value = config.DEFAULT_CONFIG.apiEndpoint;
      summaryPromptInput.value = DEFAULT_SUMMARY_PROMPT;
      chatPromptInput.value = DEFAULT_CHAT_PROMPT;
      opacityInput.value = config.DEFAULT_CONFIG.opacity;
      opacityValue.textContent = config.DEFAULT_CONFIG.opacity + '%';
      enableStreamInput.checked = config.DEFAULT_CONFIG.enableStream;
    }
  });

  // 透明度滑块实时更新
  opacityInput.addEventListener('input', () => {
    opacityValue.textContent = opacityInput.value + '%';
  });

  // 模型预设按钮
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      modelInput.value = btn.dataset.model;
    });
  });

  // 显示状态消息
  function showStatus(message, isSuccess) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${isSuccess ? 'success' : 'error'}`;
    statusDiv.style.display = 'block';
    
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 3000);
  }

  // 恢复默认提示词
  resetSummaryBtn.addEventListener('click', () => {
    summaryPromptInput.value = DEFAULT_SUMMARY_PROMPT;
    showStatus('✅ 已恢复默认摘要提示词', true);
  });

  resetChatBtn.addEventListener('click', () => {
    chatPromptInput.value = DEFAULT_CHAT_PROMPT;
    showStatus('✅ 已恢复默认对话提示词', true);
  });

  // 清空缓存
  clearCacheBtn.addEventListener('click', async () => {
    clearCacheBtn.disabled = true;
    clearCacheBtn.textContent = '🔄 清空中...';
    cacheStatus.textContent = '正在清空缓存...';
    cacheStatus.style.color = '#ff9966';

    try {
      // 打开 IndexedDB 并清空缓存
      const request = indexedDB.open('WebChatCache', 1);
      
      request.onsuccess = (event) => {
        const db = event.target.result;
        const transaction = db.transaction(['responses'], 'readwrite');
        const store = transaction.objectStore('responses');
        const clearRequest = store.clear();
        
        clearRequest.onsuccess = () => {
          showStatus('✅ 缓存已清空', true);
          cacheStatus.textContent = '缓存已清空';
          cacheStatus.style.color = '#28a745';
          
          setTimeout(() => {
            cacheStatus.textContent = '缓存可加速重复问题的响应';
            cacheStatus.style.color = '#999';
          }, 3000);
        };
        
        clearRequest.onerror = () => {
          showStatus('❌ 清空缓存失败', false);
          cacheStatus.textContent = '清空失败';
          cacheStatus.style.color = '#dc3545';
        };
        
        transaction.oncomplete = () => {
          db.close();
          clearCacheBtn.disabled = false;
          clearCacheBtn.textContent = '🗑️ 清空缓存';
        };
      };
      
      request.onerror = () => {
        showStatus('❌ 无法访问缓存数据库', false);
        cacheStatus.textContent = '访问失败';
        cacheStatus.style.color = '#dc3545';
        clearCacheBtn.disabled = false;
        clearCacheBtn.textContent = '🗑️ 清空缓存';
      };
    } catch (error) {
      showStatus(`❌ 错误: ${error.message}`, false);
      clearCacheBtn.disabled = false;
      clearCacheBtn.textContent = '🗑️ 清空缓存';
    }
  });

  // 保存配置
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const config = window.WebChatConfig;
    const currentCfg = await new Promise((resolve) => {
      chrome.storage.sync.get(['ai_cfg'], (result) => resolve(result.ai_cfg || {}));
    });

    const cfg = {
      ...currentCfg,
      apiKey: apiKeyInput.value.trim(),
      model: modelInput.value.trim() || config.DEFAULT_CONFIG.model,
      apiEndpoint: endpointInput.value.trim() || config.DEFAULT_CONFIG.apiEndpoint,
      summaryPrompt: summaryPromptInput.value.trim() || DEFAULT_SUMMARY_PROMPT,
      chatPrompt: chatPromptInput.value.trim() || DEFAULT_CHAT_PROMPT,
      opacity: parseInt(opacityInput.value) || config.DEFAULT_CONFIG.opacity,
      enableStream: enableStreamInput.checked
    };

    if (!cfg.apiKey) {
      showStatus('❌ 请输入 API Key', false);
      return;
    }

    chrome.storage.sync.set({ ai_cfg: cfg }, () => {
      showStatus('✅ 配置已保存', true);
    });
  });

  // 测试连接
  testBtn.addEventListener('click', async () => {
    const config = window.WebChatConfig;
    const apiKey = apiKeyInput.value.trim();
    const model = modelInput.value.trim() || config.DEFAULT_CONFIG.model;
    const endpoint = endpointInput.value.trim() || config.DEFAULT_CONFIG.apiEndpoint;

    if (!apiKey) {
      showStatus('❌ 请先输入 API Key', false);
      return;
    }

    testBtn.disabled = true;
    testBtn.textContent = '🔄 测试中...';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: 'user', content: 'Hello' }
          ],
          max_tokens: 10
        })
      });

      const data = await response.json();

      if (response.ok && data.choices) {
        showStatus('✅ 连接成功！API 配置正常', true);
      } else {
        showStatus(`❌ 连接失败: ${data.error?.message || '未知错误'}`, false);
      }
    } catch (error) {
      showStatus(`❌ 连接失败: ${error.message}`, false);
    } finally {
      testBtn.disabled = false;
      testBtn.textContent = '🧪 测试连接';
    }
  });
});
