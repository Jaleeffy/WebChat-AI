// 设置页面脚本
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('configForm');
  const apiKeyInput = document.getElementById('apiKey');
  const modelInput = document.getElementById('model');
  const modelListSelect = document.getElementById('modelListSelect');
  const modelSuggestions = document.getElementById('modelSuggestions');
  const fetchModelsBtn = document.getElementById('fetchModelsBtn');
  const modelFetchStatus = document.getElementById('modelFetchStatus');
  const apiModeInput = document.getElementById('apiMode');
  const endpointInput = document.getElementById('endpoint');
  const endpointPreview = document.getElementById('endpointPreview');
  const summaryTemplateInput = document.getElementById('summaryTemplate');
  const summaryTemplateDesc = document.getElementById('summaryTemplateDesc');
  const summaryPromptInput = document.getElementById('summaryPrompt');
  const chatTemplateInput = document.getElementById('chatTemplate');
  const chatTemplateDesc = document.getElementById('chatTemplateDesc');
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
  const quickConnectionTestBtn = document.getElementById('quickConnectionTest');
  const tabButtons = Array.from(document.querySelectorAll('.tab-button'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

  // 从配置文件获取默认值
  const config = window.WebChatConfig;
  const DEFAULT_SUMMARY_PROMPT = config.DEFAULT_CONFIG.summaryPrompt;
  const DEFAULT_CHAT_PROMPT = config.DEFAULT_CONFIG.chatPrompt;
  let fetchedModels = [];

  function activateTab(tabName) {
    tabButtons.forEach((button) => {
      button.classList.toggle('active', button.dataset.tab === tabName);
    });

    tabPanels.forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.panel === tabName);
    });
  }

  function getSelectedApiMode() {
    return apiModeInput.value || config.DEFAULT_CONFIG.apiMode || 'chat_completions';
  }

  function getNormalizedEndpoint() {
    return config.normalizeApiEndpoint(
      endpointInput.value.trim() || config.DEFAULT_CONFIG.apiEndpoint,
      getSelectedApiMode()
    );
  }

  function updateEndpointPreview() {
    const normalizedEndpoint = getNormalizedEndpoint();
    endpointPreview.textContent = `实际请求地址：${normalizedEndpoint || '-'}`;
  }

  function updateModelFetchStatus(message, tone = 'neutral') {
    modelFetchStatus.textContent = message;
    if (tone === 'success') {
      modelFetchStatus.style.color = '#28a745';
    } else if (tone === 'error') {
      modelFetchStatus.style.color = '#dc3545';
    } else if (tone === 'info') {
      modelFetchStatus.style.color = '#ff9966';
    } else {
      modelFetchStatus.style.color = '#999';
    }
  }

  function updateSummaryPromptFromTemplate(template) {
    const templates = config.PROMPT_TEMPLATES?.summary || {};

    if (template === 'custom') {
      summaryTemplateDesc.textContent = '使用自定义摘要提示词，可自由编辑文本内容。';
      summaryPromptInput.disabled = false;
      summaryPromptInput.style.opacity = '1';
      summaryPromptInput.style.background = '#fff';
      return;
    }

    if (template === 'default') {
      summaryPromptInput.value = DEFAULT_SUMMARY_PROMPT;
      summaryTemplateDesc.textContent = '使用默认摘要提示词，适合通用网页内容总结。';
    } else if (templates[template]) {
      summaryPromptInput.value = templates[template].prompt;
      summaryTemplateDesc.textContent = templates[template].description || '选择适合的摘要模板。';
    }

    summaryPromptInput.disabled = true;
    summaryPromptInput.style.opacity = '0.72';
    summaryPromptInput.style.background = '#f6f1eb';
  }

  function updateChatPromptFromTemplate(template) {
    const templates = config.PROMPT_TEMPLATES?.chat || {};
    const descriptions = {
      default: '默认助手风格，适合大多数网页问答场景。',
      technical: '偏专业、强调实现细节和最佳实践。',
      tutor: '偏教学，适合学习型和解释型场景。',
      translator: '偏翻译和外文理解辅助。',
      analyst: '偏结构化分析，适合信息拆解和论证梳理。',
      custom: '使用自定义对话提示词，可自由编辑。'
    };

    if (template === 'custom') {
      chatTemplateDesc.textContent = descriptions.custom;
      chatPromptInput.disabled = false;
      chatPromptInput.style.opacity = '1';
      chatPromptInput.style.background = '#fff';
      return;
    }

    if (template === 'default') {
      chatPromptInput.value = DEFAULT_CHAT_PROMPT;
    } else if (templates[template]) {
      chatPromptInput.value = templates[template];
    }

    chatTemplateDesc.textContent = descriptions[template] || descriptions.default;
    chatPromptInput.disabled = true;
    chatPromptInput.style.opacity = '0.72';
    chatPromptInput.style.background = '#f6f1eb';
  }

  function populateModelOptions(models, selectedModel) {
    fetchedModels = Array.isArray(models) ? models : [];

    modelSuggestions.innerHTML = '';
    modelListSelect.innerHTML = '';

    const placeholderOption = document.createElement('option');
    placeholderOption.value = '';
    placeholderOption.textContent = fetchedModels.length
      ? '请选择一个模型'
      : '获取后可从这里直接选择模型';
    modelListSelect.appendChild(placeholderOption);

    fetchedModels.forEach((item) => {
      const datalistOption = document.createElement('option');
      datalistOption.value = item.id;
      modelSuggestions.appendChild(datalistOption);

      const selectOption = document.createElement('option');
      selectOption.value = item.id;
      selectOption.textContent = item.ownedBy
        ? `${item.label} (${item.ownedBy})`
        : item.label;
      modelListSelect.appendChild(selectOption);
    });

    modelListSelect.disabled = fetchedModels.length === 0;

    const matchedModel = fetchedModels.find((item) => item.id === selectedModel);
    modelListSelect.value = matchedModel ? matchedModel.id : '';
  }

  async function loadModels() {
    const apiKey = apiKeyInput.value.trim();
    const apiMode = getSelectedApiMode();
    const apiEndpoint = getNormalizedEndpoint();

    if (!apiKey) {
      updateModelFetchStatus('请先输入 API Key', 'error');
      showStatus('❌ 请先输入 API Key', false);
      return;
    }

    fetchModelsBtn.disabled = true;
    fetchModelsBtn.textContent = '🔄 获取中...';
    updateModelFetchStatus('正在获取模型列表...', 'info');

    try {
      const result = await config.fetchModelList({
        apiKey,
        apiEndpoint,
        apiMode,
        fetchImpl: fetch
      });

      populateModelOptions(result.models, modelInput.value.trim());

      if (!modelInput.value.trim() && result.models[0]) {
        modelInput.value = result.models[0].id;
        modelListSelect.value = result.models[0].id;
      }

      updateModelFetchStatus(
        `已获取 ${result.models.length} 个模型，来源：${result.modelsEndpoint}`,
        'success'
      );
      showStatus(`✅ 已获取 ${result.models.length} 个模型`, true);
    } catch (error) {
      populateModelOptions([], '');
      updateModelFetchStatus(`获取失败：${error.message}`, 'error');
      showStatus(`❌ 获取失败: ${error.message}`, false);
    } finally {
      fetchModelsBtn.disabled = false;
      fetchModelsBtn.textContent = '📥 获取模型列表';
    }
  }

  // 加载已保存的配置
  chrome.storage.sync.get(['ai_cfg'], (result) => {
    if (result.ai_cfg) {
      const cfg = result.ai_cfg;
      apiKeyInput.value = cfg.apiKey || config.DEFAULT_CONFIG.apiKey;
      modelInput.value = cfg.model || config.DEFAULT_CONFIG.model;
      apiModeInput.value = cfg.apiMode || config.DEFAULT_CONFIG.apiMode || 'chat_completions';
      endpointInput.value = cfg.apiBaseUrl
        || config.extractApiBaseUrl(cfg.apiEndpoint)
        || config.DEFAULT_CONFIG.apiBaseUrl
        || config.DEFAULT_CONFIG.apiEndpoint;
      summaryTemplateInput.value = cfg.summaryTemplate || 'default';
      summaryPromptInput.value = cfg.summaryPrompt || DEFAULT_SUMMARY_PROMPT;
      chatTemplateInput.value = cfg.chatTemplate || 'default';
      chatPromptInput.value = cfg.chatPrompt || DEFAULT_CHAT_PROMPT;
      opacityInput.value = cfg.opacity || config.DEFAULT_CONFIG.opacity;
      opacityValue.textContent = (cfg.opacity || config.DEFAULT_CONFIG.opacity) + '%';
      enableStreamInput.checked = typeof cfg.enableStream === 'boolean'
        ? cfg.enableStream
        : config.DEFAULT_CONFIG.enableStream;
      updateSummaryPromptFromTemplate(summaryTemplateInput.value);
      updateChatPromptFromTemplate(chatTemplateInput.value);
      updateEndpointPreview();
      populateModelOptions([], cfg.model || config.DEFAULT_CONFIG.model);
    } else {
      // 首次使用，设置默认值
      apiKeyInput.value = config.DEFAULT_CONFIG.apiKey;
      modelInput.value = config.DEFAULT_CONFIG.model;
      apiModeInput.value = config.DEFAULT_CONFIG.apiMode || 'chat_completions';
      endpointInput.value = config.DEFAULT_CONFIG.apiBaseUrl || config.extractApiBaseUrl(config.DEFAULT_CONFIG.apiEndpoint);
      summaryTemplateInput.value = 'default';
      summaryPromptInput.value = DEFAULT_SUMMARY_PROMPT;
      chatTemplateInput.value = 'default';
      chatPromptInput.value = DEFAULT_CHAT_PROMPT;
      opacityInput.value = config.DEFAULT_CONFIG.opacity;
      opacityValue.textContent = config.DEFAULT_CONFIG.opacity + '%';
      enableStreamInput.checked = config.DEFAULT_CONFIG.enableStream;
      updateSummaryPromptFromTemplate('default');
      updateChatPromptFromTemplate('default');
      updateEndpointPreview();
      populateModelOptions([], config.DEFAULT_CONFIG.model);
    }
  });

  // 透明度滑块实时更新
  opacityInput.addEventListener('input', () => {
    opacityValue.textContent = opacityInput.value + '%';
  });

  modelListSelect.addEventListener('change', () => {
    if (!modelListSelect.value) {
      return;
    }
    modelInput.value = modelListSelect.value;
  });

  modelInput.addEventListener('input', () => {
    const currentValue = modelInput.value.trim();
    const matchedModel = fetchedModels.find((item) => item.id === currentValue);
    modelListSelect.value = matchedModel ? matchedModel.id : '';
  });

  apiModeInput.addEventListener('change', updateEndpointPreview);
  endpointInput.addEventListener('input', updateEndpointPreview);
  summaryTemplateInput.addEventListener('change', (e) => {
    updateSummaryPromptFromTemplate(e.target.value);
  });
  chatTemplateInput.addEventListener('change', (e) => {
    updateChatPromptFromTemplate(e.target.value);
  });
  fetchModelsBtn.addEventListener('click', loadModels);
  tabButtons.forEach((button) => {
    button.addEventListener('click', () => activateTab(button.dataset.tab));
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
    summaryTemplateInput.value = 'default';
    updateSummaryPromptFromTemplate('default');
    showStatus('✅ 已恢复默认摘要提示词', true);
  });

  resetChatBtn.addEventListener('click', () => {
    chatTemplateInput.value = 'default';
    updateChatPromptFromTemplate('default');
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
      apiMode: getSelectedApiMode(),
      model: modelInput.value.trim() || config.DEFAULT_CONFIG.model,
      apiBaseUrl: endpointInput.value.trim() || config.DEFAULT_CONFIG.apiEndpoint,
      apiEndpoint: getNormalizedEndpoint() || config.DEFAULT_CONFIG.apiEndpoint,
      summaryTemplate: summaryTemplateInput.value,
      summaryPrompt: summaryPromptInput.value.trim() || DEFAULT_SUMMARY_PROMPT,
      chatTemplate: chatTemplateInput.value,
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
    const apiMode = getSelectedApiMode();
    const endpoint = getNormalizedEndpoint() || config.DEFAULT_CONFIG.apiEndpoint;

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
          ...config.buildAuthHeaders(apiKey, endpoint),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(config.buildRequestBody({
          apiMode,
          model,
          messages: [
            { role: 'user', content: 'Hello' }
          ],
          maxTokens: 10
        }))
      });

      const data = await config.parseJsonResponse(response);

      if (response.ok && config.extractTextFromResponse(data, apiMode)) {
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

  if (quickConnectionTestBtn) {
    quickConnectionTestBtn.addEventListener('click', () => {
      activateTab('connection');
      testBtn.click();
    });
  }
});
