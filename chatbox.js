// 聊天框实现
(() => {
  // 检查是否已经存在聊天框
  if (document.getElementById('ai-chatbox-container')) {
    return;
  }

  // 展开状态
  let isExpanded = false;
  let expandedWidth = 450; // 默认展开宽度

  // 创建根容器
  const container = document.createElement('div');
  container.id = 'ai-chatbox-container';
  Object.assign(container.style, {
    position: 'fixed',
    right: '20px',
    bottom: '20px',
    width: '380px',
    height: '520px',
    background: '#fff',
    border: '1px solid #e0e0e0',
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
    zIndex: '2147483646',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: 'Arial, "Microsoft YaHei", sans-serif',
    overflow: 'hidden',
    transition: 'all 0.3s ease'
  });

  // 创建左侧调整条（resize handle）
  const resizeHandle = document.createElement('div');
  resizeHandle.id = 'resize-handle';
  Object.assign(resizeHandle.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    width: '6px',
    height: '100%',
    cursor: 'ew-resize',
    background: 'transparent',
    zIndex: '10',
    display: 'none', // 默认隐藏，只在展开模式显示
    transition: 'background 0.2s'
  });

  // 添加视觉提示条
  const resizeIndicator = document.createElement('div');
  Object.assign(resizeIndicator.style, {
    position: 'absolute',
    left: '2px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '2px',
    height: '40px',
    background: '#ff5e62',
    borderRadius: '2px',
    opacity: '0',
    transition: 'opacity 0.2s'
  });
  resizeHandle.appendChild(resizeIndicator);

  // 悬停效果
  resizeHandle.addEventListener('mouseenter', () => {
    resizeIndicator.style.opacity = '0.6';
  });
  resizeHandle.addEventListener('mouseleave', () => {
    resizeIndicator.style.opacity = '0';
  });

  container.appendChild(resizeHandle);

  // 顶部标题栏
  const header = document.createElement('div');
  header.style.cssText = `
    padding: 12px 16px;
    background: linear-gradient(135deg, #ff5e62 0%, #ff9966 100%);
    color: #fff;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
  `;
  
  // 标题
  const title = document.createElement('span');
  title.style.fontSize = '16px';
  title.textContent = '💬 WebChat AI';
  
  // 按钮容器
  const btnGroup = document.createElement('div');
  btnGroup.style.cssText = 'display: flex; gap: 8px; align-items: center;';
  
  // 展开/收起按钮
  const expandBtn = document.createElement('button');
  expandBtn.id = 'expandBtn';
  expandBtn.textContent = '⛶';
  expandBtn.title = '展开';
  Object.assign(expandBtn.style, {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '6px 12px',
    borderRadius: '4px',
    transition: 'background 0.2s',
    lineHeight: '1'
  });
  expandBtn.addEventListener('mouseenter', () => expandBtn.style.background = 'rgba(255,255,255,0.2)');
  expandBtn.addEventListener('mouseleave', () => expandBtn.style.background = 'none');
  
  // 主题按钮
  const themeBtn = document.createElement('button');
  themeBtn.id = 'themeBtn';
  themeBtn.textContent = '🎨';
  themeBtn.title = '主题设置';
  Object.assign(themeBtn.style, {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '6px 12px',
    borderRadius: '4px',
    transition: 'background 0.2s'
  });
  themeBtn.addEventListener('mouseenter', () => themeBtn.style.background = 'rgba(255,255,255,0.2)');
  themeBtn.addEventListener('mouseleave', () => themeBtn.style.background = 'none');
  
  // 设置按钮
  const settingsBtn = document.createElement('button');
  settingsBtn.id = 'settingsBtn';
  settingsBtn.textContent = '⚙️';
  settingsBtn.title = '设置';
  Object.assign(settingsBtn.style, {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '6px 12px',
    borderRadius: '4px',
    transition: 'background 0.2s'
  });
  settingsBtn.addEventListener('mouseenter', () => settingsBtn.style.background = 'rgba(255,255,255,0.2)');
  settingsBtn.addEventListener('mouseleave', () => settingsBtn.style.background = 'none');
  
  // 历史按钮
  const historyBtn = document.createElement('button');
  historyBtn.id = 'historyBtn';
  historyBtn.textContent = '📚';
  historyBtn.title = '历史对话';
  Object.assign(historyBtn.style, {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '6px 12px',
    borderRadius: '4px',
    transition: 'background 0.2s'
  });
  historyBtn.addEventListener('mouseenter', () => historyBtn.style.background = 'rgba(255,255,255,0.2)');
  historyBtn.addEventListener('mouseleave', () => historyBtn.style.background = 'none');
  
  // 复制对话按钮
  const copyBtn = document.createElement('button');
  copyBtn.id = 'copyBtn';
  copyBtn.textContent = '📋';
  copyBtn.title = '复制对话为 Markdown';
  Object.assign(copyBtn.style, {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '6px 12px',
    borderRadius: '4px',
    transition: 'background 0.2s'
  });
  copyBtn.addEventListener('mouseenter', () => copyBtn.style.background = 'rgba(255,255,255,0.2)');
  copyBtn.addEventListener('mouseleave', () => copyBtn.style.background = 'none');
  
  // 关闭按钮
  const closeBtn = document.createElement('button');
  closeBtn.id = 'closeBtn';
  closeBtn.textContent = '✕';
  closeBtn.title = '关闭';
  Object.assign(closeBtn.style, {
    background: 'none',
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '20px',
    padding: '6px 12px',
    borderRadius: '4px',
    transition: 'background 0.2s',
    lineHeight: '1'
  });
  closeBtn.addEventListener('mouseenter', () => closeBtn.style.background = 'rgba(255,255,255,0.2)');
  closeBtn.addEventListener('mouseleave', () => closeBtn.style.background = 'none');
  
  btnGroup.appendChild(expandBtn);
  btnGroup.appendChild(themeBtn);
  btnGroup.appendChild(settingsBtn);
  btnGroup.appendChild(copyBtn);
  btnGroup.appendChild(historyBtn);
  btnGroup.appendChild(closeBtn);
  header.appendChild(title);
  header.appendChild(btnGroup);
  container.appendChild(header);

  // 消息列表
  const msgList = document.createElement('div');
  msgList.id = 'msgList';
  Object.assign(msgList.style, {
    flex: '1',
    overflowY: 'auto',
    padding: '16px',
    background: '#f8f9fa',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  });
  container.appendChild(msgList);

  // 输入区
  const inputBar = document.createElement('div');
  inputBar.style.cssText = 'display:flex;padding:12px;border-top:1px solid #e0e0e0;background:#fff;gap:8px;';
  inputBar.innerHTML = `
    <input id="userInput" type="text" placeholder="输入问题..." style="flex:1;padding:10px 12px;border:1px solid #ddd;border-radius:8px;font-size:14px;outline:none;transition:border-color 0.2s;" onfocus="this.style.borderColor='#ff5e62'" onblur="this.style.borderColor='#ddd'">
    <button id="sendBtn" style="padding:10px 20px;background:linear-gradient(135deg, #ff5e62 0%, #ff9966 100%);color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600;transition:opacity 0.2s;" onmouseover="this.style.opacity='0.9'" onmouseout="this.style.opacity='1'">发送</button>
  `;
  container.appendChild(inputBar);

  document.body.appendChild(container);

  // ---------- 核心功能实现 ----------
  let currentSession = [];
  let isProcessing = false;
  let pageContext = '';
  
  // 初始化优化模块
  const cacheManager = new CacheManager();
  const contextManager = new ContextManager(4000);
  const streamHandler = new StreamHandler();
  
  // 初始化缓存
  cacheManager.init().catch(err => console.warn('缓存初始化失败:', err));

  // 获取配置
  async function getConfig() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(['ai_cfg'], (result) => {
        const cfg = result.ai_cfg || {};
        const defaultConfig = window.WebChatConfig ? window.WebChatConfig.DEFAULT_CONFIG : {
          model: 'openai/gpt-oss-120b',
          apiKey: 'sk-GfPVMZ42myQmeQIN1T5KaA1FbRb5HrDqhcDzRizEiL7U1RUo',
          apiMode: 'chat_completions',
          apiBaseUrl: 'https://api.agentify.top/v1',
          apiEndpoint: 'https://api.agentify.top/v1/chat/completions',
          summaryPrompt: '你是一个专业的内容分析助手。根据页面内容进行总结，请使用 markdown 格式返回回答，没有字数限制，但要求文字精炼、简洁准确，语言要求返回简体中文，并且进行中英文混排优化。可以通过编号列表（1. 2. 3.）列出核心要点。注意不要输出标题，例如：核心要点总结、帖子总结等，直接输出文本段落。',
          chatPrompt: '你是一个智能页面助手。当前页面内容摘要：{summary}\n\n请基于页面内容回答用户的问题，回答要准确、简洁、友好。',
          opacity: 100,
          summaryTemplate: 'default'
        };
        
        resolve({
          apiMode: cfg.apiMode || defaultConfig.apiMode,
          model: cfg.model || defaultConfig.model,
          apiKey: cfg.apiKey || defaultConfig.apiKey,
          apiBaseUrl: cfg.apiBaseUrl
            || (window.WebChatConfig ? window.WebChatConfig.extractApiBaseUrl(cfg.apiEndpoint) : '')
            || defaultConfig.apiBaseUrl
            || defaultConfig.apiEndpoint,
          apiEndpoint: window.WebChatConfig
            ? window.WebChatConfig.normalizeApiEndpoint(
              cfg.apiBaseUrl
              || (window.WebChatConfig ? window.WebChatConfig.extractApiBaseUrl(cfg.apiEndpoint) : '')
              || defaultConfig.apiBaseUrl
              || defaultConfig.apiEndpoint,
              cfg.apiMode || defaultConfig.apiMode
            )
            : (cfg.apiEndpoint || defaultConfig.apiEndpoint),
          summaryPrompt: cfg.summaryPrompt || defaultConfig.summaryPrompt,
          chatPrompt: cfg.chatPrompt || defaultConfig.chatPrompt,
          opacity: cfg.opacity || defaultConfig.opacity,
          summaryTemplate: cfg.summaryTemplate || defaultConfig.summaryTemplate
        });
      });
    });
  }

  // Markdown 渲染函数
  function renderMarkdown(text) {
    if (!text) return '';

    function escapeHtml(str) {
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function parseTableCells(row) {
      const pipeToken = '__MD_PIPE__';
      let content = row.trim().replace(/\\\|/g, pipeToken);
      if (content.startsWith('|')) content = content.slice(1);
      if (content.endsWith('|')) content = content.slice(0, -1);
      return content.split('|').map(cell => cell.replace(new RegExp(pipeToken, 'g'), '|').trim());
    }

    function isTableSeparator(line) {
      const cells = parseTableCells(line);
      return cells.length > 0 && cells.every(cell => /^:?-{3,}:?$/.test(cell.trim()));
    }

    function renderInline(raw) {
      let html = escapeHtml(raw);

      html = html.replace(/`([^`\n]+)`/g, '<code style="background:#f5f5f5;padding:2px 6px;border-radius:3px;font-family:monospace;font-size:13px;color:#d63384;">$1</code>');
      html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#ff5e62;text-decoration:none;" onmouseover="this.style.textDecoration=\'underline\'" onmouseout="this.style.textDecoration=\'none\'">$1</a>');
      html = html.replace(/\*\*([^*]+)\*\*/g, '<strong style="font-weight:600;">$1</strong>');
      html = html.replace(/\*([^*\n]+)\*/g, '<em style="font-style:italic;">$1</em>');

      return html;
    }

    function tableAlignStyle(align) {
      if (align === 'center') return 'text-align:center;';
      if (align === 'right') return 'text-align:right;';
      return 'text-align:left;';
    }

    const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
    const htmlParts = [];
    let i = 0;
    let inUnorderedList = false;
    let inOrderedList = false;

    function closeLists() {
      if (inUnorderedList) {
        htmlParts.push('</ul>');
        inUnorderedList = false;
      }
      if (inOrderedList) {
        htmlParts.push('</ol>');
        inOrderedList = false;
      }
    }

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        closeLists();
        htmlParts.push('<div style="height:8px;"></div>');
        i += 1;
        continue;
      }

      const codeStart = trimmed.match(/^```([a-zA-Z0-9_-]+)?\s*$/);
      if (codeStart) {
        closeLists();
        const codeLines = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i += 1;
        }
        if (i < lines.length) i += 1;

        htmlParts.push(
          `<pre style="background:#f8f9fa;border:1px solid #e0e0e0;border-radius:8px;padding:12px;margin:10px 0;overflow-x:auto;font-family:monospace;font-size:13px;line-height:1.5;"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`
        );
        continue;
      }

      const isPotentialTableHeader = line.includes('|') && parseTableCells(line).length >= 2;
      if (isPotentialTableHeader && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        closeLists();
        const headerCells = parseTableCells(lines[i]);
        const alignCells = parseTableCells(lines[i + 1]);
        const colCount = headerCells.length;
        const aligns = new Array(colCount).fill('left').map((_, idx) => {
          const alignCell = (alignCells[idx] || '').trim();
          if (/^:-+:$/.test(alignCell)) return 'center';
          if (/^-+:$/.test(alignCell)) return 'right';
          return 'left';
        });

        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && parseTableCells(lines[i]).length > 0) {
          rows.push(parseTableCells(lines[i]));
          i += 1;
        }

        let tableHtml = '<div style="margin:12px 0;overflow-x:auto;border:1px solid #e6e6e6;border-radius:8px;background:#fff;">';
        tableHtml += '<table style="border-collapse:collapse;width:100%;min-width:max-content;font-size:13px;line-height:1.5;">';
        tableHtml += '<thead><tr>';
        headerCells.forEach((cell, idx) => {
          tableHtml += `<th style="border-bottom:1px solid #e6e6e6;padding:8px 12px;background:#fff5f5;font-weight:600;white-space:nowrap;${tableAlignStyle(aligns[idx])}">${renderInline(cell)}</th>`;
        });
        tableHtml += '</tr></thead><tbody>';

        rows.forEach((row, rowIdx) => {
          tableHtml += `<tr style="background:${rowIdx % 2 === 0 ? '#fff' : '#fcfcfc'};">`;
          for (let colIdx = 0; colIdx < colCount; colIdx += 1) {
            const cell = row[colIdx] || '';
            tableHtml += `<td style="border-top:1px solid #f0f0f0;padding:8px 12px;vertical-align:top;${tableAlignStyle(aligns[colIdx])}">${renderInline(cell)}</td>`;
          }
          tableHtml += '</tr>';
        });

        tableHtml += '</tbody></table></div>';
        htmlParts.push(tableHtml);
        continue;
      }

      const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
      if (heading) {
        closeLists();
        const level = heading[1].length;
        const content = renderInline(heading[2]);
        if (level === 1) {
          htmlParts.push(`<h1 style="font-size:20px;font-weight:600;margin:16px 0 10px 0;color:#333;">${content}</h1>`);
        } else if (level === 2) {
          htmlParts.push(`<h2 style="font-size:18px;font-weight:600;margin:14px 0 8px 0;color:#333;">${content}</h2>`);
        } else {
          htmlParts.push(`<h3 style="font-size:16px;font-weight:600;margin:12px 0 8px 0;color:#333;">${content}</h3>`);
        }
        i += 1;
        continue;
      }

      if (/^>\s?/.test(trimmed)) {
        closeLists();
        const quoteLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i += 1;
        }
        htmlParts.push(`<blockquote style="border-left:4px solid #ff5e62;margin:8px 0;padding:8px 16px;background:#fff5f5;font-style:italic;">${quoteLines.map(renderInline).join('<br>')}</blockquote>`);
        continue;
      }

      const orderedItem = line.match(/^\s*\d+\.\s+(.+)$/);
      if (orderedItem) {
        if (inUnorderedList) {
          htmlParts.push('</ul>');
          inUnorderedList = false;
        }
        if (!inOrderedList) {
          htmlParts.push('<ol style="margin:8px 0;padding-left:20px;">');
          inOrderedList = true;
        }
        htmlParts.push(`<li style="margin:4px 0;">${renderInline(orderedItem[1])}</li>`);
        i += 1;
        continue;
      }

      const unorderedItem = line.match(/^\s*[-*+]\s+(.+)$/);
      if (unorderedItem) {
        if (inOrderedList) {
          htmlParts.push('</ol>');
          inOrderedList = false;
        }
        if (!inUnorderedList) {
          htmlParts.push('<ul style="margin:8px 0;padding-left:20px;">');
          inUnorderedList = true;
        }
        htmlParts.push(`<li style="margin:4px 0;">${renderInline(unorderedItem[1])}</li>`);
        i += 1;
        continue;
      }

      closeLists();
      htmlParts.push(`<p style="margin:0 0 8px 0;">${renderInline(trimmed)}</p>`);
      i += 1;
    }

    closeLists();
    return htmlParts.join('');
  }

  // 添加消息到UI
  function appendMessage(sender, text, isLoading = false) {
    const msgDiv = document.createElement('div');
    msgDiv.style.cssText = `
      display: flex;
      ${sender === 'user' ? 'justify-content: flex-end;' : 'justify-content: flex-start;'}
    `;
    
    const bubble = document.createElement('div');
    bubble.style.cssText = `
      max-width: 75%;
      padding: 12px 16px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.6;
      word-wrap: break-word;
      ${sender === 'user'
        ? 'background: linear-gradient(135deg, #ff5e62 0%, #ff9966 100%); color: #fff;'
        : 'background: #fff; color: #333; border: 1px solid #e0e0e0; box-shadow: 0 2px 4px rgba(0,0,0,0.05);'}
      ${isLoading ? 'animation: pulse 1.5s ease-in-out infinite;' : ''}
    `;
    
    if (isLoading) {
      bubble.innerHTML = '<span>思考中...</span>';
      const style = document.createElement('style');
      style.textContent = `
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `;
      document.head.appendChild(style);
    } else {
      if (sender === 'user') {
        // 用户消息保持简单格式
        bubble.textContent = text;
      } else {
        // AI 消息使用完整的 Markdown 渲染
        bubble.innerHTML = renderMarkdown(text);
      }
    }
    
    msgDiv.appendChild(bubble);
    msgList.appendChild(msgDiv);
    msgList.scrollTop = msgList.scrollHeight;
    
    return msgDiv;
  }

  // 获取页面摘要
  async function getPageSummary() {
    if (pageContext) return pageContext;
    
    const loadingMsg = appendMessage('assistant', '', true);
    
    try {
      const pageText = document.body.innerText.substring(0, 8000);
      const config = await getConfig();
      
      if (!config.apiKey) {
        loadingMsg.remove();
        appendMessage('assistant', '⚠️ 请先在设置页面配置 API Key');
        return '';
      }

      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: {
          ...window.WebChatConfig.buildAuthHeaders(config.apiKey, config.apiEndpoint),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(window.WebChatConfig.buildRequestBody({
          apiMode: config.apiMode,
          model: config.model,
          messages: [
            {
              role: 'system',
              content: config.summaryPrompt
            },
            {
              role: 'user',
              content: `请总结以下页面内容：\n\n${pageText}`
            }
          ],
          temperature: 0.7
        }))
      });

      const data = await window.WebChatConfig.parseJsonResponse(response);
      loadingMsg.remove();
      
      if (data.error) {
        appendMessage('assistant', `❌ API错误: ${data.error.message}`);
        return '';
      }
      
      const summary = window.WebChatConfig.extractTextFromResponse(data, config.apiMode) || '无法生成摘要';
      pageContext = summary;
      appendMessage('assistant', `📄 页面摘要：\n\n${summary}\n\n有什么问题想问我吗？`);
      
      currentSession.push({
        role: 'assistant',
        content: `页面摘要：${summary}`
      });
      
      return summary;
    } catch (error) {
      loadingMsg.remove();
      appendMessage('assistant', `❌ 错误: ${error.message}`);
      return '';
    }
  }

  // 节流流式渲染，降低 Markdown 全量重渲染频率
  function createStreamRenderer(targetBubble) {
    let latestContent = '';
    let renderTimer = null;

    const render = () => {
      renderTimer = null;
      if (!targetBubble || !targetBubble.isConnected) return;
      targetBubble.innerHTML = renderMarkdown(latestContent);
      msgList.scrollTop = msgList.scrollHeight;
    };

    return {
      push(content) {
        latestContent = content;
        if (renderTimer !== null) return;
        renderTimer = setTimeout(render, 50);
      },
      flush(content) {
        latestContent = content;
        if (renderTimer !== null) {
          clearTimeout(renderTimer);
          renderTimer = null;
        }
        render();
      },
      cancel() {
        if (renderTimer !== null) {
          clearTimeout(renderTimer);
          renderTimer = null;
        }
      }
    };
  }

  async function requestNonStreamReply(config, messages) {
    const response = await fetch(config.apiEndpoint, {
      method: 'POST',
      headers: {
        ...window.WebChatConfig.buildAuthHeaders(config.apiKey, config.apiEndpoint),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(window.WebChatConfig.buildRequestBody({
        apiMode: config.apiMode,
        model: config.model,
        messages,
        temperature: 0.7
      }))
    });

    const data = await window.WebChatConfig.parseJsonResponse(response);
    if (!response.ok) {
      throw new Error(data.error?.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    if (data.error) {
      throw new Error(data.error.message);
    }
    return window.WebChatConfig.extractTextFromResponse(data, config.apiMode) || '';
  }

  // 发送消息（支持流式开关、缓存、上下文管理）
  async function sendMessage(userMsg) {
    if (isProcessing || !userMsg.trim()) return;

    isProcessing = true;
    appendMessage('user', userMsg);
    currentSession.push({ role: 'user', content: userMsg });

    try {
      const config = await getConfig();

      if (!config.apiKey) {
        appendMessage('assistant', '⚠️ 请先在设置页面配置 API Key');
        isProcessing = false;
        return;
      }

      // 1. 检查缓存
      const pageUrl = window.location.href;
      const cachedResponse = await cacheManager.get(pageUrl, userMsg).catch(() => null);

      if (cachedResponse) {
        console.log('✅ 使用缓存响应');
        appendMessage('assistant', cachedResponse + '\n\n💾 [来自缓存]');
        currentSession.push({ role: 'assistant', content: cachedResponse });
        isProcessing = false;
        return;
      }

      const systemPrompt = config.chatPrompt.replace('{summary}', pageContext || '暂无');

      // 2. 使用上下文管理器优化消息历史
      const optimizedSession = await contextManager.getOptimizedMessages(
        currentSession,
        systemPrompt,
        config,
        currentSession.length > 6 // 消息超过6条时启用摘要
      );

      const messages = [
        {
          role: 'system',
          content: systemPrompt
        },
        ...optimizedSession
      ];

      console.log(`📊 上下文优化: ${currentSession.length} -> ${optimizedSession.length} 条消息`);

      // 3. 非流式模式：等待完整结果后一次性显示
      if (!config.enableStream) {
        const loadingMsg = appendMessage('assistant', '', true);
        try {
          const aiReply = await requestNonStreamReply(config, messages);
          loadingMsg.remove();

          const finalReply = (aiReply || '').trim() || '抱歉，我暂时无法回答';
          appendMessage('assistant', finalReply);
          currentSession.push({ role: 'assistant', content: finalReply });

          await cacheManager.set(pageUrl, userMsg, finalReply).catch(err => {
            console.warn('缓存保存失败:', err);
          });
        } catch (error) {
          loadingMsg.remove();
          appendMessage('assistant', `❌ 错误: ${error.message}`);
        }

        isProcessing = false;
        return;
      }

      // 4. 流式模式：节流渲染，降低卡顿
      const streamingMsgDiv = document.createElement('div');
      streamingMsgDiv.style.cssText = 'display: flex; justify-content: flex-start;';

      const streamingBubble = document.createElement('div');
      streamingBubble.style.cssText = `
        max-width: 75%;
        padding: 12px 16px;
        border-radius: 12px;
        font-size: 14px;
        line-height: 1.6;
        word-wrap: break-word;
        background: #fff;
        color: #333;
        border: 1px solid #e0e0e0;
        box-shadow: 0 2px 4px rgba(0,0,0,0.05);
      `;
      streamingBubble.innerHTML = '<span style="opacity:0.5;">正在思考...</span>';

      streamingMsgDiv.appendChild(streamingBubble);
      msgList.appendChild(streamingMsgDiv);
      msgList.scrollTop = msgList.scrollHeight;

      const streamRenderer = createStreamRenderer(streamingBubble);
      await streamHandler.sendStreamRequest(
        config,
        messages,
        (_chunk, fullContent) => {
          streamRenderer.push(fullContent);
        },
        async (finalContent) => {
          const finalReply = (finalContent || '').trim() || '抱歉，我暂时无法回答';
          streamRenderer.flush(finalReply);
          currentSession.push({ role: 'assistant', content: finalReply });

          await cacheManager.set(pageUrl, userMsg, finalReply).catch(err => {
            console.warn('缓存保存失败:', err);
          });

          isProcessing = false;
        },
        (error) => {
          console.error('❌ 流式响应错误:', error);
          streamRenderer.cancel();
          if (streamingMsgDiv) streamingMsgDiv.remove();
          appendMessage('assistant', `❌ 错误: ${error.message}`);
          isProcessing = false;
        }
      );
    } catch (error) {
      appendMessage('assistant', `❌ 错误: ${error.message}`);
      isProcessing = false;
    }
  }

  // 生成对话标题
  async function generateTitle(session) {
    try {
      const config = await getConfig();
      const summary = session.slice(0, 4).map(m => m.content).join('\n').substring(0, 500);

      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: {
          ...window.WebChatConfig.buildAuthHeaders(config.apiKey, config.apiEndpoint),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(window.WebChatConfig.buildRequestBody({
          apiMode: config.apiMode,
          model: config.model,
          messages: [
            {
              role: 'system',
              content: '请为以下对话生成一个简短的中文标题，控制在15字以内，只返回标题文本。'
            },
            {
              role: 'user',
              content: summary
            }
          ],
          temperature: 0.5
        }))
      });

      const data = await window.WebChatConfig.parseJsonResponse(response);
      return window.WebChatConfig.extractTextFromResponse(data, config.apiMode)?.trim() || `对话 ${new Date().toLocaleString()}`;
    } catch (error) {
      return `对话 ${new Date().toLocaleString()}`;
    }
  }

  // 生成对话梗概
  async function generateSummary(session) {
    try {
      const config = await getConfig();
      const content = session.map(m => `${m.role === 'user' ? '用户' : 'AI'}：${m.content}`).join('\n').substring(0, 2000);

      const response = await fetch(config.apiEndpoint, {
        method: 'POST',
        headers: {
          ...window.WebChatConfig.buildAuthHeaders(config.apiKey, config.apiEndpoint),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(window.WebChatConfig.buildRequestBody({
          apiMode: config.apiMode,
          model: config.model,
          messages: [
            {
              role: 'system',
              content: '请为以下对话生成一个简洁的内容梗概，控制在80字以内，概括对话的主要内容和关键信息。'
            },
            {
              role: 'user',
              content: content
            }
          ],
          temperature: 0.5
        }))
      });

      const data = await window.WebChatConfig.parseJsonResponse(response);
      return window.WebChatConfig.extractTextFromResponse(data, config.apiMode)?.trim() || '暂无梗概';
    } catch (error) {
      return '暂无梗概';
    }
  }

  // 归档对话
  async function archiveSession() {
    if (currentSession.length === 0) return;

    // 并行生成标题和梗概
    const [title, summary] = await Promise.all([
      generateTitle(currentSession),
      generateSummary(currentSession)
    ]);

    chrome.storage.local.get(['ai_chat_history'], (result) => {
      const history = result.ai_chat_history || [];
      history.unshift({
        title,
        summary,
        timestamp: Date.now(),
        messages: currentSession,
        url: window.location.href
      });

      // 只保留最近50条
      if (history.length > 50) {
        history.length = 50;
      }

      chrome.storage.local.set({ ai_chat_history: history });
    });

    currentSession = [];
  }

  // 显示历史对话
  function showHistory() {
    chrome.storage.local.get(['ai_chat_history'], (result) => {
      const history = result.ai_chat_history || [];

      const modal = document.createElement('div');
      Object.assign(modal.style, {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '700px',
        maxHeight: '80vh',
        background: '#fff',
        border: '1px solid #e0e0e0',
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        zIndex: '2147483647',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      });

      const modalHeader = document.createElement('div');
      modalHeader.style.cssText = `
        padding: 16px;
        background: linear-gradient(135deg, #ff5e62 0%, #ff9966 100%);
        color: #fff;
        font-weight: 600;
        font-size: 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      `;
      modalHeader.innerHTML = `
        <span>📚 历史对话 (${history.length})</span>
        <button id="closeModal" style="background:none;border:none;color:#fff;cursor:pointer;font-size:18px;padding:4px 8px;">✕</button>
      `;
      modal.appendChild(modalHeader);

      const historyList = document.createElement('div');
      historyList.style.cssText = 'flex:1;overflow-y:auto;padding:16px;';

      if (history.length === 0) {
        historyList.innerHTML = '<div style="text-align:center;color:#999;padding:40px 20px;">暂无历史对话</div>';
      } else {
        history.forEach((item, index) => {
          const itemDiv = document.createElement('div');
          itemDiv.style.cssText = `
            padding: 16px;
            margin-bottom: 12px;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            transition: all 0.2s;
            background: #fff;
          `;

          // 标题和时间
          const headerDiv = document.createElement('div');
          headerDiv.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;';
          headerDiv.innerHTML = `
            <div style="font-weight:600;color:#333;font-size:15px;">${item.title}</div>
            <div style="font-size:12px;color:#999;">${new Date(item.timestamp).toLocaleString()}</div>
          `;
          itemDiv.appendChild(headerDiv);

          // 梗概
          const summaryDiv = document.createElement('div');
          summaryDiv.style.cssText = 'font-size:13px;color:#666;line-height:1.6;margin-bottom:8px;';
          summaryDiv.textContent = item.summary || '暂无梗概';
          itemDiv.appendChild(summaryDiv);

          // 元信息
          const metaDiv = document.createElement('div');
          metaDiv.style.cssText = 'font-size:12px;color:#999;margin-bottom:12px;';
          metaDiv.innerHTML = `
            <span>💬 ${item.messages?.length || 0} 条消息</span>
            <span style="margin-left:12px;">🔗 <a href="${item.url}" target="_blank" style="color:#ff5e62;text-decoration:none;" onmouseover="this.style.textDecoration='underline'" onmouseout="this.style.textDecoration='none'">${new URL(item.url).hostname}</a></span>
          `;
          itemDiv.appendChild(metaDiv);

          // 展开的对话内容区域（默认隐藏）
          const detailDiv = document.createElement('div');
          detailDiv.id = `detail-${index}`;
          detailDiv.style.cssText = 'display:none;margin-top:12px;padding-top:12px;border-top:1px solid #e0e0e0;max-height:300px;overflow-y:auto;';
          itemDiv.appendChild(detailDiv);

          // 按钮组
          const btnGroup = document.createElement('div');
          btnGroup.style.cssText = 'display:flex;gap:8px;margin-top:12px;';

          // 展开/收起按钮
          const expandBtn = document.createElement('button');
          expandBtn.textContent = '📖 查看对话';
          expandBtn.style.cssText = `
            flex:1;
            padding:8px 16px;
            background:#f8f9fa;
            border:1px solid #e0e0e0;
            border-radius:6px;
            cursor:pointer;
            font-size:13px;
            font-weight:600;
            color:#333;
            transition:all 0.2s;
          `;
          expandBtn.addEventListener('mouseenter', () => {
            expandBtn.style.background = '#fff5f5';
            expandBtn.style.borderColor = '#ff5e62';
          });
          expandBtn.addEventListener('mouseleave', () => {
            expandBtn.style.background = '#f8f9fa';
            expandBtn.style.borderColor = '#e0e0e0';
          });

          let isExpanded = false;
          expandBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            isExpanded = !isExpanded;

            if (isExpanded) {
              // 展开：显示完整对话
              detailDiv.style.display = 'block';
              detailDiv.innerHTML = '';

              item.messages.forEach(m => {
                const msgDiv = document.createElement('div');
                msgDiv.style.cssText = `
                  margin-bottom:12px;
                  padding:10px 12px;
                  border-radius:8px;
                  font-size:13px;
                  line-height:1.6;
                  ${m.role === 'user'
                    ? 'background:linear-gradient(135deg, #ff5e62 0%, #ff9966 100%);color:#fff;margin-left:60px;'
                    : 'background:#f8f9fa;color:#333;margin-right:60px;border:1px solid #e0e0e0;'}
                `;
                msgDiv.innerHTML = `
                  <div style="font-weight:600;margin-bottom:4px;font-size:12px;opacity:0.8;">${m.role === 'user' ? '👤 用户' : '🤖 AI'}</div>
                  <div>${m.role === 'user' ? m.content : renderMarkdown(m.content)}</div>
                `;
                detailDiv.appendChild(msgDiv);
              });

              expandBtn.textContent = '📕 收起对话';
            } else {
              // 收起
              detailDiv.style.display = 'none';
              expandBtn.textContent = '📖 查看对话';
            }
          });

          // 加载到聊天框按钮
          const loadBtn = document.createElement('button');
          loadBtn.textContent = '💬 加载到聊天框';
          loadBtn.style.cssText = `
            flex:1;
            padding:8px 16px;
            background:linear-gradient(135deg, #ff5e62 0%, #ff9966 100%);
            border:none;
            border-radius:6px;
            cursor:pointer;
            font-size:13px;
            font-weight:600;
            color:#fff;
            transition:all 0.2s;
          `;
          loadBtn.addEventListener('mouseenter', () => {
            loadBtn.style.opacity = '0.9';
          });
          loadBtn.addEventListener('mouseleave', () => {
            loadBtn.style.opacity = '1';
          });
          loadBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            msgList.innerHTML = '';
            item.messages.forEach(m => {
              appendMessage(m.role === 'user' ? 'user' : 'assistant', m.content);
            });
            currentSession = [...item.messages];
            pageContext = ''; // 清空页面上下文，使用历史对话的上下文
            modal.remove();
          });

          // 复制为 Markdown 按钮
          const copyMdBtn = document.createElement('button');
          copyMdBtn.textContent = '📋 复制 Markdown';
          copyMdBtn.style.cssText = `
            flex:1;
            padding:8px 16px;
            background:#f8f9fa;
            border:1px solid #e0e0e0;
            border-radius:6px;
            cursor:pointer;
            font-size:13px;
            font-weight:600;
            color:#333;
            transition:all 0.2s;
          `;
          copyMdBtn.addEventListener('mouseenter', () => {
            copyMdBtn.style.background = '#fff5f5';
            copyMdBtn.style.borderColor = '#ff5e62';
          });
          copyMdBtn.addEventListener('mouseleave', () => {
            copyMdBtn.style.background = '#f8f9fa';
            copyMdBtn.style.borderColor = '#e0e0e0';
          });
          copyMdBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            
            // 生成 Markdown 格式的对话内容
            let markdown = `# ${item.title}\n\n`;
            markdown += `> 时间：${new Date(item.timestamp).toLocaleString()}\n`;
            markdown += `> 来源：${item.url}\n\n`;
            markdown += `---\n\n`;
            
            item.messages.forEach((m, idx) => {
              if (m.role === 'user') {
                markdown += `## 👤 用户\n\n${m.content}\n\n`;
              } else {
                markdown += `## 🤖 AI 助手\n\n${m.content}\n\n`;
              }
              
              if (idx < item.messages.length - 1) {
                markdown += `---\n\n`;
              }
            });
            
            // 复制到剪贴板
            try {
              await navigator.clipboard.writeText(markdown);
              const originalText = copyMdBtn.textContent;
              copyMdBtn.textContent = '✅ 已复制';
              copyMdBtn.style.background = '#d4edda';
              copyMdBtn.style.borderColor = '#c3e6cb';
              copyMdBtn.style.color = '#155724';
              
              setTimeout(() => {
                copyMdBtn.textContent = originalText;
                copyMdBtn.style.background = '#f8f9fa';
                copyMdBtn.style.borderColor = '#e0e0e0';
                copyMdBtn.style.color = '#333';
              }, 2000);
            } catch (err) {
              console.error('复制失败:', err);
              copyMdBtn.textContent = '❌ 复制失败';
              setTimeout(() => {
                copyMdBtn.textContent = '📋 复制 Markdown';
              }, 2000);
            }
          });

          btnGroup.appendChild(expandBtn);
          btnGroup.appendChild(loadBtn);
          btnGroup.appendChild(copyMdBtn);
          itemDiv.appendChild(btnGroup);

          // 悬停效果
          itemDiv.addEventListener('mouseenter', () => {
            itemDiv.style.background = '#fff5f5';
            itemDiv.style.borderColor = '#ff5e62';
            itemDiv.style.boxShadow = '0 2px 8px rgba(255,94,98,0.15)';
          });

          itemDiv.addEventListener('mouseleave', () => {
            itemDiv.style.background = '#fff';
            itemDiv.style.borderColor = '#e0e0e0';
            itemDiv.style.boxShadow = 'none';
          });

          historyList.appendChild(itemDiv);
        });
      }

      modal.appendChild(historyList);
      document.body.appendChild(modal);

      modal.querySelector('#closeModal').onclick = () => modal.remove();
    });
  }

  // 显示主题设置
  function showThemeSettings() {
    const modal = document.createElement('div');
    Object.assign(modal.style, {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '500px',
      background: '#fff',
      border: '1px solid #e0e0e0',
      borderRadius: '12px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
      zIndex: '2147483647',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    });

    const modalHeader = document.createElement('div');
    modalHeader.style.cssText = `
      padding: 16px;
      background: linear-gradient(135deg, #ff5e62 0%, #ff9966 100%);
      color: #fff;
      font-weight: 600;
      font-size: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    `;
    modalHeader.innerHTML = `
      <span>🎨 主题设置</span>
      <button id="closeThemeModal" style="background:none;border:none;color:#fff;cursor:pointer;font-size:18px;padding:4px 8px;">✕</button>
    `;
    modal.appendChild(modalHeader);

    const themeContent = document.createElement('div');
    themeContent.style.cssText = 'padding:24px;';

    // 预设主题
    const themes = [
      { name: '默认渐变', gradient: 'linear-gradient(135deg, #ff5e62 0%, #ff9966 100%)', primary: '#ff5e62' },
      { name: '蓝色海洋', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', primary: '#667eea' },
      { name: '绿色森林', gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', primary: '#11998e' },
      { name: '紫色梦幻', gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', primary: '#a8edea' },
      { name: '橙色日落', gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', primary: '#f093fb' },
      { name: '深邃夜空', gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', primary: '#4facfe' }
    ];

    themeContent.innerHTML = '<div style="margin-bottom:20px;font-size:14px;color:#666;">选择一个主题应用到聊天框</div>';

    const themeGrid = document.createElement('div');
    themeGrid.style.cssText = 'display:grid;grid-template-columns:repeat(2,1fr);gap:12px;';

    themes.forEach(theme => {
      const themeCard = document.createElement('div');
      themeCard.style.cssText = `
        padding:16px;
        border:2px solid #e0e0e0;
        border-radius:8px;
        cursor:pointer;
        transition:all 0.2s;
        text-align:center;
      `;

      const preview = document.createElement('div');
      preview.style.cssText = `
        height:60px;
        background:${theme.gradient};
        border-radius:6px;
        margin-bottom:8px;
      `;

      const name = document.createElement('div');
      name.style.cssText = 'font-size:13px;font-weight:600;color:#333;';
      name.textContent = theme.name;

      themeCard.appendChild(preview);
      themeCard.appendChild(name);

      themeCard.addEventListener('mouseenter', () => {
        themeCard.style.borderColor = theme.primary;
        themeCard.style.boxShadow = `0 2px 8px ${theme.primary}40`;
      });

      themeCard.addEventListener('mouseleave', () => {
        themeCard.style.borderColor = '#e0e0e0';
        themeCard.style.boxShadow = 'none';
      });

      themeCard.addEventListener('click', () => {
        // 应用主题
        header.style.background = theme.gradient;
        
        // 保存主题到存储
        chrome.storage.sync.get(['ai_cfg'], (result) => {
          const cfg = result.ai_cfg || {};
          cfg.theme = theme;
          chrome.storage.sync.set({ ai_cfg: cfg });
        });

        modal.remove();
      });

      themeGrid.appendChild(themeCard);
    });

    themeContent.appendChild(themeGrid);
    modal.appendChild(themeContent);
    document.body.appendChild(modal);

    modal.querySelector('#closeThemeModal').onclick = () => modal.remove();
  }

  // 显示设置面板
  async function showSettings() {
    const config = await getConfig();
    
    const modal = document.createElement('div');
    Object.assign(modal.style, {
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '980px',
      maxHeight: '85vh',
      background: 'rgba(255,250,245,0.94)',
      border: '1px solid rgba(255,255,255,0.65)',
      borderRadius: '24px',
      boxShadow: '0 24px 70px rgba(57,33,18,0.22)',
      backdropFilter: 'blur(18px)',
      zIndex: '2147483647',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    });

    const modalHeader = document.createElement('div');
    modalHeader.style.cssText = `
      padding: 18px 22px;
      background: linear-gradient(135deg, #da6238 0%, #ef8a54 100%);
      color: #fff;
      font-weight: 700;
      font-size: 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    `;
    modalHeader.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:4px;">
        <span>⚙️ 设置控制台</span>
        <span style="font-size:12px;font-weight:400;opacity:0.84;">连接、模型、体验与提示词在同一工作区内切换管理</span>
      </div>
      <button id="closeSettingsModal" style="background:none;border:none;color:#fff;cursor:pointer;font-size:18px;padding:6px 10px;border-radius:10px;">✕</button>
    `;
    modal.appendChild(modalHeader);

    const settingsContent = document.createElement('div');
    settingsContent.style.cssText = 'flex:1;overflow-y:auto;padding:22px;';

    settingsContent.innerHTML = `
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:18px;">
        <button type="button" class="settings-tab-btn active" data-tab="connection" style="padding:12px 16px;border:none;border-radius:16px;background:linear-gradient(135deg, #da6238 0%, #ef8a54 100%);color:#fff;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 10px 24px rgba(217,91,50,0.28);">连接</button>
        <button type="button" class="settings-tab-btn" data-tab="model" style="padding:12px 16px;border:1px solid transparent;border-radius:16px;background:rgba(255,255,255,0.7);color:#5f4d42;font-size:13px;font-weight:700;cursor:pointer;">模型</button>
        <button type="button" class="settings-tab-btn" data-tab="experience" style="padding:12px 16px;border:1px solid transparent;border-radius:16px;background:rgba(255,255,255,0.7);color:#5f4d42;font-size:13px;font-weight:700;cursor:pointer;">体验</button>
        <button type="button" class="settings-tab-btn" data-tab="prompts" style="padding:12px 16px;border:1px solid transparent;border-radius:16px;background:rgba(255,255,255,0.7);color:#5f4d42;font-size:13px;font-weight:700;cursor:pointer;">提示词</button>
      </div>

      <div class="settings-tab-panel active" data-panel="connection">
        <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:18px;">
          <div style="padding:22px;border-radius:22px;background:#fff;border:1px solid rgba(61,44,33,0.12);box-shadow:0 12px 32px rgba(57,33,18,0.08);">
            <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:18px;">
              <div>
                <div style="font-size:17px;font-weight:700;color:#23160f;">API 认证</div>
                <div style="margin-top:6px;color:#8e7c70;font-size:12px;line-height:1.6;">配置访问凭证和请求入口，连接类信息集中管理。</div>
              </div>
              <div style="min-width:44px;height:44px;border-radius:14px;background:rgba(217,91,50,0.1);display:flex;align-items:center;justify-content:center;color:#b8431d;font-size:18px;">🔐</div>
            </div>

            <div style="display:grid;gap:16px;">
              <div>
                <label style="display:block;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">API Key *</label>
                <input type="password" id="settingsApiKey" value="${config.apiKey || ''}" placeholder="请输入您的 API Key" style="width:100%;padding:13px 15px;border:1px solid rgba(61,44,33,0.12);border-radius:14px;font-size:14px;font-family:inherit;background:#fff;color:#23160f;">
                <div style="color:#8e7c70;font-size:12px;margin-top:6px;line-height:1.6;">API Key 将安全地存储在本地浏览器存储中。</div>
              </div>

              <div style="display:grid;grid-template-columns:220px 1fr;gap:12px;">
                <div>
                  <label style="display:block;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">接口方式</label>
                  <select id="settingsApiMode" style="width:100%;padding:13px 15px;border:1px solid rgba(61,44,33,0.12);border-radius:14px;font-size:14px;font-family:inherit;background:#fff;color:#23160f;">
                    <option value="chat_completions" ${config.apiMode === 'responses' ? '' : 'selected'}>Chat Completions</option>
                    <option value="responses" ${config.apiMode === 'responses' ? 'selected' : ''}>Responses</option>
                  </select>
                </div>
                <div>
                  <label style="display:block;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">基础地址</label>
                  <input type="text" id="settingsEndpoint" value="${config.apiBaseUrl || config.apiEndpoint || 'https://api.agentify.top/v1'}" placeholder="https://api.agentify.top/v1" style="width:100%;padding:13px 15px;border:1px solid rgba(61,44,33,0.12);border-radius:14px;font-size:14px;font-family:inherit;background:#fff;color:#23160f;">
                </div>
              </div>

              <div style="color:#8e7c70;font-size:12px;line-height:1.6;">若只填写到域名或 /v1，将按接口方式自动补全。</div>
              <div id="settingsEndpointPreview" style="padding:12px 14px;border-radius:14px;background:#fff7f4;border:1px solid #ffd6c7;color:#8a4b35;font-size:12px;line-height:1.65;word-break:break-all;">实际请求地址：-</div>
            </div>
          </div>

          <div style="padding:22px;border-radius:22px;background:#fff;border:1px solid rgba(61,44,33,0.12);box-shadow:0 12px 32px rgba(57,33,18,0.08);">
            <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:18px;">
              <div>
                <div style="font-size:17px;font-weight:700;color:#23160f;">连接说明</div>
                <div style="margin-top:6px;color:#8e7c70;font-size:12px;line-height:1.6;">快速确认当前接口策略，减少地址格式错误。</div>
              </div>
              <div style="min-width:44px;height:44px;border-radius:14px;background:rgba(217,91,50,0.1);display:flex;align-items:center;justify-content:center;color:#b8431d;font-size:18px;">🧭</div>
            </div>

            <div style="display:grid;gap:14px;">
              <div style="padding:14px 16px;border-radius:16px;border:1px solid rgba(61,44,33,0.12);background:linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(250,245,241,0.95) 100%);">
                <div style="font-size:14px;font-weight:700;color:#23160f;margin-bottom:4px;">自动补全规则</div>
                <div style="color:#8e7c70;font-size:12px;line-height:1.6;">输入域名或 \`/v1\` 时，会按接口方式自动补全为完整请求地址。</div>
              </div>
              <div style="padding:14px 16px;border-radius:16px;border:1px solid rgba(61,44,33,0.12);background:linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(250,245,241,0.95) 100%);">
                <div style="font-size:14px;font-weight:700;color:#23160f;margin-bottom:4px;">Azure OpenAI</div>
                <div style="color:#8e7c70;font-size:12px;line-height:1.6;">若使用 Azure 域名，会保留 deployment 路径，并自动补足缺失尾段和 \`api-version\`。</div>
              </div>
              <button id="quickSettingsConnectionTest" type="button" style="padding:12px 16px;border-radius:14px;background:rgba(217,91,50,0.1);color:#b8431d;border:1px solid rgba(217,91,50,0.18);font-size:14px;font-weight:700;cursor:pointer;">⚡ 快速测试当前连接</button>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-tab-panel" data-panel="model" style="display:none;">
        <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:18px;">
          <div style="padding:22px;border-radius:22px;background:#fff;border:1px solid rgba(61,44,33,0.12);box-shadow:0 12px 32px rgba(57,33,18,0.08);">
            <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:18px;">
              <div>
                <div style="font-size:17px;font-weight:700;color:#23160f;">模型选择</div>
                <div style="margin-top:6px;color:#8e7c70;font-size:12px;line-height:1.6;">手动输入、远程拉取和快捷预设整合在同一区域。</div>
              </div>
              <div style="min-width:44px;height:44px;border-radius:14px;background:rgba(217,91,50,0.1);display:flex;align-items:center;justify-content:center;color:#b8431d;font-size:18px;">🧠</div>
            </div>

            <div style="display:grid;gap:16px;">
              <div>
                <label style="display:block;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">模型 ID</label>
                <div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;">
                  <input type="text" id="settingsModel" list="settingsModelSuggestions" value="${config.model || 'openai/gpt-oss-120b'}" placeholder="openai/gpt-oss-120b" style="width:100%;padding:13px 15px;border:1px solid rgba(61,44,33,0.12);border-radius:14px;font-size:14px;font-family:inherit;background:#fff;color:#23160f;">
                  <button id="fetchSettingsModelsBtn" type="button" style="padding:12px 16px;background:rgba(217,91,50,0.1);color:#b8431d;border:1px solid rgba(217,91,50,0.18);border-radius:14px;cursor:pointer;font-size:14px;font-weight:700;">📥 获取模型列表</button>
                </div>
                <datalist id="settingsModelSuggestions"></datalist>
                <div style="color:#8e7c70;font-size:12px;margin-top:6px;line-height:1.6;">支持直接输入模型 ID，也可以从远程接口拉取列表。</div>
              </div>

              <div>
                <label style="display:block;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">远程模型列表</label>
                <select id="settingsModelSelect" style="width:100%;padding:13px 15px;border:1px solid rgba(61,44,33,0.12);border-radius:14px;font-size:14px;font-family:inherit;background:#fff;color:#23160f;" disabled>
                  <option value="">获取后可从这里直接选择模型</option>
                </select>
                <div id="settingsModelFetchStatus" style="color:#8e7c70;font-size:12px;margin-top:6px;line-height:1.6;word-break:break-all;">支持从 OpenAI 兼容接口的 /models 拉取模型列表</div>
              </div>

              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="model-preset-btn" type="button" data-model="openai/gpt-oss-120b" style="padding:8px 12px;background:rgba(61,44,33,0.06);border:1px solid rgba(61,44,33,0.08);border-radius:12px;font-size:12px;cursor:pointer;transition:all 0.2s;">GPT-OSS-120B</button>
                <button class="model-preset-btn" type="button" data-model="gpt-4o-mini" style="padding:8px 12px;background:rgba(61,44,33,0.06);border:1px solid rgba(61,44,33,0.08);border-radius:12px;font-size:12px;cursor:pointer;transition:all 0.2s;">GPT-4o Mini</button>
                <button class="model-preset-btn" type="button" data-model="glm-4.6" style="padding:8px 12px;background:rgba(61,44,33,0.06);border:1px solid rgba(61,44,33,0.08);border-radius:12px;font-size:12px;cursor:pointer;transition:all 0.2s;">GLM-4.6</button>
                <button class="model-preset-btn" type="button" data-model="deepseek-chat" style="padding:8px 12px;background:rgba(61,44,33,0.06);border:1px solid rgba(61,44,33,0.08);border-radius:12px;font-size:12px;cursor:pointer;transition:all 0.2s;">DeepSeek</button>
              </div>
            </div>
          </div>

          <div style="padding:22px;border-radius:22px;background:#fff;border:1px solid rgba(61,44,33,0.12);box-shadow:0 12px 32px rgba(57,33,18,0.08);">
            <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:18px;">
              <div>
                <div style="font-size:17px;font-weight:700;color:#23160f;">操作提示</div>
                <div style="margin-top:6px;color:#8e7c70;font-size:12px;line-height:1.6;">模型操作说明集中放在右侧，减少编辑打断。</div>
              </div>
              <div style="min-width:44px;height:44px;border-radius:14px;background:rgba(217,91,50,0.1);display:flex;align-items:center;justify-content:center;color:#b8431d;font-size:18px;">📦</div>
            </div>

            <div style="display:grid;gap:14px;">
              <div style="padding:14px 16px;border-radius:16px;border:1px solid rgba(61,44,33,0.12);background:linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(250,245,241,0.95) 100%);">
                <div style="font-size:14px;font-weight:700;color:#23160f;margin-bottom:4px;">先配置连接，再拉模型</div>
                <div style="color:#8e7c70;font-size:12px;line-height:1.6;">模型列表会使用当前 API Key、接口方式和基础地址推导出的完整端点。</div>
              </div>
              <div style="padding:14px 16px;border-radius:16px;border:1px solid rgba(61,44,33,0.12);background:linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(250,245,241,0.95) 100%);">
                <div style="font-size:14px;font-weight:700;color:#23160f;margin-bottom:4px;">兼容回退</div>
                <div style="color:#8e7c70;font-size:12px;line-height:1.6;">若服务商不提供 /models，仍可继续手动填写模型 ID，不影响使用。</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-tab-panel" data-panel="experience" style="display:none;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;">
          <div style="padding:22px;border-radius:22px;background:#fff;border:1px solid rgba(61,44,33,0.12);box-shadow:0 12px 32px rgba(57,33,18,0.08);">
            <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:18px;">
              <div>
                <div style="font-size:17px;font-weight:700;color:#23160f;">界面透明度</div>
                <div style="margin-top:6px;color:#8e7c70;font-size:12px;line-height:1.6;">直观调整对话框显示强度。</div>
              </div>
              <div style="min-width:44px;height:44px;border-radius:14px;background:rgba(217,91,50,0.1);display:flex;align-items:center;justify-content:center;color:#b8431d;font-size:18px;">🎚️</div>
            </div>

            <div style="padding:16px;border-radius:18px;background:linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(247,242,237,0.98) 100%);border:1px solid rgba(61,44,33,0.12);">
              <label style="display:block;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">对话框透明度</label>
              <div style="color:#8e7c70;font-size:12px;line-height:1.6;">数值越小越透明，适合边看网页边对话。</div>
              <div style="display:flex;align-items:center;gap:16px;margin-top:14px;">
                <input type="range" id="settingsOpacity" min="50" max="100" value="${config.opacity || 100}" step="5" style="flex:1;height:6px;border-radius:999px;background:linear-gradient(90deg, rgba(217,91,50,0.22) 0%, rgba(217,91,50,0.6) 100%);outline:none;">
                <span id="opacityValue" style="min-width:62px;text-align:center;padding:10px 12px;border-radius:999px;background:rgba(217,91,50,0.1);color:#b8431d;font-size:13px;font-weight:800;">${config.opacity || 100}%</span>
              </div>
            </div>
          </div>

          <div style="padding:22px;border-radius:22px;background:#fff;border:1px solid rgba(61,44,33,0.12);box-shadow:0 12px 32px rgba(57,33,18,0.08);">
            <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:18px;">
              <div>
                <div style="font-size:17px;font-weight:700;color:#23160f;">保存与测试</div>
                <div style="margin-top:6px;color:#8e7c70;font-size:12px;line-height:1.6;">当前弹窗内直接完成配置保存和连通性校验。</div>
              </div>
              <div style="min-width:44px;height:44px;border-radius:14px;background:rgba(217,91,50,0.1);display:flex;align-items:center;justify-content:center;color:#b8431d;font-size:18px;">⚡</div>
            </div>

            <div style="display:grid;gap:12px;">
              <button id="saveSettingsBtn" type="button" style="padding:14px 18px;background:linear-gradient(135deg, #d95b32 0%, #ee8651 100%);color:#fff;border:none;border-radius:14px;cursor:pointer;font-size:14px;font-weight:700;box-shadow:0 12px 24px rgba(217,91,50,0.25);">💾 保存配置</button>
              <button id="testConnectionBtn" type="button" style="padding:14px 18px;background:rgba(61,44,33,0.06);color:#5f4d42;border:1px solid rgba(61,44,33,0.08);border-radius:14px;cursor:pointer;font-size:14px;font-weight:700;">🧪 测试连接</button>
            </div>
          </div>
        </div>
      </div>

      <div class="settings-tab-panel" data-panel="prompts" style="display:none;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;">
          <div style="padding:22px;border-radius:22px;background:#fff;border:1px solid rgba(61,44,33,0.12);box-shadow:0 12px 32px rgba(57,33,18,0.08);">
            <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:18px;">
              <div>
                <div style="font-size:17px;font-weight:700;color:#23160f;">页面摘要提示词</div>
                <div style="margin-top:6px;color:#8e7c70;font-size:12px;line-height:1.6;">控制页面内容总结的结构、语言和输出形式。</div>
              </div>
              <div style="min-width:44px;height:44px;border-radius:14px;background:rgba(217,91,50,0.1);display:flex;align-items:center;justify-content:center;color:#b8431d;font-size:18px;">📝</div>
            </div>

            <div style="display:grid;gap:16px;">
              <div>
                <label style="display:block;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">摘要模板</label>
                <select id="settingsSummaryTemplate" style="width:100%;padding:13px 15px;border:1px solid rgba(61,44,33,0.12);border-radius:14px;font-size:14px;font-family:inherit;background:#fff;color:#23160f;">
                  <option value="default">📝 通用总结（默认）</option>
                  <option value="general">📝 通用总结</option>
                  <option value="technical">💻 技术文档</option>
                  <option value="news">📰 新闻文章</option>
                  <option value="tutorial">📚 教程指南</option>
                  <option value="research">🔬 学术论文</option>
                  <option value="product">🎁 产品介绍</option>
                  <option value="concise">✨ 简洁摘要</option>
                  <option value="detailed">📋 详细分析</option>
                  <option value="custom">✏️ 自定义</option>
                </select>
                <div id="templateDesc" style="margin-top:8px;padding:12px 14px;border-radius:14px;background:rgba(61,44,33,0.045);border:1px solid rgba(61,44,33,0.08);color:#8e7c70;font-size:12px;line-height:1.65;">选择适合的摘要模板，或使用自定义提示词</div>
              </div>

              <div>
                <label style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">
                  <span>摘要提示词</span>
                  <button type="button" id="resetSettingsSummaryBtn" style="padding:8px 12px;background:rgba(61,44,33,0.06);color:#5f4d42;border:1px solid rgba(61,44,33,0.08);border-radius:12px;font-size:12px;font-weight:700;cursor:pointer;">恢复默认</button>
                </label>
                <textarea id="settingsSummaryPrompt" rows="8" style="width:100%;padding:13px 15px;border:1px solid rgba(61,44,33,0.12);border-radius:14px;font-size:13px;font-family:inherit;line-height:1.7;resize:vertical;background:#fff;color:#23160f;" placeholder="用于生成网页内容摘要时的系统指令">${config.summaryPrompt || ''}</textarea>
                <div style="color:#8e7c70;font-size:12px;margin-top:6px;line-height:1.6;">适合定义摘要的深度、格式和输出风格。</div>
              </div>
            </div>
          </div>

          <div style="padding:22px;border-radius:22px;background:#fff;border:1px solid rgba(61,44,33,0.12);box-shadow:0 12px 32px rgba(57,33,18,0.08);">
            <div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:18px;">
              <div>
                <div style="font-size:17px;font-weight:700;color:#23160f;">对话助手提示词</div>
                <div style="margin-top:6px;color:#8e7c70;font-size:12px;line-height:1.6;">定义后续追问时的行为、口吻和上下文使用方式。</div>
              </div>
              <div style="min-width:44px;height:44px;border-radius:14px;background:rgba(217,91,50,0.1);display:flex;align-items:center;justify-content:center;color:#b8431d;font-size:18px;">💬</div>
            </div>

            <div style="display:grid;gap:16px;">
              <div>
                <label style="display:block;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">对话风格</label>
                <select id="settingsChatTemplate" style="width:100%;padding:13px 15px;border:1px solid rgba(61,44,33,0.12);border-radius:14px;font-size:14px;font-family:inherit;background:#fff;color:#23160f;">
                  <option value="default">💬 默认助手</option>
                  <option value="technical">💻 技术顾问</option>
                  <option value="tutor">🎓 学习导师</option>
                  <option value="translator">🌐 翻译专家</option>
                  <option value="analyst">📊 内容分析</option>
                  <option value="custom">✏️ 自定义</option>
                </select>
                <div id="chatTemplateDesc" style="margin-top:8px;padding:12px 14px;border-radius:14px;background:rgba(61,44,33,0.045);border:1px solid rgba(61,44,33,0.08);color:#8e7c70;font-size:12px;line-height:1.65;">为后续追问选择统一回答风格，或切换到自定义手工编辑。</div>
              </div>

              <div>
                <label style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-weight:700;color:#23160f;margin-bottom:8px;font-size:13px;">
                  <span>对话提示词</span>
                  <button type="button" id="resetSettingsChatBtn" style="padding:8px 12px;background:rgba(61,44,33,0.06);color:#5f4d42;border:1px solid rgba(61,44,33,0.08);border-radius:12px;font-size:12px;font-weight:700;cursor:pointer;">恢复默认</button>
                </label>
                <textarea id="settingsChatPrompt" rows="8" style="width:100%;padding:13px 15px;border:1px solid rgba(61,44,33,0.12);border-radius:14px;font-size:13px;font-family:inherit;line-height:1.7;resize:vertical;background:#fff;color:#23160f;" placeholder="用于后续追问时的系统指令">${config.chatPrompt || ''}</textarea>
                <div style="color:#8e7c70;font-size:12px;margin-top:6px;line-height:1.6;">支持 {summary} 占位符，会自动替换为当前页面摘要。</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="settingsStatus" style="display:none;margin-top:18px;padding:14px 16px;border-radius:16px;font-size:13px;line-height:1.6;"></div>
    `;

    modal.appendChild(settingsContent);
    document.body.appendChild(modal);

    const settingsModelInput = modal.querySelector('#settingsModel');
    const settingsModelSelect = modal.querySelector('#settingsModelSelect');
    const settingsModelSuggestions = modal.querySelector('#settingsModelSuggestions');
    const settingsModelFetchStatus = modal.querySelector('#settingsModelFetchStatus');
    const fetchSettingsModelsBtn = modal.querySelector('#fetchSettingsModelsBtn');
    const quickSettingsConnectionTest = modal.querySelector('#quickSettingsConnectionTest');
    const settingsApiMode = modal.querySelector('#settingsApiMode');
    const settingsEndpointInput = modal.querySelector('#settingsEndpoint');
    const settingsEndpointPreview = modal.querySelector('#settingsEndpointPreview');
    const settingsTabButtons = Array.from(modal.querySelectorAll('.settings-tab-btn'));
    const settingsTabPanels = Array.from(modal.querySelectorAll('.settings-tab-panel'));
    let fetchedModels = [];

    function activateSettingsTab(tabName) {
      settingsTabButtons.forEach((button) => {
        const isActive = button.dataset.tab === tabName;
        button.classList.toggle('active', isActive);
        button.style.background = isActive
          ? 'linear-gradient(135deg, #da6238 0%, #ef8a54 100%)'
          : 'rgba(255,255,255,0.7)';
        button.style.color = isActive ? '#fff' : '#5f4d42';
        button.style.boxShadow = isActive ? '0 10px 24px rgba(217,91,50,0.28)' : 'none';
      });

      settingsTabPanels.forEach((panel) => {
        panel.style.display = panel.dataset.panel === tabName ? 'block' : 'none';
      });
    }

    function getSelectedApiMode() {
      return settingsApiMode.value || 'chat_completions';
    }

    function getNormalizedEndpoint() {
      return window.WebChatConfig.normalizeApiEndpoint(
        settingsEndpointInput.value.trim() || config.apiBaseUrl || config.apiEndpoint,
        getSelectedApiMode()
      );
    }

    function updateEndpointPreview() {
      settingsEndpointPreview.textContent = `实际请求地址：${getNormalizedEndpoint() || '-'}`;
    }

    function updateModelFetchStatus(message, type = 'neutral') {
      settingsModelFetchStatus.textContent = message;
      if (type === 'success') {
        settingsModelFetchStatus.style.color = '#28a745';
      } else if (type === 'error') {
        settingsModelFetchStatus.style.color = '#dc3545';
      } else if (type === 'info') {
        settingsModelFetchStatus.style.color = '#ff9966';
      } else {
        settingsModelFetchStatus.style.color = '#999';
      }
    }

    function updateSummaryPromptFromTemplate(template) {
      const templates = window.WebChatConfig ? window.WebChatConfig.PROMPT_TEMPLATES.summary : {};

      if (template === 'custom') {
        templateDesc.textContent = '使用自定义摘要提示词，可自由编辑文本内容。';
        summaryPromptTextarea.disabled = false;
        summaryPromptTextarea.style.opacity = '1';
        summaryPromptTextarea.style.background = '#fff';
        return;
      }

      if (template === 'default') {
        summaryPromptTextarea.value = window.WebChatConfig.DEFAULT_CONFIG.summaryPrompt;
        templateDesc.textContent = '使用默认摘要提示词，适合通用网页内容总结。';
      } else if (templates[template]) {
        summaryPromptTextarea.value = templates[template].prompt;
        templateDesc.textContent = templates[template].description || '选择适合的摘要模板。';
      }

      summaryPromptTextarea.disabled = true;
      summaryPromptTextarea.style.opacity = '0.72';
      summaryPromptTextarea.style.background = '#f6f1eb';
    }

    function updateChatPromptFromTemplate(template) {
      const templates = window.WebChatConfig ? window.WebChatConfig.PROMPT_TEMPLATES.chat : {};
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
        chatPromptTextarea.disabled = false;
        chatPromptTextarea.style.opacity = '1';
        chatPromptTextarea.style.background = '#fff';
        return;
      }

      if (template === 'default') {
        chatPromptTextarea.value = window.WebChatConfig.DEFAULT_CONFIG.chatPrompt;
      } else if (templates[template]) {
        chatPromptTextarea.value = templates[template];
      }

      chatTemplateDesc.textContent = descriptions[template] || descriptions.default;
      chatPromptTextarea.disabled = true;
      chatPromptTextarea.style.opacity = '0.72';
      chatPromptTextarea.style.background = '#f6f1eb';
    }

    function populateModelOptions(models, selectedModel) {
      fetchedModels = Array.isArray(models) ? models : [];
      settingsModelSuggestions.innerHTML = '';
      settingsModelSelect.innerHTML = '';

      const placeholderOption = document.createElement('option');
      placeholderOption.value = '';
      placeholderOption.textContent = fetchedModels.length
        ? '请选择一个模型'
        : '获取后可从这里直接选择模型';
      settingsModelSelect.appendChild(placeholderOption);

      fetchedModels.forEach((item) => {
        const datalistOption = document.createElement('option');
        datalistOption.value = item.id;
        settingsModelSuggestions.appendChild(datalistOption);

        const selectOption = document.createElement('option');
        selectOption.value = item.id;
        selectOption.textContent = item.ownedBy
          ? `${item.label} (${item.ownedBy})`
          : item.label;
        settingsModelSelect.appendChild(selectOption);
      });

      settingsModelSelect.disabled = fetchedModels.length === 0;

      const matchedModel = fetchedModels.find((item) => item.id === selectedModel);
      settingsModelSelect.value = matchedModel ? matchedModel.id : '';
    }

    async function loadModels() {
      const apiKey = modal.querySelector('#settingsApiKey').value.trim();
      const apiMode = getSelectedApiMode();
      const apiEndpoint = getNormalizedEndpoint();

      if (!apiKey) {
        updateModelFetchStatus('请先输入 API Key', 'error');
        showStatus('error', '❌ 请先输入 API Key');
        return;
      }

      fetchSettingsModelsBtn.disabled = true;
      fetchSettingsModelsBtn.textContent = '🔄 获取中...';
      updateModelFetchStatus('正在获取模型列表...', 'info');

      try {
        const result = await window.WebChatConfig.fetchModelList({
          apiKey,
          apiEndpoint,
          apiMode,
          fetchImpl: fetch
        });

        populateModelOptions(result.models, settingsModelInput.value.trim());

        if (!settingsModelInput.value.trim() && result.models[0]) {
          settingsModelInput.value = result.models[0].id;
          settingsModelSelect.value = result.models[0].id;
        }

        updateModelFetchStatus(
          `已获取 ${result.models.length} 个模型，来源：${result.modelsEndpoint}`,
          'success'
        );
        showStatus('success', `✅ 已获取 ${result.models.length} 个模型`);
      } catch (error) {
        populateModelOptions([], '');
        updateModelFetchStatus(`获取失败：${error.message}`, 'error');
        showStatus('error', `❌ 获取失败: ${error.message}`);
      } finally {
        fetchSettingsModelsBtn.disabled = false;
        fetchSettingsModelsBtn.textContent = '📥 获取模型列表';
      }
    }

    populateModelOptions([], config.model || 'openai/gpt-oss-120b');
    updateEndpointPreview();
    settingsTabButtons.forEach((button) => {
      button.addEventListener('click', () => activateSettingsTab(button.dataset.tab));
    });
    activateSettingsTab('connection');
    if (quickSettingsConnectionTest) {
      quickSettingsConnectionTest.addEventListener('click', () => {
        activateSettingsTab('connection');
        modal.querySelector('#testConnectionBtn').click();
      });
    }

    // 透明度滑块事件
    const opacitySlider = modal.querySelector('#settingsOpacity');
    const opacityValue = modal.querySelector('#opacityValue');
    opacitySlider.addEventListener('input', (e) => {
      opacityValue.textContent = e.target.value + '%';
    });

    // 模型预设按钮事件
    modal.querySelectorAll('.model-preset-btn').forEach(btn => {
      btn.addEventListener('mouseenter', () => {
        btn.style.background = '#ff5e62';
        btn.style.color = '#fff';
        btn.style.borderColor = '#ff5e62';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.background = '#f0f0f0';
        btn.style.color = '#333';
        btn.style.borderColor = '#ddd';
      });
      btn.addEventListener('click', () => {
        settingsModelInput.value = btn.dataset.model;
        settingsModelSelect.value = btn.dataset.model;
      });
    });

    settingsModelSelect.addEventListener('change', () => {
      if (!settingsModelSelect.value) {
        return;
      }
      settingsModelInput.value = settingsModelSelect.value;
    });

    settingsModelInput.addEventListener('input', () => {
      const currentValue = settingsModelInput.value.trim();
      const matchedModel = fetchedModels.find((item) => item.id === currentValue);
      settingsModelSelect.value = matchedModel ? matchedModel.id : '';
    });

    settingsApiMode.addEventListener('change', updateEndpointPreview);
    settingsEndpointInput.addEventListener('input', updateEndpointPreview);
    fetchSettingsModelsBtn.addEventListener('click', loadModels);

    // 提示词模板选择事件
    const templateSelect = modal.querySelector('#settingsSummaryTemplate');
    const summaryPromptTextarea = modal.querySelector('#settingsSummaryPrompt');
    const templateDesc = modal.querySelector('#templateDesc');
    const resetSettingsSummaryBtn = modal.querySelector('#resetSettingsSummaryBtn');
    const chatTemplateSelect = modal.querySelector('#settingsChatTemplate');
    const chatTemplateDesc = modal.querySelector('#chatTemplateDesc');
    const chatPromptTextarea = modal.querySelector('#settingsChatPrompt');
    const resetSettingsChatBtn = modal.querySelector('#resetSettingsChatBtn');
    
    // 设置当前选中的模板
    const currentTemplate = config.summaryTemplate || 'default';
    templateSelect.value = currentTemplate;
    const currentChatTemplate = config.chatTemplate || 'default';
    chatTemplateSelect.value = currentChatTemplate;
    
    // 初始化提示词显示
    updateSummaryPromptFromTemplate(currentTemplate);
    updateChatPromptFromTemplate(currentChatTemplate);
    
    // 模板选择变化事件
    templateSelect.addEventListener('change', (e) => {
      updateSummaryPromptFromTemplate(e.target.value);
    });
    chatTemplateSelect.addEventListener('change', (e) => {
      updateChatPromptFromTemplate(e.target.value);
    });
    resetSettingsSummaryBtn.addEventListener('click', () => {
      templateSelect.value = 'default';
      updateSummaryPromptFromTemplate('default');
      showStatus('success', '✅ 已恢复默认摘要提示词');
    });
    resetSettingsChatBtn.addEventListener('click', () => {
      chatTemplateSelect.value = 'default';
      updateChatPromptFromTemplate('default');
      showStatus('success', '✅ 已恢复默认对话提示词');
    });

    // 保存配置按钮
    modal.querySelector('#saveSettingsBtn').addEventListener('click', async () => {
      const selectedTemplate = modal.querySelector('#settingsSummaryTemplate').value;
      const summaryPrompt = modal.querySelector('#settingsSummaryPrompt').value.trim();
      const selectedChatTemplate = modal.querySelector('#settingsChatTemplate').value;
      const chatPrompt = modal.querySelector('#settingsChatPrompt').value.trim();
      
      const newConfig = {
        apiKey: modal.querySelector('#settingsApiKey').value.trim(),
        model: modal.querySelector('#settingsModel').value.trim(),
        apiMode: getSelectedApiMode(),
        apiBaseUrl: settingsEndpointInput.value.trim(),
        apiEndpoint: getNormalizedEndpoint(),
        opacity: parseInt(modal.querySelector('#settingsOpacity').value),
        summaryTemplate: selectedTemplate,
        summaryPrompt: selectedTemplate === 'custom' ? summaryPrompt : (window.WebChatConfig?.PROMPT_TEMPLATES.summary[selectedTemplate]?.prompt || summaryPrompt),
        chatTemplate: selectedChatTemplate,
        chatPrompt: selectedChatTemplate === 'custom'
          ? (chatPrompt || config.chatPrompt)
          : (window.WebChatConfig?.PROMPT_TEMPLATES.chat[selectedChatTemplate] || window.WebChatConfig?.DEFAULT_CONFIG.chatPrompt || chatPrompt || config.chatPrompt)
      };

      if (!newConfig.apiKey) {
        showStatus('error', '❌ 请输入 API Key');
        return;
      }

      chrome.storage.sync.get(['ai_cfg'], (result) => {
        const mergedConfig = {
          ...(result.ai_cfg || {}),
          ...newConfig
        };

        chrome.storage.sync.set({ ai_cfg: mergedConfig }, () => {
          showStatus('success', '✅ 配置已保存');
          // 应用透明度
          container.style.opacity = newConfig.opacity / 100;
          setTimeout(() => modal.remove(), 1500);
        });
      });
    });

    // 测试连接按钮
    modal.querySelector('#testConnectionBtn').addEventListener('click', async () => {
      const testApiKey = modal.querySelector('#settingsApiKey').value.trim();
      const testModel = modal.querySelector('#settingsModel').value.trim();
      const testApiMode = getSelectedApiMode();
      const testEndpoint = getNormalizedEndpoint();

      if (!testApiKey) {
        showStatus('error', '❌ 请先输入 API Key');
        return;
      }

      showStatus('info', '🔄 正在测试连接...');

      try {
        const response = await fetch(testEndpoint, {
          method: 'POST',
          headers: {
            ...window.WebChatConfig.buildAuthHeaders(testApiKey, testEndpoint),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(window.WebChatConfig.buildRequestBody({
            apiMode: testApiMode,
            model: testModel,
            messages: [{ role: 'user', content: 'Hello' }],
            maxTokens: 10
          }))
        });

        if (response.ok) {
          const data = await window.WebChatConfig.parseJsonResponse(response);
          if (window.WebChatConfig.extractTextFromResponse(data, testApiMode)) {
            showStatus('success', '✅ 连接成功！API 配置正常');
          } else {
            showStatus('error', `❌ 连接失败: ${data.error?.message || '未返回可解析文本'}`);
          }
        } else {
          const error = await window.WebChatConfig.parseJsonResponse(response);
          showStatus('error', `❌ 连接失败: ${error.error?.message || response.statusText}`);
        }
      } catch (error) {
        showStatus('error', `❌ 连接失败: ${error.message}`);
      }
    });

    // 状态提示函数
    function showStatus(type, message) {
      const statusDiv = modal.querySelector('#settingsStatus');
      statusDiv.style.display = 'block';
      statusDiv.textContent = message;
      
      if (type === 'success') {
        statusDiv.style.background = '#d4edda';
        statusDiv.style.color = '#155724';
        statusDiv.style.border = '1px solid #c3e6cb';
      } else if (type === 'error') {
        statusDiv.style.background = '#f8d7da';
        statusDiv.style.color = '#721c24';
        statusDiv.style.border = '1px solid #f5c6cb';
      } else {
        statusDiv.style.background = '#d1ecf1';
        statusDiv.style.color = '#0c5460';
        statusDiv.style.border = '1px solid #bee5eb';
      }
    }

    // 关闭按钮
    modal.querySelector('#closeSettingsModal').onclick = () => modal.remove();

    // 按钮悬停效果
    const saveBtn = modal.querySelector('#saveSettingsBtn');
    saveBtn.addEventListener('mouseenter', () => saveBtn.style.opacity = '0.9');
    saveBtn.addEventListener('mouseleave', () => saveBtn.style.opacity = '1');

    const testBtn = modal.querySelector('#testConnectionBtn');
    testBtn.addEventListener('mouseenter', () => testBtn.style.background = '#e0e0e0');
    testBtn.addEventListener('mouseleave', () => testBtn.style.background = '#f0f0f0');
  }

  // 事件绑定
  const sendBtn = document.getElementById('sendBtn');
  const userInput = document.getElementById('userInput');

  sendBtn.onclick = () => {
    const msg = userInput.value.trim();
    if (msg) {
      sendMessage(msg);
      userInput.value = '';
    }
  };

  userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendBtn.click();
    }
  });

  // 关闭按钮事件（已在创建时绑定）
  closeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 立即关闭聊天框，给用户即时反馈
    container.remove();
    
    // 在后台异步归档对话，不阻塞关闭操作
    archiveSession().catch(err => {
      console.warn('归档对话失败:', err);
    });
  });

  // 拖动调整宽度的逻辑
  let isResizing = false;
  let startX = 0;
  let startWidth = 0;

  resizeHandle.addEventListener('mousedown', (e) => {
    if (!isExpanded) return; // 只在展开模式下允许调整

    isResizing = true;
    startX = e.clientX;
    startWidth = container.offsetWidth;

    // 禁用过渡动画，使拖动更流畅
    container.style.transition = 'none';
    resizeIndicator.style.opacity = '1';

    // 添加拖动时的视觉反馈
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';

    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (!isResizing) return;

    // 计算新宽度（向左拖动增加宽度，向右拖动减少宽度）
    const deltaX = startX - e.clientX;
    let newWidth = startWidth + deltaX;

    // 限制宽度范围：最小 350px，最大 800px
    newWidth = Math.max(350, Math.min(800, newWidth));

    // 应用新宽度
    container.style.width = newWidth + 'px';
    expandedWidth = newWidth; // 保存当前宽度
  });

  document.addEventListener('mouseup', () => {
    if (!isResizing) return;

    isResizing = false;

    // 恢复过渡动画
    container.style.transition = 'all 0.3s ease';
    resizeIndicator.style.opacity = '0';

    // 恢复光标
    document.body.style.cursor = '';
    document.body.style.userSelect = '';

    // 保存宽度到 storage
    chrome.storage.local.set({ chatboxExpandedWidth: expandedWidth });
  });

  // 展开/收起按钮事件
  expandBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    isExpanded = !isExpanded;

    if (isExpanded) {
      // 展开：占满侧边栏，使用保存的宽度
      Object.assign(container.style, {
        right: '0',
        bottom: '0',
        top: '0',
        width: expandedWidth + 'px',
        height: '100vh',
        borderRadius: '0',
        boxShadow: '-2px 0 12px rgba(0,0,0,0.1)'
      });
      resizeHandle.style.display = 'block'; // 显示调整条
      expandBtn.textContent = '⛶';
      expandBtn.title = '收起';
    } else {
      // 收起：恢复默认大小
      Object.assign(container.style, {
        right: '20px',
        bottom: '20px',
        top: 'auto',
        width: '380px',
        height: '520px',
        borderRadius: '12px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.15)'
      });
      resizeHandle.style.display = 'none'; // 隐藏调整条
      expandBtn.textContent = '⛶';
      expandBtn.title = '展开';
    }
  });

  // 历史按钮事件（已在创建时绑定）
  historyBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    showHistory();
  });

  // 复制对话按钮事件
  copyBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (currentSession.length === 0) {
      copyBtn.textContent = '⚠️';
      copyBtn.title = '暂无对话内容';
      setTimeout(() => {
        copyBtn.textContent = '📋';
        copyBtn.title = '复制对话为 Markdown';
      }, 2000);
      return;
    }
    
    // 生成 Markdown 格式的对话内容
    let markdown = `# WebChat AI 对话记录\n\n`;
    markdown += `> 时间：${new Date().toLocaleString()}\n`;
    markdown += `> 页面：${document.title}\n`;
    markdown += `> 链接：${window.location.href}\n\n`;
    markdown += `---\n\n`;
    
    // 如果有页面摘要，添加到开头
    if (pageContext) {
      markdown += `## 📄 页面摘要\n\n${pageContext}\n\n---\n\n`;
    }
    
    // 添加对话内容
    currentSession.forEach((m, idx) => {
      if (m.role === 'user') {
        markdown += `## 👤 用户\n\n${m.content}\n\n`;
      } else {
        markdown += `## 🤖 AI 助手\n\n${m.content}\n\n`;
      }
      
      if (idx < currentSession.length - 1) {
        markdown += `---\n\n`;
      }
    });
    
    // 复制到剪贴板
    try {
      await navigator.clipboard.writeText(markdown);
      copyBtn.textContent = '✅';
      copyBtn.title = '已复制';
      
      setTimeout(() => {
        copyBtn.textContent = '📋';
        copyBtn.title = '复制对话为 Markdown';
      }, 2000);
    } catch (err) {
      console.error('复制失败:', err);
      copyBtn.textContent = '❌';
      copyBtn.title = '复制失败';
      setTimeout(() => {
        copyBtn.textContent = '📋';
        copyBtn.title = '复制对话为 Markdown';
      }, 2000);
    }
  });

  // 主题按钮事件
  themeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    showThemeSettings();
  });

  // 设置按钮事件
  settingsBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    showSettings();
  });

  // 初始化：应用透明度设置、加载保存的宽度和获取页面摘要
  setTimeout(async () => {
    const config = await getConfig();
    const opacity = config.opacity / 100;
    container.style.opacity = opacity;

    // 加载保存的展开宽度
    chrome.storage.local.get(['chatboxExpandedWidth'], (result) => {
      if (result.chatboxExpandedWidth) {
        expandedWidth = result.chatboxExpandedWidth;
      }
    });

    // 加载保存的主题
    chrome.storage.sync.get(['ai_cfg'], (result) => {
      const cfg = result.ai_cfg || {};
      if (cfg.theme && cfg.theme.gradient) {
        header.style.background = cfg.theme.gradient;
      }
    });

    getPageSummary();
  }, 500);
})();
