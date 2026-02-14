// WebChat AI 配置文件

// 默认配置
const DEFAULT_CONFIG = {
  // API 配置
  apiKey: 'sk-GfPVMZ42myQmeQIN1T5KaA1FbRb5HrDqhcDzRizEiL7U1RUo',
  model: 'openai/gpt-oss-120b',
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

// 提示词模板
const PROMPT_TEMPLATES = {
  summary: {
    default: DEFAULT_CONFIG.summaryPrompt,
    concise: '用一句话概括页面核心内容，不超过50字。',
    detailed: '详细分析页面内容，包括：1. 主题概述 2. 关键论点 3. 数据支持 4. 结论建议。使用 Markdown 格式，结构清晰。',
    technical: '以技术文档的风格总结页面内容，包含：技术要点、实现方法、注意事项、最佳实践。',
    academic: '以学术论文的风格分析页面内容，包括：研究背景、核心观点、方法论、实验结果、结论。'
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
    PROMPT_TEMPLATES,
    UI_CONFIG
  };
} else {
  // 浏览器环境
  window.WebChatConfig = {
    DEFAULT_CONFIG,
    MODEL_PRESETS,
    API_ENDPOINTS,
    PROMPT_TEMPLATES,
    UI_CONFIG
  };
}
