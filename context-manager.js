// 智能上下文管理器
class ContextManager {
  constructor(maxTokens = 4000) {
    this.maxTokens = maxTokens;
    this.tokenPerChar = 0.4; // 估算：1个字符约0.4个token
  }

  // 估算文本的 token 数量
  estimateTokens(text) {
    return Math.ceil(text.length * this.tokenPerChar);
  }

  // 估算消息列表的总 token 数
  estimateMessagesTokens(messages) {
    return messages.reduce((total, msg) => {
      return total + this.estimateTokens(msg.content);
    }, 0);
  }

  // 优化消息历史，保持在 token 限制内
  optimizeContext(messages, systemPrompt = '') {
    if (messages.length === 0) return [];

    // 计算系统提示词的 token
    const systemTokens = this.estimateTokens(systemPrompt);
    const availableTokens = this.maxTokens - systemTokens - 500; // 预留500 token给响应

    // 总是保留最新的消息
    const optimized = [];
    let currentTokens = 0;

    // 从最新的消息开始向前遍历
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      const msgTokens = this.estimateTokens(msg.content);

      if (currentTokens + msgTokens <= availableTokens) {
        optimized.unshift(msg);
        currentTokens += msgTokens;
      } else {
        // 如果是第一条消息且超出限制，进行截断
        if (optimized.length === 0) {
          const truncated = this.truncateMessage(msg, availableTokens);
          optimized.unshift(truncated);
        }
        break;
      }
    }

    return optimized;
  }

  // 截断单条消息
  truncateMessage(message, maxTokens) {
    const maxChars = Math.floor(maxTokens / this.tokenPerChar);
    
    if (message.content.length <= maxChars) {
      return message;
    }

    return {
      ...message,
      content: message.content.substring(0, maxChars) + '...[内容已截断]'
    };
  }

  // 智能摘要：将多条消息压缩为摘要
  async summarizeMessages(messages, config) {
    if (messages.length <= 2) return messages;

    try {
      const content = messages.map(m => 
        `${m.role === 'user' ? '用户' : 'AI'}：${m.content}`
      ).join('\n');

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
              content: '请将以下对话内容压缩为简洁的摘要，保留关键信息和上下文，控制在200字以内。'
            },
            {
              role: 'user',
              content: content
            }
          ],
          temperature: 0.3
        }))
      });

      const data = await window.WebChatConfig.parseJsonResponse(response);
      const summary = window.WebChatConfig.extractTextFromResponse(data, config.apiMode);

      if (summary) {
        return [{
          role: 'system',
          content: `[对话摘要] ${summary}`
        }];
      }
    } catch (error) {
      console.warn('生成摘要失败:', error);
    }

    return messages;
  }

  // 获取优化后的消息列表（包含摘要策略）
  async getOptimizedMessages(messages, systemPrompt, config, useSummary = false) {
    const totalTokens = this.estimateMessagesTokens(messages);

    // 如果 token 数量在限制内，直接返回
    if (totalTokens <= this.maxTokens * 0.7) {
      return messages;
    }

    // 如果启用摘要且消息较多，尝试摘要旧消息
    if (useSummary && messages.length > 6) {
      const recentCount = 4; // 保留最近4条消息
      const oldMessages = messages.slice(0, -recentCount);
      const recentMessages = messages.slice(-recentCount);

      const summarized = await this.summarizeMessages(oldMessages, config);
      return [...summarized, ...recentMessages];
    }

    // 否则使用简单的截断策略
    return this.optimizeContext(messages, systemPrompt);
  }
}

// 导出
if (typeof window !== 'undefined') {
  window.ContextManager = ContextManager;
}
