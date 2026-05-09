// 流式响应处理器
class StreamHandler {
  constructor() {
    this.abortController = null;
  }

  async sendStreamRequest(config, messages, onChunk, onComplete, onError) {
    // 创建新的 AbortController
    this.abortController = new AbortController();

    try {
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
          temperature: 0.7,
          stream: true
        })),
        signal: this.abortController.signal
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed === 'data: [DONE]') continue;
          
          if (trimmed.startsWith('data: ')) {
            try {
              const json = JSON.parse(trimmed.slice(6));
              const content = config.apiMode === 'responses'
                ? (json.type === 'response.output_text.delta' ? json.delta || '' : '')
                : (json.choices?.[0]?.delta?.content || '');
              
              if (content) {
                fullContent += content;
                onChunk(content, fullContent);
              }
            } catch (e) {
              console.warn('解析流式数据失败:', e);
            }
          }
        }
      }

      onComplete(fullContent);
    } catch (error) {
      if (error.name === 'AbortError') {
        onError(new Error('请求已取消'));
      } else {
        onError(error);
      }
    }
  }

  abort() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}

// 导出
if (typeof window !== 'undefined') {
  window.StreamHandler = StreamHandler;
}
