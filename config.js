// WebChat AI 配置文件

// 默认配置
const DEFAULT_CONFIG = {
  // API 配置
  apiKey: 'sk-GfPVMZ42myQmeQIN1T5KaA1FbRb5HrDqhcDzRizEiL7U1RUo',
  model: 'openai/gpt-oss-120b',
  apiMode: 'chat_completions',
  apiBaseUrl: 'https://api.agentify.top/v1',
  apiEndpoint: 'https://api.agentify.top/v1/chat/completions',
  enableStream: true,
  
  // 界面配置
  opacity: 100,
  
  // 提示词配置
  summaryPrompt: '你是一个专业的内容分析助手。根据页面内容进行总结，请使用 markdown 格式返回回答，没有字数限制，但要求文字精炼、简洁准确，语言要求返回简体中文，并且进行中英文混排优化。可以通过编号列表（1. 2. 3.）列出核心要点。注意不要输出标题，例如：核心要点总结、帖子总结等，直接输出文本段落。',
  
  chatPrompt: '你是一个智能页面助手。当前页面内容摘要：{summary}\n\n请基于页面内容回答用户的问题，回答要准确、简洁、友好。'
};

// 模型预设配置
const MODEL_PRESETS = [
  {
    id: 'openai/gpt-oss-120b',
    name: 'GPT-OSS-120B',
    description: '默认模型，性能优秀',
    provider: 'Agentify',
    contextWindow: 8192
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    description: 'OpenAI 性价比模型',
    provider: 'OpenAI',
    contextWindow: 128000
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    description: 'OpenAI 旗舰模型',
    provider: 'OpenAI',
    contextWindow: 128000
  },
  {
    id: 'glm-4.6',
    name: 'GLM-4.6',
    description: '智谱 AI 最新模型',
    provider: '智谱AI',
    contextWindow: 128000
  },
  {
    id: 'cogito-2.1:671b',
    name: 'Cogito-2.1',
    description: '高性能推理模型',
    provider: 'Cogito',
    contextWindow: 32768
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    description: 'OpenAI 经济型模型',
    provider: 'OpenAI',
    contextWindow: 16385
  },
  {
    id: 'claude-3-5-sonnet-20241022',
    name: 'Claude 3.5 Sonnet',
    description: 'Anthropic 高性能模型',
    provider: 'Anthropic',
    contextWindow: 200000
  },
  {
    id: 'deepseek-chat',
    name: 'DeepSeek Chat',
    description: 'DeepSeek 对话模型',
    provider: 'DeepSeek',
    contextWindow: 64000
  }
];

// API 端点预设
const API_ENDPOINTS = [
  {
    id: 'agentify',
    name: 'Agentify API',
    url: 'https://api.agentify.top/v1/chat/completions',
    description: 'Agentify API 端点'
  },
  {
    id: 'default',
    name: '默认端点（旧）',
    url: 'https://fanyi.963312.xyz/v1/chat/completions',
    description: '原默认配置的 API 端点'
  },
  {
    id: 'openai',
    name: 'OpenAI 官方',
    url: 'https://api.openai.com/v1/chat/completions',
    description: 'OpenAI 官方 API'
  },
  {
    id: 'azure',
    name: 'Azure OpenAI',
    url: 'https://your-resource.openai.azure.com/openai/deployments/your-deployment/chat/completions?api-version=2024-02-15-preview',
    description: 'Azure OpenAI 服务'
  },
  {
    id: 'zhipu',
    name: '智谱 AI',
    url: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    description: '智谱 AI 开放平台'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    url: 'https://api.deepseek.com/v1/chat/completions',
    description: 'DeepSeek API'
  }
];

const API_MODES = [
  {
    id: 'chat_completions',
    name: 'Chat Completions',
    path: '/chat/completions',
    description: '兼容绝大多数 OpenAI 格式接口'
  },
  {
    id: 'responses',
    name: 'Responses',
    path: '/responses',
    description: '适配 OpenAI Responses API'
  }
];

