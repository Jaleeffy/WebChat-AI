// 内容脚本 - 注入侧边悬浮按钮
(() => {
  // 检查是否已经注入
  if (document.getElementById('ai-float-btn')) {
    return;
  }

  // 从存储中加载位置，默认右侧半隐藏
  chrome.storage.local.get(['floatBtnPosition'], (result) => {
    const savedPos = result.floatBtnPosition || { right: '-16px', bottom: '30vh' };
    
    // 创建悬浮按钮
    const btn = document.createElement('button');
    btn.id = 'ai-float-btn';
    btn.innerHTML = '💬';
    btn.title = 'WebChat AI - 按住拖拽调整位置';
    
    const btnSize = 32; // 缩小到 32px (原来 48px 的 2/3)
    const defaultTheme = {
      gradient: 'linear-gradient(135deg, #ff5e62 0%, #ff9966 100%)',
      primary: '#ff5e62'
    };
    let currentTheme = { ...defaultTheme };

    function normalizeTheme(theme) {
      if (!theme || typeof theme !== 'object') {
        return { ...defaultTheme };
      }
      const normalized = {
        gradient: typeof theme.gradient === 'string' ? theme.gradient : defaultTheme.gradient,
        primary: typeof theme.primary === 'string' ? theme.primary : defaultTheme.primary
      };
      return normalized;
    }

    function parseColorToRgb(color) {
      if (!color || typeof color !== 'string') return { r: 255, g: 94, b: 98 };
      const trimmed = color.trim();

      const hexMatch = trimmed.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
      if (hexMatch) {
        const hex = hexMatch[1];
        if (hex.length === 3) {
          return {
            r: parseInt(hex[0] + hex[0], 16),
            g: parseInt(hex[1] + hex[1], 16),
            b: parseInt(hex[2] + hex[2], 16)
          };
        }
        return {
          r: parseInt(hex.slice(0, 2), 16),
          g: parseInt(hex.slice(2, 4), 16),
          b: parseInt(hex.slice(4, 6), 16)
        };
      }

      const rgbMatch = trimmed.match(/^rgb\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
      if (rgbMatch) {
        return {
          r: Math.min(255, parseInt(rgbMatch[1], 10)),
          g: Math.min(255, parseInt(rgbMatch[2], 10)),
          b: Math.min(255, parseInt(rgbMatch[3], 10))
        };
      }

      return { r: 255, g: 94, b: 98 };
    }

    function getShadow(blur, alpha) {
      const { r, g, b } = parseColorToRgb(currentTheme.primary);
      return `0 ${blur} rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function applyTheme(theme) {
      currentTheme = normalizeTheme(theme);
      btn.style.background = currentTheme.gradient;
      btn.style.boxShadow = getShadow('3px 8px', 0.4);
    }

    Object.assign(btn.style, {
      position: 'fixed',
      right: savedPos.right || '-16px',
      bottom: savedPos.bottom || '30vh',
      left: savedPos.left || 'auto',
      top: savedPos.top || 'auto',
      zIndex: '2147483647',
      padding: '0',
      background: currentTheme.gradient,
      color: '#fff',
      border: 'none',
      borderRadius: '50%',
      cursor: 'grab',
      boxShadow: getShadow('3px 8px', 0.4),
      fontSize: '16px',
      width: btnSize + 'px',
      height: btnSize + 'px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.3s ease',
      fontFamily: 'Arial, sans-serif',
      userSelect: 'none'
    });

    // 拖拽相关变量
    let isDragging = false;
    let isMouseDown = false;
    let dragTimer = null;
    let startX = 0;
    let startY = 0;
    let hasMoved = false;
    let canDrag = false;

    // 悬停效果 - 完全显示
    btn.addEventListener('mouseenter', () => {
      if (!isDragging) {
        // 判断当前在哪个边，完全显示出来
        const currentRight = btn.style.right;
        const currentLeft = btn.style.left;
        const currentTop = btn.style.top;
        const currentBottom = btn.style.bottom;
        
        if (currentRight !== 'auto' && parseInt(currentRight) < 0) {
          btn.style.right = '8px';
        } else if (currentLeft !== 'auto' && parseInt(currentLeft) < 0) {
          btn.style.left = '8px';
        } else if (currentTop !== 'auto' && parseInt(currentTop) < 0) {
          btn.style.top = '8px';
        } else if (currentBottom !== 'auto' && parseInt(currentBottom) < 0) {
          btn.style.bottom = '8px';
        }
        
        btn.style.transform = 'scale(1.15)';
        btn.style.boxShadow = getShadow('4px 12px', 0.6);
      }
    });

    btn.addEventListener('mouseleave', () => {
      if (!isDragging) {
        // 恢复半隐藏状态
        const currentRight = btn.style.right;
        const currentLeft = btn.style.left;
        const currentTop = btn.style.top;
        const currentBottom = btn.style.bottom;
        
        if (currentRight !== 'auto' && parseInt(currentRight) >= 0) {
          btn.style.right = '-16px';
        } else if (currentLeft !== 'auto' && parseInt(currentLeft) >= 0) {
          btn.style.left = '-16px';
        } else if (currentTop !== 'auto' && parseInt(currentTop) >= 0) {
          btn.style.top = '-16px';
        } else if (currentBottom !== 'auto' && parseInt(currentBottom) >= 0) {
          btn.style.bottom = '-16px';
        }
        
        btn.style.transform = 'scale(1)';
        btn.style.boxShadow = getShadow('3px 8px', 0.4);
      }
    });

    // 鼠标按下 - 开始计时
    btn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      isMouseDown = true;
      startX = e.clientX;
      startY = e.clientY;
      hasMoved = false;
      canDrag = false;
      
      // 500ms 后允许拖拽
      dragTimer = setTimeout(() => {
        if (isMouseDown) {
          canDrag = true;
          btn.style.cursor = 'grab';
          // 轻微提示可以拖拽了
          btn.style.transform = 'scale(1.1)';
        }
      }, 500);
    });

    // 鼠标移动 - 检查是否可以拖拽
    document.addEventListener('mousemove', (e) => {
      if (!isMouseDown) return;

      const moveX = Math.abs(e.clientX - startX);
      const moveY = Math.abs(e.clientY - startY);
      
      // 只有在允许拖拽且移动超过阈值时才开始拖拽
      if (canDrag && !isDragging && (moveX > 5 || moveY > 5)) {
        isDragging = true;
        hasMoved = true;
        btn.style.cursor = 'grabbing';
        btn.style.transition = 'none';
        btn.style.transform = 'scale(1.05)';
        btn.style.boxShadow = getShadow('8px 20px', 0.8);
      }

      if (isDragging) {
        const x = e.clientX;
        const y = e.clientY;
        const btnSize = 32;

        // 计算新位置（确保不超出视口）
        const maxX = window.innerWidth - btnSize;
        const maxY = window.innerHeight - btnSize;
        
        let newX = Math.max(0, Math.min(x - btnSize/2, maxX));
        let newY = Math.max(0, Math.min(y - btnSize/2, maxY));

        // 更新位置
        btn.style.left = newX + 'px';
        btn.style.top = newY + 'px';
        btn.style.right = 'auto';
        btn.style.bottom = 'auto';
      }
    });

    // 鼠标释放 - 结束拖拽或触发点击
    document.addEventListener('mouseup', (e) => {
      if (!isMouseDown) return;

      // 清除拖拽计时器
      if (dragTimer) {
        clearTimeout(dragTimer);
        dragTimer = null;
      }

      if (isDragging) {
        // 拖拽结束，保存位置
        isDragging = false;
        btn.style.cursor = 'grab';
        btn.style.transition = 'all 0.3s ease';
        btn.style.transform = 'scale(1)';
        btn.style.boxShadow = getShadow('4px 12px', 0.4);

        // 吸附到最近的边缘
        const rect = btn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        let position = {};
        
        // 判断靠近哪个边
        const distToLeft = centerX;
        const distToRight = viewportWidth - centerX;
        const distToTop = centerY;
        const distToBottom = viewportHeight - centerY;
        
        const minDist = Math.min(distToLeft, distToRight, distToTop, distToBottom);

        if (minDist === distToLeft) {
          // 吸附到左边，半隐藏
          position = { left: '-16px', top: rect.top + 'px', right: 'auto', bottom: 'auto' };
        } else if (minDist === distToRight) {
          // 吸附到右边，半隐藏
          position = { right: '-16px', top: rect.top + 'px', left: 'auto', bottom: 'auto' };
        } else if (minDist === distToTop) {
          // 吸附到顶部，半隐藏
          position = { top: '-16px', left: rect.left + 'px', right: 'auto', bottom: 'auto' };
        } else {
          // 吸附到底部，半隐藏
          position = { bottom: '-16px', left: rect.left + 'px', right: 'auto', top: 'auto' };
        }

        // 应用新位置
        Object.assign(btn.style, position);

        // 保存位置到存储
        chrome.storage.local.set({ floatBtnPosition: position });
      } else if (!hasMoved && !canDrag) {
        // 短按且未移动，触发点击事件
        chrome.runtime.sendMessage({ type: 'OPEN_CHAT' });
      }

      // 重置状态
      isMouseDown = false;
      hasMoved = false;
      canDrag = false;
    });

    document.body.appendChild(btn);

    // 初始加载主题
    chrome.storage.sync.get(['ai_cfg'], (syncResult) => {
      const cfg = syncResult.ai_cfg || {};
      applyTheme(cfg.theme);
    });

    // 监听主题更新并实时同步悬浮按钮
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'sync' || !changes.ai_cfg) return;
      const nextCfg = changes.ai_cfg.newValue || {};
      applyTheme(nextCfg.theme);
    });
  });
})();
