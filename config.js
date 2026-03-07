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