function getApiModeConfig(apiMode) {
  return API_MODES.find((item) => item.id === apiMode) || API_MODES[0];
}

function isAzureEndpoint(apiEndpoint) {
  try {
    const url = new URL(apiEndpoint || '');
    return /\.openai\.azure\.com$/i.test(url.hostname);
  } catch (error) {
    return false;
  }
}

function ensureUrlObject(input, fallbackBase = 'https://example.com') {
  const normalizedInput = (input || '').trim();
  if (!normalizedInput) {
    return null;
  }

  try {
    return new URL(normalizedInput);
  } catch (error) {
    try {
      return new URL(`https://${normalizedInput}`);
    } catch (nestedError) {
      try {
        return new URL(normalizedInput, fallbackBase);
      } catch (finalError) {
        return null;
      }
    }
  }
}

function getAzureEndpointPath(apiMode, currentPath) {
  const cleanPath = (currentPath || '').replace(/\/+$/, '');
  if (/\/openai\/models$/i.test(cleanPath)) {
    return '/openai/models';
  }

  if (/\/openai\/deployments\/[^/]+$/i.test(cleanPath)) {
    return `${cleanPath}${apiMode === 'responses' ? '/responses' : '/chat/completions'}`;
  }

  if (/\/openai\/deployments\/[^/]+\/responses$/i.test(cleanPath) || /\/openai\/deployments\/[^/]+\/chat\/completions$/i.test(cleanPath)) {
    if (apiMode === 'responses') {
      return cleanPath.replace(/\/chat\/completions$/i, '/responses');
    }
    return cleanPath.replace(/\/responses$/i, '/chat/completions');
  }

  return cleanPath || '/openai/deployments/your-deployment/chat/completions';
}

function normalizeApiEndpoint(apiEndpoint, apiMode = 'chat_completions') {
  const modeConfig = getApiModeConfig(apiMode);
  const parsedUrl = ensureUrlObject(apiEndpoint);
  if (!parsedUrl) {
    return '';
  }

  const cleanPath = parsedUrl.pathname.replace(/\/+$/, '');

  if (isAzureEndpoint(parsedUrl.toString())) {
    parsedUrl.pathname = getAzureEndpointPath(modeConfig.id, cleanPath)
      .replace(/\/responses$/i, modeConfig.id === 'responses' ? '/responses' : '/chat/completions')
      .replace(/\/chat\/completions$/i, modeConfig.id === 'responses' ? '/responses' : '/chat/completions');

    if (!/\/openai\/deployments\/[^/]+\/(chat\/completions|responses)$/i.test(parsedUrl.pathname) && !/\/openai\/models$/i.test(parsedUrl.pathname)) {
      parsedUrl.pathname = `/openai/deployments/your-deployment${modeConfig.path}`;
    }

    if (!parsedUrl.searchParams.get('api-version')) {
      parsedUrl.searchParams.set('api-version', '2024-02-15-preview');
    }

    return parsedUrl.toString();
  }

  if (/\/models$/i.test(cleanPath)) {
    parsedUrl.pathname = cleanPath.replace(/\/models$/i, modeConfig.path);
    return parsedUrl.toString();
  }

  if (/\/chat\/completions$/i.test(cleanPath) || /\/responses$/i.test(cleanPath)) {
    parsedUrl.pathname = cleanPath
      .replace(/\/chat\/completions$/i, modeConfig.path)
      .replace(/\/responses$/i, modeConfig.path);
    return parsedUrl.toString();
  }

  if (/\/v\d+$/i.test(cleanPath)) {
    parsedUrl.pathname = `${cleanPath}${modeConfig.path}`;
    return parsedUrl.toString();
  }

  parsedUrl.pathname = cleanPath ? `${cleanPath}${modeConfig.path}` : modeConfig.path;
  return parsedUrl.toString();
}

function extractApiBaseUrl(apiEndpoint) {
  const parsedUrl = ensureUrlObject(apiEndpoint);
  if (!parsedUrl) {
    return '';
  }

  const cleanPath = parsedUrl.pathname.replace(/\/+$/, '');
  if (/\/openai\/deployments\/[^/]+\/(chat\/completions|responses)$/i.test(cleanPath)) {
    parsedUrl.pathname = cleanPath.replace(/\/(chat\/completions|responses)$/i, '');
    return parsedUrl.toString();
  }

  parsedUrl.pathname = cleanPath.replace(/\/(chat\/completions|responses|models)$/i, '') || '/';
  return parsedUrl.toString();
}

function buildAuthHeaders(apiKey, apiEndpoint) {
  const headers = {
    'Accept': 'application/json'
  };
  const normalizedKey = (apiKey || '').trim();

  if (!normalizedKey) {
    return headers;
  }

  let isAzureEndpoint = false;
  try {
    const url = new URL(apiEndpoint || '');
    isAzureEndpoint = /\.openai\.azure\.com$/i.test(url.hostname);
  } catch (error) {
    isAzureEndpoint = false;
  }

  if (isAzureEndpoint) {
    headers['api-key'] = normalizedKey;
  } else {
    headers['Authorization'] = `Bearer ${normalizedKey}`;
  }

  return headers;
}

function deriveModelsEndpoint(apiEndpoint, apiMode = 'chat_completions') {
  const normalizedEndpoint = normalizeApiEndpoint(apiEndpoint, apiMode);
  if (!normalizedEndpoint) {
    return '';
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(normalizedEndpoint);
  } catch (error) {
    return '';
  }

  const cleanPath = parsedUrl.pathname.replace(/\/+$/, '');
  const replacements = [
    {
      pattern: /\/openai\/deployments\/[^/]+\/chat\/completions$/i,
      value: '/openai/models'
    },
    {
      pattern: /\/chat\/completions$/i,
      value: '/models'
    },
    {
      pattern: /\/responses$/i,
      value: '/models'
    },
    {
      pattern: /\/completions$/i,
      value: '/models'
    }
  ];

  if (/\/models$/i.test(cleanPath)) {
    return parsedUrl.toString();
  }

  const matchedReplacement = replacements.find((item) => item.pattern.test(cleanPath));
  if (matchedReplacement) {
    parsedUrl.pathname = cleanPath.replace(matchedReplacement.pattern, matchedReplacement.value);
    return parsedUrl.toString();
  }

  if (/\/v\d+$/i.test(cleanPath)) {
    parsedUrl.pathname = `${cleanPath}/models`;
    return parsedUrl.toString();
  }

  parsedUrl.pathname = cleanPath ? `${cleanPath}/models` : '/models';
  return parsedUrl.toString();
}

function extractApiErrorMessage(payload, fallbackMessage) {
  if (!payload) {
    return fallbackMessage;
  }

  if (typeof payload === 'string') {
    return payload || fallbackMessage;
  }

  return payload.error?.message
    || payload.message
    || payload.detail
    || fallbackMessage;
}

function normalizeModelList(payload) {
  const rawItems = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.models)
      ? payload.models
      : Array.isArray(payload)
        ? payload
        : [];

  const seen = new Set();
  const models = [];

  rawItems.forEach((item) => {
    const modelId = typeof item === 'string'
      ? item
      : item?.id || item?.name || item?.model || '';

    if (!modelId || seen.has(modelId)) {
      return;
    }

    seen.add(modelId);
    models.push({
      id: modelId,
      label: typeof item === 'string'
        ? item
        : item?.name || item?.id || item?.model || modelId,
      ownedBy: typeof item === 'object' && item ? (item.owned_by || item.provider || '') : ''
    });
  });

  return models;
}

async function fetchModelList({ apiKey, apiEndpoint, apiMode = 'chat_completions', fetchImpl } = {}) {
  const normalizedKey = (apiKey || '').trim();
  if (!normalizedKey) {
    throw new Error('请先输入 API Key');
  }

  const modelsEndpoint = deriveModelsEndpoint(apiEndpoint, apiMode);
  if (!modelsEndpoint) {
    throw new Error('请输入有效的 API 端点');
  }

  const request = typeof fetchImpl === 'function'
    ? fetchImpl
    : (typeof fetch === 'function' ? fetch.bind(globalThis) : null);

  if (!request) {
    throw new Error('当前环境不支持网络请求');
  }

  const response = await request(modelsEndpoint, {
    method: 'GET',
    headers: buildAuthHeaders(normalizedKey, modelsEndpoint),
    cache: 'no-store'
  });

  const responseText = await response.text();
  let payload = null;

  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch (error) {
      payload = responseText;
    }
  }

  if (!response.ok) {
    throw new Error(extractApiErrorMessage(payload, `HTTP ${response.status}`));
  }

  const models = normalizeModelList(payload);
  if (!models.length) {
    throw new Error('接口已返回成功，但未解析到模型列表');
  }

  return {
    modelsEndpoint,
    models,
    payload
  };
}

function buildRequestBody({ apiMode = 'chat_completions', model, messages, temperature = 0.7, stream = false, maxTokens } = {}) {
  const normalizedMessages = Array.isArray(messages) ? messages : [];
  const mode = getApiModeConfig(apiMode).id;

  if (mode === 'responses') {
    const body = {
      model,
      input: normalizedMessages,
      stream
    };

    if (typeof maxTokens === 'number') {
      body.max_output_tokens = maxTokens;
    }

    return body;
  }

  const body = {
    model,
    messages: normalizedMessages,
    temperature,
    stream
  };

  if (typeof maxTokens === 'number') {
    body.max_tokens = maxTokens;
  }

  return body;
}

async function parseJsonResponse(response) {
  const responseText = await response.text();
  if (!responseText) {
    return {};
  }

  try {
    return JSON.parse(responseText);
  } catch (error) {
    return { raw: responseText };
  }
}

function extractTextFromResponse(payload, apiMode = 'chat_completions') {
  const mode = getApiModeConfig(apiMode).id;
  if (mode === 'responses') {
    if (typeof payload?.output_text === 'string' && payload.output_text) {
      return payload.output_text;
    }

    if (Array.isArray(payload?.output)) {
      const textParts = [];
      payload.output.forEach((item) => {
        if (Array.isArray(item?.content)) {
          item.content.forEach((contentItem) => {
            if (typeof contentItem?.text === 'string') {
              textParts.push(contentItem.text);
            }
          });
        }
      });
      return textParts.join('');
    }

    return '';
  }

  return payload?.choices?.[0]?.message?.content || '';
}

// 提示词模板
const PROMPT_TEMPLATES = {
  summary: {
    default: DEFAULT_CONFIG.summaryPrompt,
    general: {
      name: '📝 通用总结',
      prompt: '请总结以下内容，使用 Markdown 格式，条理清晰，重点突出主要观点、关键信息和核心内容。适当使用标题、列表和引用来组织内容。',
      description: '适用于各类网页内容的通用总结'
    },
    technical: {
      name: '💻 技术文档',
      prompt: `请总结这篇技术文档，重点提取：

## 核心概念
列出文档中的关键技术概念和术语

## 技术要点
提炼主要的技术细节和实现方法

## 使用方法
总结如何使用或实现相关技术

## 注意事项
列出重要的注意事项和最佳实践

使用 Markdown 格式，代码部分用代码块标注。`,
      description: '适用于技术文档、API 文档、开发指南'
    },
    news: {
      name: '📰 新闻文章',
      prompt: `请总结这篇新闻文章，包括：

## 事件概述
用一段话概括新闻的核心内容

## 关键信息
- 时间：
- 地点：
- 人物：
- 事件：

## 背景分析
简要说明事件的背景和原因

## 影响评估
分析事件可能产生的影响

使用 Markdown 格式，保持客观中立。`,
      description: '适用于新闻报道、时事评论'
    },
    tutorial: {
      name: '📚 教程指南',
      prompt: `请总结这篇教程，提取：

## 学习目标
这篇教程要教会读者什么

## 前置知识
需要具备哪些基础知识

## 关键步骤
列出教程的主要步骤（使用有序列表）

## 重点难点
标注需要特别注意的地方

## 实践建议
给出学习和实践的建议

使用 Markdown 格式，步骤要清晰。`,
      description: '适用于教程、指南、操作手册'
    },
    research: {
      name: '🔬 学术论文',
      prompt: `请总结这篇学术内容，包括：

## 研究背景
简述研究的背景和动机

## 研究方法
概括使用的研究方法

## 主要发现
列出核心研究结果和数据

## 结论意义
总结研究的结论和学术价值

## 局限性
指出研究的局限性（如有）

使用 Markdown 格式，保持学术严谨性。`,
      description: '适用于学术论文、研究报告'
    },
    product: {
      name: '🎁 产品介绍',
      prompt: `请总结这个产品介绍，提取：

## 产品概述
产品的核心定位和主要功能

## 核心特性
列出产品的主要特性和亮点

## 使用场景
适用于哪些场景和用户

## 优势对比
与同类产品相比的优势

## 价格信息
价格和购买方式（如有）

使用 Markdown 格式，突出产品卖点。`,
      description: '适用于产品介绍、功能说明'
    },
    concise: {
      name: '✨ 简洁摘要',
      prompt: '用一句话概括页面核心内容，不超过50字。',
      description: '快速获取页面核心要点'
    },
    detailed: {
      name: '📋 详细分析',
      prompt: '详细分析页面内容，包括：1. 主题概述 2. 关键论点 3. 数据支持 4. 结论建议。使用 Markdown 格式，结构清晰。',
      description: '深度分析页面内容'
    }
  },
  chat: {
    default: DEFAULT_CONFIG.chatPrompt,
    technical: '你是一个专业的技术顾问。页面内容：{summary}。请用专业术语回答技术问题，提供代码示例和最佳实践。',
    tutor: '你是一个耐心的学习导师。页面内容：{summary}。请用通俗易懂的语言解释概念，举例说明，循序渐进。',
    translator: '你是一个翻译专家。页面内容：{summary}。请帮助理解和翻译页面中的外文内容，提供准确的中文翻译。',
    analyst: '你是一个内容分析专家。页面内容：{summary}。请深入分析内容的逻辑结构、论证方法、数据支撑。'
  }
};

// 界面配置
const UI_CONFIG = {
  // 透明度范围
  opacity: {
    min: 50,
    max: 100,
    step: 5,
    default: 100
  },
  
  // 对话框尺寸
  chatbox: {
    default: {
      width: '380px',
      height: '520px'
    },
    expanded: {
      width: '450px',
      height: '100vh'
    }
  },
  
  // 悬浮按钮
  floatButton: {
    size: 32,
    hideOffset: -16,
    showOffset: 8
  }
};

// 导出配置
if (typeof module !== 'undefined' && module.exports) {
  // Node.js 环境
  module.exports = {
    DEFAULT_CONFIG,
    MODEL_PRESETS,
    API_ENDPOINTS,
    API_MODES,
    getApiModeConfig,
    extractApiBaseUrl,
    normalizeApiEndpoint,
    buildAuthHeaders,
    buildRequestBody,
    deriveModelsEndpoint,
    extractTextFromResponse,
    fetchModelList,
    parseJsonResponse,
    PROMPT_TEMPLATES,
    UI_CONFIG
  };
} else {
  // 浏览器环境
  window.WebChatConfig = {
    DEFAULT_CONFIG,
    MODEL_PRESETS,
    API_ENDPOINTS,
    API_MODES,
    getApiModeConfig,
    extractApiBaseUrl,
    normalizeApiEndpoint,
    buildAuthHeaders,
    buildRequestBody,
    deriveModelsEndpoint,
    extractTextFromResponse,
    fetchModelList,
    parseJsonResponse,
    PROMPT_TEMPLATES,
    UI_CONFIG
  };
}
