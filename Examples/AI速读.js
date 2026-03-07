// ==UserScript==
// @name         通用网页AI速读
// @namespace    http://tampermonkey.net/
// @version      2.5.4
// @description  在任意网页上使用AI总结和对话功能
// @author       jaleeffy
// @match        *://*/*
// @icon         data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="75" font-size="75">💡</text></svg>
// @require      https://cdn.jsdelivr.net/npm/marked/marked.min.js
// @require      https://cdn.jsdelivr.net/npm/dompurify/dist/purify.min.js
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_setClipboard
// @grant        GM_download
// @grant        GM_xmlhttpRequest
// @connect      *
// @license      MIT
// ==/UserScript==

(function() {
    'use strict';

    const STYLES = `
        :host {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;

            --primary: #52a67d;
            --primary-light: #6bc299;
            --primary-dark: #3d8a64;
            --primary-gradient: linear-gradient(135deg, #52a67d 0%, #6bc299 50%, #5bb88a 100%);
            --primary-glow: rgba(82, 166, 125, 0.35);

            --success: #2d9d78;
            --success-light: #d1fae5;
            --danger: #dc4446;
            --danger-light: #fef2f2;
            --warning: #d4a054;

            --bg-base: #f5f9f7;
            --bg-card: #ffffff;
            --bg-glass: rgba(255, 255, 255, 0.88);
            --bg-glass-dark: rgba(245, 249, 247, 0.96);
            --bg-hover: rgba(82, 166, 125, 0.08);
            --bg-active: rgba(82, 166, 125, 0.12);
            --bg-setting: #eff5f2;
            --bg-input: #ffffff;
            --border-light: rgba(82, 166, 125, 0.12);
            --border-medium: rgba(82, 166, 125, 0.2);

            --shadow-sm: 0 1px 3px rgba(61, 138, 100, 0.06), 0 1px 2px rgba(61, 138, 100, 0.08);
            --shadow-md: 0 4px 12px -2px rgba(61, 138, 100, 0.12), 0 2px 6px -2px rgba(61, 138, 100, 0.08);
            --shadow-lg: 0 12px 40px -8px rgba(61, 138, 100, 0.18), 0 4px 12px -4px rgba(61, 138, 100, 0.08);
            --shadow-xl: 0 20px 50px -12px rgba(61, 138, 100, 0.25), 0 0 0 1px rgba(82, 166, 125, 0.05);
            --shadow-glow: 0 4px 20px var(--primary-glow), 0 0 0 1px rgba(82, 166, 125, 0.1);

            --text-main: #1f3a2e;
            --text-sec: #4a6456;
            --text-muted: #7a9488;
            --text-inverse: #ffffff;

            --sidebar-width: 420px;
            --btn-size: 26px;
            --btn-height: 35px;
            --radius-sm: 10px;
            --radius-md: 14px;
            --radius-lg: 18px;
            --radius-xl: 24px;
            --radius-full: 9999px;

            --transition-fast: 0.15s cubic-bezier(0.4, 0, 0.2, 1);
            --transition-normal: 0.25s cubic-bezier(0.4, 0, 0.2, 1);
            --transition-slow: 0.35s cubic-bezier(0.4, 0, 0.2, 1);
        }

        :host(.dark-theme) {
            --bg-base: #1a1f1c;
            --bg-card: #232a26;
            --bg-glass: rgba(35, 42, 38, 0.92);
            --bg-glass-dark: rgba(26, 31, 28, 0.96);
            --bg-hover: rgba(107, 194, 153, 0.12);
            --bg-active: rgba(107, 194, 153, 0.18);
            --bg-setting: #1e2421;
            --bg-input: #2a3330;
            --border-light: rgba(107, 194, 153, 0.15);
            --border-medium: rgba(107, 194, 153, 0.25);

            --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.2);
            --shadow-md: 0 4px 12px -2px rgba(0, 0, 0, 0.3);
            --shadow-lg: 0 12px 40px -8px rgba(0, 0, 0, 0.4);
            --shadow-xl: 0 20px 50px -12px rgba(0, 0, 0, 0.5);

            --text-main: #e8f5ef;
            --text-sec: #a8c9b8;
            --text-muted: #6d8a7a;
        }

        :host(.orange-theme) {
            --primary: #e8744f;
            --primary-light: #ff8c66;
            --primary-dark: #d45d38;
            --primary-gradient: linear-gradient(135deg, #e8744f 0%, #ff8c66 50%, #f07d56 100%);
            --primary-glow: rgba(232, 116, 79, 0.35);

            --bg-base: #fff8f5;
            --bg-card: #ffffff;
            --bg-glass: rgba(255, 255, 255, 0.88);
            --bg-glass-dark: rgba(255, 248, 245, 0.96);
            --bg-hover: rgba(232, 116, 79, 0.08);
            --bg-active: rgba(232, 116, 79, 0.12);
            --bg-setting: #fff0eb;
            --bg-input: #ffffff;
            --border-light: rgba(232, 116, 79, 0.12);
            --border-medium: rgba(232, 116, 79, 0.2);

            --shadow-sm: 0 1px 3px rgba(212, 93, 56, 0.06), 0 1px 2px rgba(212, 93, 56, 0.08);
            --shadow-md: 0 4px 12px -2px rgba(212, 93, 56, 0.12), 0 2px 6px -2px rgba(212, 93, 56, 0.08);
            --shadow-lg: 0 12px 40px -8px rgba(212, 93, 56, 0.18), 0 4px 12px -4px rgba(212, 93, 56, 0.08);
            --shadow-xl: 0 20px 50px -12px rgba(212, 93, 56, 0.25), 0 0 0 1px rgba(232, 116, 79, 0.05);
            --shadow-glow: 0 4px 20px var(--primary-glow), 0 0 0 1px rgba(232, 116, 79, 0.1);

            --text-main: #3d2520;
            --text-sec: #6b4d44;
            --text-muted: #9c7a6e;
        }

        :host(.brown-theme) {
            --primary: #c96442;
            --primary-light: #e07d5c;
            --primary-dark: #a84d32;
            --primary-gradient: linear-gradient(135deg, #c96442 0%, #e08860 50%, #d4724e 100%);
            --primary-glow: rgba(201, 100, 66, 0.35);

            --bg-base: #faf8f6;
            --bg-card: #ffffff;
            --bg-glass: rgba(255, 255, 255, 0.88);
            --bg-glass-dark: rgba(250, 248, 246, 0.96);
            --bg-hover: rgba(201, 100, 66, 0.08);
            --bg-active: rgba(201, 100, 66, 0.12);
            --bg-setting: #f5f2ef;
            --bg-input: #ffffff;
            --border-light: rgba(201, 100, 66, 0.12);
            --border-medium: rgba(201, 100, 66, 0.2);

            --shadow-sm: 0 1px 3px rgba(168, 77, 50, 0.06), 0 1px 2px rgba(168, 77, 50, 0.08);
            --shadow-md: 0 4px 12px -2px rgba(168, 77, 50, 0.12), 0 2px 6px -2px rgba(168, 77, 50, 0.08);
            --shadow-lg: 0 12px 40px -8px rgba(168, 77, 50, 0.18), 0 4px 12px -4px rgba(168, 77, 50, 0.08);
            --shadow-xl: 0 20px 50px -12px rgba(168, 77, 50, 0.25), 0 0 0 1px rgba(201, 100, 66, 0.05);
            --shadow-glow: 0 4px 20px var(--primary-glow), 0 0 0 1px rgba(201, 100, 66, 0.1);

            --text-main: #2d2520;
            --text-sec: #6b5d54;
            --text-muted: #9c8b80;
        }

        :host(.brown-theme.dark-theme) {
            --bg-base: #1a1614;
            --bg-card: #252220;
            --bg-glass: rgba(37, 34, 32, 0.92);
            --bg-glass-dark: rgba(26, 22, 20, 0.96);
            --bg-hover: rgba(224, 125, 92, 0.12);
            --bg-active: rgba(224, 125, 92, 0.18);
            --bg-setting: #1e1b19;
            --bg-input: #2d2926;
            --border-light: rgba(224, 125, 92, 0.15);
            --border-medium: rgba(224, 125, 92, 0.25);

            --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.2);
            --shadow-md: 0 4px 12px -2px rgba(0, 0, 0, 0.3);
            --shadow-lg: 0 12px 40px -8px rgba(0, 0, 0, 0.4);
            --shadow-xl: 0 20px 50px -12px rgba(0, 0, 0, 0.5);

            --text-main: #f5f0eb;
            --text-sec: #b8a99d;
            --text-muted: #7a6d64;
        }

        :host(.gold-theme) {
            --primary: #E3A043;
            --primary-light: #ffb85c;
            --primary-dark: #d48f35;
            --primary-gradient: linear-gradient(135deg, #E3A043 0%, #ffb85c 50%, #eca84c 100%);
            --primary-glow: rgba(227, 160, 67, 0.35);

            --bg-base: #F9FAFB;
            --bg-card: #FFFFFF;
            --bg-glass: rgba(255, 255, 255, 0.95);
            --bg-glass-dark: rgba(255, 255, 255, 0.98);
            --bg-hover: #F2F2F2;
            --bg-active: #E5E7EB;
            --bg-setting: #F9FAFB;
            --bg-input: #FFFFFF;
            --border-light: #E5E7EB;
            --border-medium: #D1D5DB;

            --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
            --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.04);
            --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04);
            --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            --shadow-glow: 0 0 0 1px rgba(0,0,0,0.05);

            --text-main: #111827;
            --text-sec: #4B5563;
            --text-muted: #9CA3AF;
        }

        :host(.gold-theme.dark-theme) {
            --primary: #E3A043;
            --primary-light: #ffb85c;
            --primary-dark: #d48f35;

            --bg-base: #111111;
            --bg-card: #1E1E1E;
            --bg-glass: rgba(30, 30, 30, 0.95);
            --bg-glass-dark: rgba(20, 20, 20, 0.98);
            --bg-hover: #2D2D2D;
            --bg-active: #374151;
            --bg-setting: #111111;
            --bg-input: #2D2D2D;
            --border-light: #374151;
            --border-medium: #4B5563;

            --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.5);
            --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.5);
            --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.5);
            --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.5);

            --text-main: #F3F4F6;
            --text-sec: #D1D5DB;
            --text-muted: #6B7280;
        }

        :host(.mono-theme) {
            --primary: #2c2c2c;
            --primary-light: #404040;
            --primary-dark: #1a1a1a;
            --primary-gradient: linear-gradient(135deg, #2c2c2c 0%, #404040 50%, #333333 100%);
            --primary-glow: rgba(44, 44, 44, 0.25);

            --success: #2d9d78;
            --success-light: #d1fae5;
            --danger: #dc4446;
            --danger-light: #fef2f2;
            --warning: #d4a054;

            --bg-base: #fafafa;
            --bg-card: #ffffff;
            --bg-glass: rgba(255, 255, 255, 0.95);
            --bg-glass-dark: rgba(250, 250, 250, 0.98);
            --bg-hover: #f5f5f5;
            --bg-active: #e8e8e8;
            --bg-setting: #f7f7f7;
            --bg-input: #ffffff;
            --border-light: #e0e0e0;
            --border-medium: #d0d0d0;

            --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.06);
            --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.08);
            --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);
            --shadow-xl: 0 16px 48px rgba(0, 0, 0, 0.16);
            --shadow-glow: 0 0 0 1px rgba(0, 0, 0, 0.08);

            --text-main: #1a1a1a;
            --text-sec: #4a4a4a;
            --text-muted: #8a8a8a;
            --text-inverse: #ffffff;
        }

        :host(.mono-theme.dark-theme) {
            --primary: #e0e0e0;
            --primary-light: #f5f5f5;
            --primary-dark: #c0c0c0;
            --primary-gradient: linear-gradient(135deg, #e0e0e0 0%, #f5f5f5 50%, #e8e8e8 100%);
            --primary-glow: rgba(224, 224, 224, 0.15);

            --bg-base: #0a0a0a;
            --bg-card: #1a1a1a;
            --bg-glass: rgba(26, 26, 26, 0.95);
            --bg-glass-dark: rgba(10, 10, 10, 0.98);
            --bg-hover: #2a2a2a;
            --bg-active: #3a3a3a;
            --bg-setting: #0f0f0f;
            --bg-input: #1f1f1f;
            --border-light: #2a2a2a;
            --border-medium: #3a3a3a;

            --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.8);
            --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.9);
            --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.95);
            --shadow-xl: 0 16px 48px rgba(0, 0, 0, 1);
            --shadow-glow: 0 0 0 1px rgba(255, 255, 255, 0.1);

            --text-main: #f0f0f0;
            --text-sec: #b0b0b0;
            --text-muted: #707070;
            --text-inverse: #0a0a0a;
        }

        * { box-sizing: border-box; }

        .sidebar-panel {
            position: fixed;
            top: 0;
            bottom: 0;
            width: var(--sidebar-width);
            background: var(--bg-glass-dark);
            backdrop-filter: blur(24px) saturate(180%);
            -webkit-backdrop-filter: blur(24px) saturate(180%);
            box-shadow: var(--shadow-xl);
            z-index: 9998;
            display: flex;
            flex-direction: column;
            transition: transform var(--transition-slow);
            border: 1px solid var(--border-light);
        }
        .panel-left {
            left: 0;
            border-left: none;
            border-radius: 0 var(--radius-xl) var(--radius-xl) 0;
            transform: translateX(-100%);
        }
        .panel-left.open { transform: translateX(0); }
        .panel-right {
            right: 0;
            border-right: none;
            border-radius: var(--radius-xl) 0 0 var(--radius-xl);
            transform: translateX(100%);
        }
        .panel-right.open { transform: translateX(0); }

        #toggle-btn {
            position: fixed;
            width: var(--btn-size);
            height: var(--btn-height);
            background: var(--primary-gradient);
            color: white;
            box-shadow: var(--shadow-glow);
            z-index: 9999;
            cursor: grab;
            display: flex;
            align-items: center;
            justify-content: center;
            user-select: none;
            transition: all var(--transition-normal);
            border: 2px solid rgba(255, 255, 255, 0.2);
            outline: none;
        }
        #toggle-btn::before {
            content: '';
            position: absolute;
            inset: -3px;
            border-radius: inherit;
            background: var(--primary-gradient);
            opacity: 0;
            z-index: -1;
            filter: blur(12px);
            transition: opacity var(--transition-normal);
        }
        #toggle-btn:hover {
            transform: scale(1.08);
            box-shadow: 0 8px 30px var(--primary-glow), 0 0 0 4px rgba(82, 166, 125, 0.15);
        }
        #toggle-btn:hover::before {
            opacity: 0.6;
        }
        #toggle-btn:active {
            cursor: grabbing;
            transform: scale(0.96);
        }
        #toggle-btn svg {
            width: 16px;
            height: 16px;
            fill: currentColor;
            transition: transform var(--transition-normal);
            filter: drop-shadow(0 2px 4px rgba(0,0,0,0.15));
        }

        .btn-snap-left { border-radius: 0 var(--radius-md) var(--radius-md) 0; }
        .btn-snap-right { border-radius: var(--radius-md) 0 0 var(--radius-md); }
        .btn-floating { border-radius: var(--radius-md); }

        #toggle-btn.arrow-flip svg { transform: rotate(180deg); }

        .resize-handle {
            position: absolute;
            top: 0;
            bottom: 0;
            width: 6px;
            cursor: col-resize;
            z-index: 10001;
            background: transparent;
            transition: background var(--transition-fast);
        }
        .resize-handle::after {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 3px;
            height: 40px;
            background: var(--primary);
            border-radius: 2px;
            opacity: 0;
            transition: opacity var(--transition-fast);
        }
        .resize-handle:hover::after { opacity: 0.5; }
        .handle-left { right: -3px; }
        .handle-right { left: -3px; }

        .header {
            padding: 20px 24px;
            border-bottom: 1px solid var(--border-light);
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: linear-gradient(to bottom, var(--bg-card), transparent);
            flex-shrink: 0;
        }
        .header-title {
            font-size: 18px;
            font-weight: 700;
            color: var(--text-main);
            display: flex;
            align-items: center;
            gap: 12px;
            letter-spacing: -0.02em;
        }
        .header-title-icon {
            width: 36px;
            height: 36px;
            background: var(--primary-gradient);
            border-radius: var(--radius-sm);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            box-shadow: var(--shadow-sm);
        }
        .header-actions { display: flex; gap: 6px; }

        .icon-btn {
            background: transparent;
            border: none;
            cursor: pointer;
            padding: 10px;
            border-radius: var(--radius-sm);
            color: var(--text-sec);
            transition: all var(--transition-fast);
            font-size: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
        }
        .icon-btn:hover {
            background: var(--bg-hover);
            color: var(--primary);
            transform: scale(1.05);
        }
        .icon-btn:active {
            transform: scale(0.95);
        }
        .icon-btn.active {
            background: var(--bg-active);
            color: var(--primary);
        }

        .icon-btn[data-tooltip]::after {
            content: attr(data-tooltip);
            position: absolute;
            bottom: -32px;
            left: 50%;
            transform: translateX(-50%) scale(0.9);
            background: var(--text-main);
            color: var(--text-inverse);
            padding: 5px 10px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 500;
            white-space: nowrap;
            opacity: 0;
            pointer-events: none;
            transition: all var(--transition-fast);
            z-index: 100;
        }
        .icon-btn[data-tooltip]:hover::after {
            opacity: 1;
            transform: translateX(-50%) scale(1);
        }

        .tab-bar {
            display: flex;
            padding: 12px 16px;
            gap: 6px;
            border-bottom: 1px solid var(--border-light);
            background: var(--bg-glass);
            flex-shrink: 0;
        }
        .tab-item {
            flex: 1;
            padding: 12px 16px;
            text-align: center;
            font-size: 13px;
            font-weight: 600;
            color: var(--text-sec);
            cursor: pointer;
            border-radius: var(--radius-sm);
            transition: all var(--transition-fast);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            position: relative;
            overflow: hidden;
        }
        .tab-item::before {
            content: '';
            position: absolute;
            inset: 0;
            background: var(--primary-gradient);
            opacity: 0;
            transition: opacity var(--transition-fast);
        }
        .tab-item:hover {
            color: var(--primary);
            background: var(--bg-hover);
        }
        .tab-item.active {
            color: var(--text-inverse);
            background: var(--primary-gradient);
            box-shadow: var(--shadow-md), inset 0 1px 0 rgba(255,255,255,0.2);
        }
        .tab-item.active::before {
            opacity: 1;
        }
        .tab-item span {
            position: relative;
            z-index: 1;
        }

        .content-area {
            flex: 1;
            overflow-y: auto;
            position: relative;
            background: var(--bg-base);
        }
        .view-page {
            padding: 24px;
            display: none;
            animation: fadeSlideIn 0.35s ease;
        }
        .view-page.active { display: block; }
        @keyframes fadeSlideIn {
            from { opacity: 0; transform: translateY(12px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .form-group { margin-bottom: 24px; }
        .form-label {
            display: block;
            font-size: 11px;
            color: var(--text-sec);
            margin-bottom: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
        }

        input, textarea, select {
            width: 100%;
            padding: 14px 18px;
            border: 2px solid var(--border-light);
            border-radius: var(--radius-md);
            font-size: 14px;
            font-family: inherit;
            background: var(--bg-input);
            box-sizing: border-box;
            transition: all var(--transition-fast);
            color: var(--text-main);
        }
        input:focus, textarea:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 4px rgba(82, 166, 125, 0.12);
            background: var(--bg-card);
        }
        input::placeholder, textarea::placeholder {
            color: var(--text-muted);
        }
        textarea {
            resize: vertical;
            min-height: 100px;
            line-height: 1.6;
        }

        .btn {
            width: 100%;
            padding: 16px 24px;
            border: none;
            border-radius: var(--radius-md);
            background: var(--primary-gradient);
            color: var(--text-inverse);
            font-weight: 600;
            font-size: 15px;
            font-family: inherit;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            transition: all var(--transition-normal);
            box-shadow: var(--shadow-glow);
            letter-spacing: 0.02em;
            position: relative;
            overflow: hidden;
        }
        .btn::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
            transition: left 0.5s;
        }
        .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 30px var(--primary-glow);
        }
        .btn:hover::before {
            left: 100%;
        }
        .btn:active {
            transform: translateY(0) scale(0.98);
        }
        .btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }

        .btn-secondary {
            background: var(--bg-card);
            color: var(--text-main);
            box-shadow: var(--shadow-sm);
            border: 2px solid var(--border-light);
        }
        .btn-secondary:hover {
            background: var(--bg-hover);
            border-color: var(--primary);
            box-shadow: var(--shadow-md);
        }

        .btn-xs {
            padding: 8px 14px;
            font-size: 12px;
            font-family: inherit;
            background: var(--bg-card);
            color: var(--text-main);
            border-radius: var(--radius-sm);
            border: 1.5px solid var(--border-light);
            cursor: pointer;
            white-space: nowrap;
            font-weight: 600;
            transition: all var(--transition-fast);
        }
        .btn-xs:hover {
            background: var(--primary);
            color: var(--text-inverse);
            border-color: var(--primary);
            transform: translateY(-1px);
        }

        .result-box {
            margin-top: 20px;
            padding: 24px;
            padding-bottom: 60px;
            background: var(--bg-card);
            border: 1px solid var(--border-light);
            border-radius: var(--radius-lg);
            font-size: 14px;
            line-height: 1.8;
            color: var(--text-main);
            min-height: 180px;
            word-break: break-word;
            box-shadow: var(--shadow-sm);
            position: relative;
            transition: max-height var(--transition-normal);
        }
        .result-box.collapsed {
            max-height: 500px;
            overflow: hidden;
        }
        .result-box.collapsed::after {
            content: '';
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            height: 100px;
            background: linear-gradient(to bottom, transparent, var(--bg-card) 70%);
            pointer-events: none;
        }
        .result-box.empty {
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--text-muted);
            font-size: 13px;
            text-align: center;
            background: linear-gradient(135deg, var(--bg-card) 0%, var(--bg-base) 100%);
        }

        .result-actions {
            position: absolute;
            top: 12px;
            right: 12px;
            display: flex;
            gap: 6px;
            opacity: 0;
            transition: opacity var(--transition-fast);
            z-index: 10;
        }
        .result-box:hover .result-actions {
            opacity: 1;
        }
        .result-box.collapsed .result-actions {
            opacity: 1;
        }
        .result-action-btn {
            padding: 6px 12px;
            font-size: 11px;
            font-family: inherit;
            background: var(--bg-glass);
            color: var(--text-sec);
            border: 1px solid var(--border-light);
            border-radius: var(--radius-sm);
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 4px;
            transition: all var(--transition-fast);
            backdrop-filter: blur(8px);
        }
        .result-action-btn:hover {
            background: var(--primary);
            color: var(--text-inverse);
            border-color: var(--primary);
        }
        .result-action-btn.copied {
            background: var(--success);
            color: var(--text-inverse);
            border-color: var(--success);
        }

        .result-expand-btn {
            position: absolute;
            bottom: 12px;
            left: 50%;
            transform: translateX(-50%);
            padding: 8px 20px;
            font-size: 12px;
            font-family: inherit;
            background: var(--primary-gradient);
            color: var(--text-inverse);
            border: none;
            border-radius: var(--radius-full);
            cursor: pointer;
            display: none;
            align-items: center;
            gap: 6px;
            transition: all var(--transition-normal);
            box-shadow: var(--shadow-md);
            font-weight: 600;
            z-index: 10;
        }
        .result-box.collapsed .result-expand-btn {
            display: flex;
        }
        .result-expand-btn:hover {
            transform: translateX(-50%) translateY(-2px);
            box-shadow: var(--shadow-lg);
        }
        .result-expand-btn svg {
            width: 14px;
            height: 14px;
            fill: currentColor;
            transition: transform var(--transition-normal);
        }
        .result-box.collapsed .result-expand-btn svg {
            transform: rotate(180deg);
        }

        .result-box h1, .result-box h2, .result-box h3 {
            margin: 20px 0 12px;
            font-weight: 700;
            color: var(--text-main);
            letter-spacing: -0.02em;
        }
        .result-box h1 { font-size: 1.5em; }
        .result-box h2 { font-size: 1.25em; border-bottom: 2px solid var(--border-light); padding-bottom: 8px; }
        .result-box h3 { font-size: 1.1em; color: var(--primary); }
        .result-box p { margin-bottom: 14px; }
        .result-box ul, .result-box ol { padding-left: 24px; margin: 12px 0; }
        .result-box li { margin-bottom: 8px; }
        .result-box li::marker { color: var(--primary); }
        .result-box code {
            background: var(--bg-hover);
            padding: 3px 8px;
            border-radius: 6px;
            font-family: 'SF Mono', 'Consolas', 'Monaco', 'Courier New', monospace;
            color: var(--primary-dark);
            font-size: 0.88em;
            border: 1px solid var(--border-light);
        }
        .result-box pre {
            background: linear-gradient(135deg, #2d2520 0%, #3d332c 100%);
            padding: 18px;
            border-radius: var(--radius-md);
            overflow-x: auto;
            color: #f5f0eb;
            border: 1px solid rgba(255,255,255,0.1);
        }
        .result-box pre code {
            background: none;
            color: #f5f0eb;
            padding: 0;
            border: none;
        }
        .result-box blockquote {
            border-left: 4px solid var(--primary);
            margin: 16px 0;
            padding: 14px 20px;
            color: var(--text-sec);
            background: var(--bg-hover);
            border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
            font-style: italic;
        }
        .result-box a {
            color: var(--primary);
            text-decoration: none;
            border-bottom: 1px solid var(--primary-light);
            transition: all var(--transition-fast);
        }
        .result-box a:hover {
            color: var(--primary-dark);
            border-bottom-color: var(--primary-dark);
        }
        .result-box strong {
            color: var(--primary-dark);
            font-weight: 600;
        }
        
        .result-box table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            font-size: 13px;
            box-shadow: var(--shadow-sm);
            border-radius: var(--radius-md);
            overflow: hidden;
            background: var(--bg-card);
        }
        .result-box table thead {
            background: var(--primary-gradient);
            color: var(--text-inverse);
        }
        .result-box table thead th {
            padding: 14px 16px;
            text-align: left;
            font-weight: 600;
            font-size: 13px;
            letter-spacing: 0.02em;
            border-bottom: 2px solid var(--primary-dark);
        }
        .result-box table tbody tr {
            border-bottom: 1px solid var(--border-light);
            transition: background var(--transition-fast);
        }
        .result-box table tbody tr:last-child {
            border-bottom: none;
        }
        .result-box table tbody tr:hover {
            background: var(--bg-hover);
        }
        .result-box table tbody td {
            padding: 12px 16px;
            vertical-align: top;
            line-height: 1.6;
        }
        .result-box table tbody td:first-child {
            font-weight: 500;
            color: var(--text-main);
        }
        .result-box table tbody td strong {
            color: var(--primary);
            font-weight: 600;
        }
        .result-box table tbody td code {
            background: var(--bg-hover);
            padding: 2px 6px;
            border-radius: 4px;
            font-family: 'SF Mono', 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 0.9em;
        }
        
        /* 响应式表格 */
        @media (max-width: 600px) {
            .result-box table {
                font-size: 12px;
            }
            .result-box table thead th,
            .result-box table tbody td {
                padding: 10px 12px;
            }
        }

        .chat-container {
            display: flex;
            flex-direction: column;
            height: 100%;
            position: relative;
        }

        .chat-toolbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-bottom: 14px;
            border-bottom: 1px solid var(--border-light);
            margin-bottom: 14px;
        }
        .chat-toolbar-title {
            font-size: 13px;
            color: var(--text-sec);
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .chat-toolbar-title .msg-count {
            background: var(--primary-gradient);
            color: var(--text-inverse);
            font-size: 11px;
            padding: 3px 10px;
            border-radius: var(--radius-full);
            font-weight: 700;
            box-shadow: var(--shadow-sm);
        }
        .btn-clear {
            padding: 8px 14px;
            font-size: 12px;
            font-family: inherit;
            background: var(--danger-light);
            color: var(--danger);
            border-radius: var(--radius-sm);
            border: 1px solid transparent;
            cursor: pointer;
            font-weight: 600;
            transition: all var(--transition-fast);
            display: flex;
            align-items: center;
            gap: 5px;
        }
        .btn-clear:hover {
            background: var(--danger);
            color: var(--text-inverse);
            transform: scale(1.02);
        }

        .chat-messages-wrapper {
            flex: 1;
            position: relative;
            overflow: hidden;
        }

        .chat-messages {
            height: 100%;
            overflow-y: auto;
            padding: 16px 0;
        }
        .chat-list { display: flex; flex-direction: column; gap: 18px; }

        .bubble {
            padding: 16px 20px;
            border-radius: var(--radius-lg);
            font-size: 14px;
            line-height: 1.75;
            max-width: 88%;
            word-break: break-word;
            box-shadow: var(--shadow-sm);
            animation: bubbleIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
            position: relative;
        }
        @keyframes bubbleIn {
            from { opacity: 0; transform: translateY(15px) scale(0.92); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .bubble-user {
            align-self: flex-end;
            background: var(--primary-gradient);
            color: var(--text-inverse);
            border-bottom-right-radius: 6px;
            box-shadow: var(--shadow-glow);
        }
        .bubble-ai {
            align-self: flex-start;
            background: var(--bg-card);
            border: 1px solid var(--border-light);
            color: var(--text-main);
            border-bottom-left-radius: 6px;
        }

        .bubble-ai h1, .bubble-ai h2, .bubble-ai h3 { margin: 12px 0 8px; }
        .bubble-ai p { margin-bottom: 10px; }
        .bubble-ai p:last-child { margin-bottom: 0; }
        .bubble-ai code {
            background: var(--bg-hover);
            padding: 2px 6px;
            border-radius: 4px;
            font-family: 'SF Mono', 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 0.85em;
        }
        
        .bubble-ai table {
            width: 100%;
            border-collapse: collapse;
            margin: 12px 0;
            font-size: 12px;
            box-shadow: var(--shadow-sm);
            border-radius: var(--radius-sm);
            overflow: hidden;
        }
        .bubble-ai table thead {
            background: var(--primary-gradient);
            color: var(--text-inverse);
        }
        .bubble-ai table thead th {
            padding: 10px 12px;
            text-align: left;
            font-weight: 600;
            font-size: 12px;
        }
        .bubble-ai table tbody tr {
            border-bottom: 1px solid var(--border-light);
        }
        .bubble-ai table tbody tr:last-child {
            border-bottom: none;
        }
        .bubble-ai table tbody td {
            padding: 8px 12px;
            vertical-align: top;
            line-height: 1.5;
        }

        .bubble-ai .thinking-block {
            margin: -6px -8px 12px;
            border-radius: var(--radius-sm);
        }
        .bubble-ai .thinking-block:last-child {
            margin-bottom: -6px;
        }
        .bubble-ai .thinking-header {
            padding: 8px 12px;
        }
        .bubble-ai .thinking-preview {
            padding: 0 12px 10px;
            font-size: 11px;
        }
        .bubble-ai .thinking-content-inner {
            padding: 10px 12px 12px;
            font-size: 11px;
            max-height: 300px;
        }

        .scroll-buttons {
            position: absolute;
            right: 10px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            z-index: 10;
            transition: all var(--transition-normal);
        }
        .scroll-buttons.top-area { top: 10px; }
        .scroll-buttons.bottom-area { bottom: 10px; }
        .scroll-btn {
            width: 36px;
            height: 36px;
            border-radius: var(--radius-full);
            background: var(--bg-card);
            border: 1px solid var(--border-light);
            box-shadow: var(--shadow-md);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--text-sec);
            transition: all var(--transition-fast);
            opacity: 0;
            transform: scale(0.8);
            pointer-events: none;
        }
        .scroll-btn.visible {
            opacity: 1;
            transform: scale(1);
            pointer-events: auto;
        }
        .scroll-btn:hover {
            background: var(--primary);
            color: var(--text-inverse);
            border-color: var(--primary);
            box-shadow: var(--shadow-glow);
            transform: scale(1.1);
        }
        .scroll-btn.generating {
            background: var(--primary-gradient);
            color: var(--text-inverse);
            border-color: var(--primary);
            box-shadow: var(--shadow-glow);
            animation: pulse-btn 1.5s ease-in-out infinite;
        }
        .scroll-btn.generating::after {
            content: '新内容';
            position: absolute;
            right: 42px;
            background: var(--primary-gradient);
            color: white;
            font-size: 10px;
            font-weight: 600;
            padding: 4px 10px;
            border-radius: 12px;
            white-space: nowrap;
            box-shadow: var(--shadow-md);
            animation: fadeIn 0.3s ease;
        }
        @keyframes pulse-btn {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.08); }
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateX(10px); }
            to { opacity: 1; transform: translateX(0); }
        }
        .scroll-btn svg {
            width: 18px;
            height: 18px;
            fill: currentColor;
        }

        .chat-input-area {
            border-top: 1px solid var(--border-light);
            padding: 18px 0 0;
            flex-shrink: 0;
            background: linear-gradient(to top, var(--bg-base), transparent);
        }
        .chat-input-row { display: flex; gap: 14px; align-items: flex-end; }
        .chat-input {
            flex: 1;
            min-height: 52px;
            max-height: 140px;
            border-radius: var(--radius-xl);
            padding: 16px 22px;
            resize: none;
            border: 2px solid var(--border-light);
            font-size: 14px;
            line-height: 1.5;
            transition: all var(--transition-fast);
        }
        .chat-input:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 4px rgba(82, 166, 125, 0.12);
        }
        .chat-input:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            background: var(--bg-setting);
        }
        .chat-input::placeholder {
            color: var(--text-muted);
            font-style: italic;
        }

        .thinking-block {
            margin-bottom: 16px;
            border-radius: var(--radius-md);
            overflow: hidden;
            background: linear-gradient(135deg, rgba(82, 166, 125, 0.05) 0%, rgba(82, 166, 125, 0.02) 100%);
            border: 1px solid rgba(82, 166, 125, 0.12);
            transition: all var(--transition-normal);
        }
        .thinking-block:hover {
            border-color: rgba(82, 166, 125, 0.22);
            box-shadow: 0 2px 12px rgba(82, 166, 125, 0.06);
        }
        .thinking-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 10px 14px;
            cursor: pointer;
            user-select: none;
            transition: background var(--transition-fast);
        }
        .thinking-header:hover {
            background: rgba(82, 166, 125, 0.05);
        }
        .thinking-header-left {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .thinking-icon {
            width: 24px;
            height: 24px;
            border-radius: 6px;
            background: var(--primary-gradient);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            box-shadow: var(--shadow-sm);
            flex-shrink: 0;
        }
        .thinking-title {
            font-size: 12px;
            font-weight: 600;
            color: var(--primary-dark);
        }
        .thinking-status {
            font-size: 10px;
            color: var(--text-muted);
            background: rgba(82, 166, 125, 0.1);
            padding: 2px 8px;
            border-radius: 10px;
            margin-left: 6px;
        }
        .thinking-block.streaming .thinking-status {
            background: var(--primary);
            color: white;
            animation: status-pulse 1.2s ease-in-out infinite;
        }
        @keyframes status-pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.6; }
        }
        .thinking-toggle {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            background: rgba(82, 166, 125, 0.08);
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all var(--transition-fast);
            flex-shrink: 0;
        }
        .thinking-toggle:hover {
            background: rgba(82, 166, 125, 0.15);
        }
        .thinking-toggle svg {
            width: 12px;
            height: 12px;
            fill: var(--primary);
            transition: transform var(--transition-normal);
        }
        .thinking-block.expanded .thinking-toggle svg {
            transform: rotate(180deg);
        }

        .thinking-preview {
            padding: 0 14px 12px;
            font-size: 12px;
            line-height: 1.5;
            color: var(--text-muted);
            max-height: 4.5em;
            overflow: hidden;
            position: relative;
        }
        .thinking-preview p {
            margin: 0 0 4px;
            font-size: 12px;
        }
        .thinking-preview p:last-child {
            margin-bottom: 0;
        }
        .thinking-preview::after {
            content: '';
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            height: 24px;
            background: linear-gradient(to bottom, transparent, rgba(253, 250, 247, 0.98));
            pointer-events: none;
        }
        .thinking-block.expanded .thinking-preview {
            display: none;
        }

        .thinking-content {
            max-height: 0;
            overflow: hidden;
            transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .thinking-block.expanded .thinking-content {
            max-height: 5000px;
        }
        .thinking-content-inner {
            padding: 12px 14px 14px;
            font-size: 12px;
            line-height: 1.7;
            color: var(--text-sec);
            border-top: 1px dashed rgba(82, 166, 125, 0.12);
            max-height: 400px;
            overflow-y: auto;
        }
        .thinking-content-inner p {
            margin-bottom: 8px;
            font-size: 12px;
        }
        .thinking-content-inner p:last-child {
            margin-bottom: 0;
        }
        .thinking-content-inner h1,
        .thinking-content-inner h2,
        .thinking-content-inner h3 {
            font-size: 13px;
            margin: 10px 0 6px;
            color: var(--primary-dark);
        }
        .thinking-content-inner ul,
        .thinking-content-inner ol {
            padding-left: 18px;
            margin: 6px 0;
        }
        .thinking-content-inner li {
            margin-bottom: 4px;
            font-size: 12px;
        }
        .thinking-content-inner code {
            font-family: 'SF Mono', 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 11px;
            background: rgba(82, 166, 125, 0.08);
            padding: 1px 5px;
            border-radius: 3px;
        }
        .thinking-content-inner pre {
            background: rgba(45, 37, 32, 0.9);
            padding: 10px;
            border-radius: 6px;
            overflow-x: auto;
            font-size: 11px;
        }
        .thinking-content-inner pre code {
            background: none;
            padding: 0;
        }
        .thinking-content-inner::-webkit-scrollbar {
            width: 3px;
        }
        .thinking-content-inner::-webkit-scrollbar-track {
            background: transparent;
        }
        .thinking-content-inner::-webkit-scrollbar-thumb {
            background: rgba(82, 166, 125, 0.25);
            border-radius: 2px;
        }
        .thinking-content-inner::-webkit-scrollbar-thumb:hover {
            background: rgba(82, 166, 125, 0.4);
        }

        .thinking-block.streaming .thinking-icon {
            animation: pulse-glow 1.5s ease-in-out infinite;
        }
        @keyframes pulse-glow {
            0%, 100% { box-shadow: var(--shadow-sm); }
            50% { box-shadow: 0 0 10px var(--primary-glow); }
        }

        :host(.dark-theme) .thinking-block {
            background: linear-gradient(135deg, rgba(107, 194, 153, 0.06) 0%, rgba(107, 194, 153, 0.02) 100%);
            border-color: rgba(107, 194, 153, 0.15);
        }
        :host(.dark-theme) .thinking-header:hover {
            background: rgba(107, 194, 153, 0.06);
        }
        :host(.dark-theme) .thinking-title {
            color: var(--primary-light);
        }
        :host(.dark-theme) .thinking-toggle {
            background: rgba(107, 194, 153, 0.12);
        }
        :host(.dark-theme) .thinking-content-inner {
            border-top-color: rgba(107, 194, 153, 0.15);
        }
        :host(.dark-theme) .thinking-preview::after {
            background: linear-gradient(to bottom, transparent, rgba(35, 42, 38, 0.98));
        }

        :host(.dark-theme) .content-area::-webkit-scrollbar-track {
            background: rgba(107, 194, 153, 0.05);
        }
        :host(.dark-theme) .chat-messages::-webkit-scrollbar-thumb {
            background: rgba(168, 201, 184, 0.2);
        }
        :host(.dark-theme) .chat-messages::-webkit-scrollbar-thumb:hover {
            background: rgba(168, 201, 184, 0.35);
        }
        :host(.dark-theme) .thinking-content-inner::-webkit-scrollbar-thumb {
            background: rgba(107, 194, 153, 0.2);
        }
        :host(.dark-theme) .thinking-content-inner::-webkit-scrollbar-thumb:hover {
            background: rgba(107, 194, 153, 0.35);
        }

        :host(.orange-theme) .thinking-block {
            background: linear-gradient(135deg, rgba(232, 116, 79, 0.05) 0%, rgba(232, 116, 79, 0.02) 100%);
            border-color: rgba(232, 116, 79, 0.12);
        }
        :host(.orange-theme) .thinking-header:hover {
            background: rgba(232, 116, 79, 0.05);
        }
        :host(.orange-theme) .thinking-toggle {
            background: rgba(232, 116, 79, 0.08);
        }
        :host(.orange-theme) .thinking-toggle:hover {
            background: rgba(232, 116, 79, 0.15);
        }
        :host(.orange-theme) .thinking-content-inner {
            border-top-color: rgba(232, 116, 79, 0.12);
        }
        :host(.orange-theme) .thinking-content-inner code {
            background: rgba(232, 116, 79, 0.08);
        }
        :host(.orange-theme) .thinking-content-inner::-webkit-scrollbar-thumb {
            background: rgba(232, 116, 79, 0.25);
        }
        :host(.orange-theme) .thinking-content-inner::-webkit-scrollbar-thumb:hover {
            background: rgba(232, 116, 79, 0.4);
        }

        :host(.brown-theme) .thinking-block {
            background: linear-gradient(135deg, rgba(201, 100, 66, 0.05) 0%, rgba(201, 100, 66, 0.02) 100%);
            border-color: rgba(201, 100, 66, 0.12);
        }
        :host(.brown-theme) .thinking-header:hover {
            background: rgba(201, 100, 66, 0.05);
        }
        :host(.brown-theme) .thinking-toggle {
            background: rgba(201, 100, 66, 0.08);
        }
        :host(.brown-theme) .thinking-toggle:hover {
            background: rgba(201, 100, 66, 0.15);
        }
        :host(.brown-theme) .thinking-content-inner {
            border-top-color: rgba(201, 100, 66, 0.12);
        }
        :host(.brown-theme) .thinking-content-inner code {
            background: rgba(201, 100, 66, 0.08);
        }
        :host(.brown-theme) .thinking-content-inner::-webkit-scrollbar-thumb {
            background: rgba(201, 100, 66, 0.25);
        }
        :host(.brown-theme) .thinking-content-inner::-webkit-scrollbar-thumb:hover {
            background: rgba(201, 100, 66, 0.4);
        }

        :host(.gold-theme) .thinking-block {
            background: linear-gradient(135deg, rgba(227, 160, 67, 0.05) 0%, rgba(227, 160, 67, 0.02) 100%);
            border-color: rgba(227, 160, 67, 0.12);
        }
        :host(.gold-theme) .thinking-header:hover {
            background: rgba(227, 160, 67, 0.05);
        }
        :host(.gold-theme) .thinking-toggle {
            background: rgba(227, 160, 67, 0.08);
        }
        :host(.gold-theme) .thinking-toggle:hover {
            background: rgba(227, 160, 67, 0.15);
        }
        :host(.gold-theme) .thinking-content-inner {
            border-top-color: rgba(227, 160, 67, 0.12);
        }
        :host(.gold-theme) .thinking-content-inner code {
            background: rgba(227, 160, 67, 0.08);
        }
        :host(.gold-theme) .thinking-content-inner::-webkit-scrollbar-thumb {
            background: rgba(227, 160, 67, 0.25);
        }
        :host(.gold-theme) .thinking-content-inner::-webkit-scrollbar-thumb:hover {
            background: rgba(227, 160, 67, 0.4);
        }
        
        :host(.mono-theme) .thinking-block {
            background: linear-gradient(135deg, rgba(44, 44, 44, 0.03) 0%, rgba(44, 44, 44, 0.01) 100%);
            border-color: rgba(44, 44, 44, 0.12);
        }
        :host(.mono-theme) .thinking-header:hover {
            background: rgba(44, 44, 44, 0.05);
        }
        :host(.mono-theme) .thinking-toggle {
            background: rgba(44, 44, 44, 0.08);
        }
        :host(.mono-theme) .thinking-toggle:hover {
            background: rgba(44, 44, 44, 0.15);
        }
        :host(.mono-theme) .thinking-content-inner {
            border-top-color: rgba(44, 44, 44, 0.12);
        }
        :host(.mono-theme) .thinking-content-inner code {
            background: rgba(44, 44, 44, 0.08);
        }
        :host(.mono-theme) .thinking-content-inner::-webkit-scrollbar-thumb {
            background: rgba(44, 44, 44, 0.25);
        }
        :host(.mono-theme) .thinking-content-inner::-webkit-scrollbar-thumb:hover {
            background: rgba(44, 44, 44, 0.4);
        }
        :host(.mono-theme) .result-box table thead {
            background: var(--primary-gradient);
        }
        :host(.mono-theme) .result-box table tbody tr:hover {
            background: rgba(44, 44, 44, 0.03);
        }
        :host(.mono-theme) .bubble-ai table thead {
            background: var(--primary-gradient);
        }

        :host(.mono-theme.dark-theme) .thinking-block {
            background: linear-gradient(135deg, rgba(224, 224, 224, 0.03) 0%, rgba(224, 224, 224, 0.01) 100%);
            border-color: rgba(224, 224, 224, 0.12);
        }
        :host(.mono-theme.dark-theme) .thinking-header:hover {
            background: rgba(224, 224, 224, 0.05);
        }
        :host(.mono-theme.dark-theme) .thinking-toggle {
            background: rgba(224, 224, 224, 0.08);
        }
        :host(.mono-theme.dark-theme) .thinking-toggle:hover {
            background: rgba(224, 224, 224, 0.15);
        }
        :host(.mono-theme.dark-theme) .thinking-content-inner {
            border-top-color: rgba(224, 224, 224, 0.12);
        }
        :host(.mono-theme.dark-theme) .thinking-content-inner code {
            background: rgba(224, 224, 224, 0.08);
        }
        :host(.mono-theme.dark-theme) .thinking-content-inner::-webkit-scrollbar-thumb {
            background: rgba(224, 224, 224, 0.2);
        }
        :host(.mono-theme.dark-theme) .thinking-content-inner::-webkit-scrollbar-thumb:hover {
            background: rgba(224, 224, 224, 0.35);
        }
        
        :host(.orange-theme) .result-box table thead {
            background: var(--primary-gradient);
        }
        :host(.orange-theme) .result-box table tbody tr:hover {
            background: rgba(232, 116, 79, 0.05);
        }
        :host(.orange-theme) .bubble-ai table thead {
            background: var(--primary-gradient);
        }

        :host(.brown-theme) .result-box table thead {
            background: var(--primary-gradient);
        }
        :host(.brown-theme) .result-box table tbody tr:hover {
            background: rgba(201, 100, 66, 0.05);
        }
        :host(.brown-theme) .bubble-ai table thead {
            background: var(--primary-gradient);
        }

        :host(.gold-theme) .result-box table thead {
            background: var(--primary-gradient);
        }
        :host(.gold-theme) .result-box table tbody tr:hover {
            background: rgba(227, 160, 67, 0.05);
        }
        :host(.gold-theme) .bubble-ai table thead {
            background: var(--primary-gradient);
        }

        .send-btn {
            width: 52px;
            height: 52px;
            border-radius: var(--radius-full);
            padding: 0;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--primary-gradient);
            border: none;
            cursor: pointer;
            transition: all var(--transition-normal);
            box-shadow: var(--shadow-glow);
        }
        .send-btn:hover {
            transform: scale(1.08) rotate(5deg);
            box-shadow: 0 8px 30px var(--primary-glow);
        }
        .send-btn:active {
            transform: scale(0.95);
        }
        .send-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
        }
        .send-btn svg {
            width: 22px;
            height: 22px;
            fill: white;
            margin-left: 3px;
            filter: drop-shadow(0 1px 2px rgba(0,0,0,0.2));
        }

        .settings-page {
            background: var(--bg-setting);
            min-height: 100%;
            padding: 24px;
            box-sizing: border-box;
        }
        .settings-group {
            background: var(--bg-card);
            border-radius: var(--radius-lg);
            overflow: hidden;
            margin-bottom: 24px;
            box-shadow: var(--shadow-sm);
            border: 1px solid var(--border-light);
        }
        .settings-group-title {
            font-size: 11px;
            color: var(--primary);
            text-transform: uppercase;
            padding: 20px 20px 10px;
            font-weight: 700;
            letter-spacing: 0.1em;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .settings-group-title::before {
            content: '';
            width: 4px;
            height: 14px;
            background: var(--primary-gradient);
            border-radius: 2px;
        }
        .setting-item {
            padding: 18px 20px;
            border-bottom: 1px solid var(--border-light);
            transition: background var(--transition-fast);
        }
        .setting-item:last-child { border-bottom: none; }
        .setting-item:hover { background: var(--bg-hover); }
        .setting-label {
            font-size: 14px;
            font-weight: 600;
            color: var(--text-main);
            margin-bottom: 6px;
            display: block;
        }
        .setting-desc {
            font-size: 12px;
            color: var(--text-sec);
            margin-bottom: 12px;
            line-height: 1.6;
        }

        .setting-item-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .setting-item-row .setting-info {
            flex: 1;
            margin-right: 16px;
        }
        .setting-item-row .setting-label {
            margin-bottom: 4px;
        }
        .setting-item-row .setting-desc {
            margin-bottom: 0;
        }

        .toggle-switch {
            position: relative;
            width: 52px;
            height: 28px;
            flex-shrink: 0;
        }
        .toggle-switch input {
            opacity: 0;
            width: 0;
            height: 0;
            position: absolute;
        }
        .toggle-slider {
            position: absolute;
            cursor: pointer;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: var(--border-medium);
            border-radius: var(--radius-full);
            transition: all var(--transition-normal);
        }
        .toggle-slider::before {
            content: '';
            position: absolute;
            height: 22px;
            width: 22px;
            left: 3px;
            bottom: 3px;
            background: white;
            border-radius: 50%;
            transition: all var(--transition-normal);
            box-shadow: var(--shadow-sm);
        }
        .toggle-switch input:checked + .toggle-slider {
            background: var(--primary-gradient);
            box-shadow: var(--shadow-glow);
        }
        .toggle-switch input:checked + .toggle-slider::before {
            transform: translateX(24px);
        }
        .toggle-switch input:focus + .toggle-slider {
            box-shadow: 0 0 0 3px rgba(82, 166, 125, 0.2);
        }

        .spinner {
            width: 20px;
            height: 20px;
            border: 2.5px solid rgba(255,255,255,0.25);
            border-top-color: #fff;
            border-radius: 50%;
            animation: spin 0.7s linear infinite;
            display: none;
        }
        .btn.loading .spinner { display: inline-block; }
        .btn.loading .btn-text { display: none; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .thinking {
            display: flex;
            gap: 5px;
            padding: 8px 0;
        }
        .thinking-dot {
            width: 8px;
            height: 8px;
            background: var(--primary);
            border-radius: 50%;
            animation: thinking 1.4s ease-in-out infinite;
        }
        .thinking-dot:nth-child(2) { animation-delay: 0.2s; }
        .thinking-dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes thinking {
            0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
            40% { transform: scale(1); opacity: 1; }
        }

        .tip-text {
            text-align: center;
            color: var(--text-muted);
            font-size: 14px;
            padding: 50px 24px;
            line-height: 2;
        }
        .tip-text strong {
            color: var(--primary);
        }
        .tip-text .tip-icon {
            font-size: 48px;
            display: block;
            margin-bottom: 16px;
            opacity: 0.7;
        }
        .hidden { display: none !important; }

        .content-area::-webkit-scrollbar {
            width: 6px;
        }
        .content-area::-webkit-scrollbar-track {
            background: rgba(82, 166, 125, 0.05);
            border-radius: 3px;
        }
        .content-area::-webkit-scrollbar-thumb {
            background: linear-gradient(180deg, var(--primary-light), var(--primary));
            border-radius: 3px;
        }
        .content-area::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(180deg, var(--primary), var(--primary-dark));
        }

        .chat-messages::-webkit-scrollbar {
            width: 5px;
        }
        .chat-messages::-webkit-scrollbar-track {
            background: transparent;
        }
        .chat-messages::-webkit-scrollbar-thumb {
            background: rgba(156, 139, 128, 0.25);
            border-radius: 3px;
        }
        .chat-messages::-webkit-scrollbar-thumb:hover {
            background: rgba(156, 139, 128, 0.45);
        }

        input[type="number"] {
            -moz-appearance: textfield;
        }
        input[type="number"]::-webkit-outer-spin-button,
        input[type="number"]::-webkit-inner-spin-button {
            -webkit-appearance: none;
            margin: 0;
        }

        .range-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 14px;
        }
        .range-buttons {
            display: flex;
            gap: 8px;
        }
        .range-inputs {
            display: flex;
            gap: 14px;
            align-items: center;
        }
        .range-inputs input {
            flex: 1;
        }
        .range-separator {
            color: var(--text-muted);
            font-size: 18px;
            font-weight: 300;
        }

        .shortcut-hint {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 11px;
            color: var(--text-muted);
            margin-top: 12px;
        }
        .kbd {
            display: inline-flex;
            padding: 3px 7px;
            background: var(--bg-card);
            border: 1px solid var(--border-light);
            border-radius: 5px;
            font-family: 'SF Mono', 'Consolas', 'Monaco', 'Courier New', monospace;
            font-size: 10px;
            box-shadow: var(--shadow-sm);
        }

        .toast {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%) translateY(20px);
            background: var(--text-main);
            color: var(--text-inverse);
            padding: 12px 20px;
            border-radius: var(--radius-md);
            font-size: 12px;
            font-weight: 500;
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            opacity: 0;
            pointer-events: none;
            transition: all var(--transition-normal);
            display: flex;
            align-items: center;
            gap: 8px;
            max-width: 90%;
            text-align: center;
        }
        .toast.show {
            transform: translateX(-50%) translateY(0);
            opacity: 1;
        }
        .toast.error { background: var(--danger); }
    `;

    // 总结模板系统
    const SUMMARY_TEMPLATES = {
        general: {
            name: '通用总结',
            icon: '📝',
            prompt: `请总结以下内容，使用 Markdown 格式，条理清晰，重点突出主要观点、关键信息和核心内容。适当使用标题、列表和引用来组织内容。`,
            description: '适用于各类网页内容的通用总结'
        },
        
        technical: {
            name: '技术文档',
            icon: '💻',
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
            name: '新闻文章',
            icon: '📰',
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
            name: '教程指南',
            icon: '📚',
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
            name: '学术论文',
            icon: '🔬',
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
            name: '产品介绍',
            icon: '🎁',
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
        }
    };

    const Core = {
        // 提取当前网页的主要内容
        extractPageContent() {
            try {
                const url = window.location.href;
                const title = document.title || '无标题';
                
                console.log('[AI速读] 开始提取页面内容...');
                
                // 尝试多种方式提取正文内容
                let content = '';
                let extractMethod = '';
                
                // 方法1: 查找常见的文章容器
                const articleSelectors = [
                    'article',
                    '[role="main"]',
                    'main',
                    '.article-content',
                    '.post-content',
                    '.entry-content',
                    '.content',
                    '#content',
                    '.main-content'
                ];
                
                let mainElement = null;
                for (const selector of articleSelectors) {
                    const elements = document.querySelectorAll(selector);
                    for (const el of elements) {
                        const text = el.textContent || el.innerText || '';
                        if (text.trim().length > 100) {
                            mainElement = el;
                            extractMethod = `选择器: ${selector}`;
                            break;
                        }
                    }
                    if (mainElement) break;
                }
                
                if (mainElement) {
                    console.log('[AI速读] 找到主内容区域:', extractMethod);
                    
                    // 使用优化的 HTML 转文本方法
                    const html = mainElement.innerHTML;
                    content = Core.cookedToAiText(html, {
                        includeImages: true,
                        includeQuotes: true,
                        includeCode: true
                    });
                    
                    // 如果提取结果太短，回退到原方法
                    if (content.length < 100) {
                        console.log('[AI速读] 优化方法提取内容过短，使用备用方法');
                        // 克隆元素以避免修改原页面
                        const clone = mainElement.cloneNode(true);
                        
                        // 移除不需要的元素
                        const removeSelectors = [
                            'script', 'style', 'nav', 'header', 'footer',
                            '.advertisement', '.ad', '.ads', '.sidebar', '.menu',
                            '.comments', '.comment', '.social-share', '.share',
                            'iframe', 'noscript', 'button', '.button',
                            '.navigation', '.breadcrumb', '.related'
                        ];
                        
                        removeSelectors.forEach(sel => {
                            try {
                                clone.querySelectorAll(sel).forEach(el => el.remove());
                            } catch(e) {}
                        });
                        
                        // 提取文本内容，保留段落结构
                        const paragraphs = [];
                        const walker = document.createTreeWalker(
                            clone,
                            NodeFilter.SHOW_TEXT,
                            null,
                            false
                        );
                        
                        let node;
                        while (node = walker.nextNode()) {
                            const text = node.textContent.trim();
                            if (text.length > 10) {
                                paragraphs.push(text);
                            }
                        }
                        
                        content = paragraphs.join('\n');
                        
                        // 清理多余的空白
                        content = content
                            .replace(/\s+/g, ' ')
                            .replace(/\n\s*\n+/g, '\n\n')
                            .trim();
                    }
                } else {
                    console.log('[AI速读] 未找到主内容区域，使用body');
                    extractMethod = '使用 body';
                }
                
                // 如果内容太短，使用整个body
                if (content.length < 100) {
                    console.log('[AI速读] 内容太短，尝试提取body全部内容');
                    
                    const bodyClone = document.body.cloneNode(true);
                    
                    // 移除不需要的元素
                    const removeSelectors = [
                        'script', 'style', 'nav', 'header', 'footer',
                        '.advertisement', '.ad', '.ads', 'iframe', 'noscript'
                    ];
                    
                    removeSelectors.forEach(sel => {
                        try {
                            bodyClone.querySelectorAll(sel).forEach(el => el.remove());
                        } catch(e) {}
                    });
                    
                    content = (bodyClone.textContent || bodyClone.innerText || '')
                        .replace(/\s+/g, ' ')
                        .trim();
                    
                    extractMethod = '使用 body (fallback)';
                }
                
                // 最终检查
                if (!content || content.length < 50) {
                    console.warn('[AI速读] 提取的内容过短:', content.length);
                    throw new Error('页面内容过短或无法提取有效内容');
                }
                
                // 限制内容长度（避免超过API限制）
                const maxLength = 50000;
                if (content.length > maxLength) {
                    console.log(`[AI速读] 内容过长 (${content.length}字)，截断到 ${maxLength} 字`);
                    content = content.substring(0, maxLength) + '\n\n[内容过长，已截断...]';
                }
                
                console.log(`[AI速读] 提取成功: ${content.length} 字 (${extractMethod})`);
                
                return {
                    url,
                    title,
                    content,
                    contentLength: content.length,
                    extractMethod,
                    timestamp: new Date().toLocaleString('zh-CN'),
                    success: true
                };
            } catch (error) {
                console.error('[AI速读] 提取页面内容失败:', error);
                return {
                    url: window.location.href,
                    title: document.title || '无标题',
                    content: '',
                    contentLength: 0,
                    extractMethod: 'error',
                    timestamp: new Date().toLocaleString('zh-CN'),
                    success: false,
                    error: error.message
                };
            }
        },

        parseThinkingContent(text) {
            if (!text) return { thinking: '', content: '' };

            let thinkingParts = [];
            let mainContent = text;

            const thinkingPatterns = [
                /<think>([\s\S]*?)<\/think>/gi,
                /<thinking>([\s\S]*?)<\/thinking>/gi,
                /<reason>([\s\S]*?)<\/reason>/gi,
                /<reasoning>([\s\S]*?)<\/reasoning>/gi,
                /<reflection>([\s\S]*?)<\/reflection>/gi,
                /<inner_thought>([\s\S]*?)<\/inner_thought>/gi,
                /<think>([\s\S]*?)<\\think>/gi,
                /<thinking>([\s\S]*?)<\\thinking>/gi,
                /<\|think\|>([\s\S]*?)<\|\/think\|>/gi,
                /<\|thinking\|>([\s\S]*?)<\|\/thinking\|>/gi,
                /\[think\]([\s\S]*?)\[\/think\]/gi,
                /\[thinking\]([\s\S]*?)\[\/thinking\]/gi,
            ];

            for (const pattern of thinkingPatterns) {
                pattern.lastIndex = 0;
                let match;
                while ((match = pattern.exec(mainContent)) !== null) {
                    const thinkContent = match[1].trim();
                    if (thinkContent) {
                        thinkingParts.push(thinkContent);
                    }
                    mainContent = mainContent.replace(match[0], '');
                    pattern.lastIndex = 0;
                }
            }

            const unclosedPatterns = [
                { start: /<think>/i, end: /<\/think>|<\\think>/i, tag: '<think>' },
                { start: /<thinking>/i, end: /<\/thinking>|<\\thinking>/i, tag: '<thinking>' },
                { start: /<\|think\|>/i, end: /<\|\/think\|>/i, tag: '<|think|>' },
            ];

            for (const { start, end, tag } of unclosedPatterns) {
                const startMatch = mainContent.match(start);
                if (startMatch && !end.test(mainContent)) {
                    const startIdx = mainContent.indexOf(startMatch[0]);
                    const thinkContent = mainContent.slice(startIdx + startMatch[0].length).trim();
                    if (thinkContent) {
                        thinkingParts.push(thinkContent + ' ⏳');
                        mainContent = mainContent.slice(0, startIdx);
                    }
                    break;
                }
            }

            return {
                thinking: thinkingParts.join('\n\n'),
                content: mainContent.trim()
            };
        },

        renderWithThinking(text, isStreaming = false, keepExpanded = false) {
            const { thinking, content } = this.parseThinkingContent(text);
            const arrowIcon = `<svg viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>`;

            let html = '';

            if (thinking) {
                const charCount = thinking.length;
                const streamingClass = isStreaming ? ' streaming' : '';
                const expandedClass = keepExpanded ? ' expanded' : '';
                const statusText = isStreaming ? '思考中...' : `${charCount} 字`;
                const lines = thinking.split('\n').filter(l => l.trim());
                const previewLines = lines.slice(-4).join('\n');
                const previewText = previewLines.length > 150
                    ? '...' + previewLines.slice(-150)
                    : previewLines;
                const thinkingHtml = DOMPurify.sanitize(marked.parse(thinking));
                const previewHtml = DOMPurify.sanitize(marked.parse(previewText));

                html += `
                    <div class="thinking-block${streamingClass}${expandedClass}" data-thinking-block>
                        <div class="thinking-header" data-thinking-toggle>
                            <div class="thinking-header-left">
                                <div class="thinking-icon">💡</div>
                                <span class="thinking-title">思考过程</span>
                                <span class="thinking-status">${statusText}</span>
                            </div>
                            <div class="thinking-toggle">${arrowIcon}</div>
                        </div>
                        <div class="thinking-preview">${previewHtml}</div>
                        <div class="thinking-content">
                            <div class="thinking-content-inner">${thinkingHtml}</div>
                        </div>
                    </div>
                `;
            }

            if (content) {
                html += DOMPurify.sanitize(marked.parse(content));
            }

            return html;
        },

        escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        },

        async streamChat(messages, onChunk, onDone, onError) {
            const key = GM_getValue('apiKey', '');
            const url = GM_getValue('apiUrl', 'https://api.openai.com/v1/chat/completions');
            const model = GM_getValue('model', 'deepseek-chat');
            const useStream = GM_getValue('useStream', true);

            if (!key) return onError("未配置 API Key，请先在设置中配置");

            // 调试信息
            const hasGM = typeof GM_xmlhttpRequest !== 'undefined';
            const scriptHandler = GM_info?.scriptHandler || 'unknown';
            const isScriptCat = /scriptcat/i.test(scriptHandler);
            const isGitHubHost = /(^|\.)github\.com$/i.test(window.location.hostname);
            const skipFetchFallback = isScriptCat && isGitHubHost;
            console.log('[AI速读] 脚本版本: 2.5.4');
            console.log('[AI速读] GM_xmlhttpRequest 可用:', hasGM);
            console.log('[AI速读] GM_xmlhttpRequest 类型:', typeof GM_xmlhttpRequest);
            console.log('[AI速读] 脚本管理器:', scriptHandler, '版本:', GM_info?.version || 'unknown');

            const applyDelta = (delta, state) => {
                if (!delta) return;
                if (delta.reasoning_content) {
                    if (!state.thinkTagSent) {
                        onChunk('<think>');
                        state.thinkTagSent = true;
                    }
                    onChunk(delta.reasoning_content);
                }
                if (delta.content) {
                    if (state.thinkTagSent && !state.contentStarted) {
                        onChunk('</think>');
                        state.contentStarted = true;
                    }
                    onChunk(delta.content);
                }
            };

            const parseSseText = (text, state) => {
                if (!text) return;
                const lines = text.split('\n');
                for (const line of lines) {
                    if (line.startsWith('data: ') && line !== 'data: [DONE]') {
                        try {
                            const json = JSON.parse(line.slice(6));
                            const delta = json.choices?.[0]?.delta;
                            applyDelta(delta, state);
                        } catch (e) {}
                    }
                }
            };

            const sendWithWindowFetch = async (requestStream = useStream) => {
                console.log(`[AI速读] ⚠️ 使用 window.fetch 回退请求（${requestStream ? '流式' : '非流式'}）`);
                const resp = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${key}`
                    },
                    body: JSON.stringify({ model, messages, stream: requestStream })
                });
                if (!resp.ok) {
                    let detail = '';
                    try {
                        detail = await resp.text();
                    } catch (e) {}
                    const brief = detail ? `: ${detail.slice(0, 300)}` : '';
                    throw new Error(`HTTP ${resp.status}${brief}`);
                }

                if (requestStream) {
                    if (!resp.body) {
                        throw new Error('浏览器不支持流式响应');
                    }
                    const reader = resp.body.getReader();
                    const decoder = new TextDecoder();
                    const state = { thinkTagSent: false, contentStarted: false };

                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        parseSseText(decoder.decode(value, { stream: true }), state);
                    }
                    if (state.thinkTagSent && !state.contentStarted) {
                        onChunk('</think>');
                    }
                } else {
                    const data = await resp.json();
                    const message = data.choices?.[0]?.message;
                    let fullContent = '';
                    if (message?.reasoning_content) {
                        fullContent += `<think>${message.reasoning_content}</think>`;
                    }
                    if (message?.content) {
                        fullContent += message.content;
                    }
                    if (fullContent) onChunk(fullContent);
                }

                onDone();
            };

            try {
                // 使用 GM_xmlhttpRequest 代替 fetch 以绕过 CSP 限制
                if (hasGM) {
                    console.log('[AI速读] ✅ 使用 GM_xmlhttpRequest 发送请求到:', url);
                    return new Promise((resolve, reject) => {
                        let hasRetriedWithFetchMode = false;
                        let hasRetriedWithWindowFetch = false;

                        const fallbackToWindowFetch = async () => {
                            if (hasRetriedWithWindowFetch) return;
                            if (skipFetchFallback) {
                                const errorMsg = '当前环境为 GitHub + ScriptCat：GitHub 的 CSP 会拦截页面侧 fetch，且当前 GM 通道已触发连接规则限制，继续回退没有意义。\n\n建议：\n1. 临时禁用其他联网脚本后重试\n2. 改用 Tampermonkey 或 Violentmonkey 运行本脚本';
                                onError(errorMsg);
                                reject(new Error(errorMsg));
                                return;
                            }
                            hasRetriedWithWindowFetch = true;
                            try {
                                await sendWithWindowFetch(false);
                                resolve();
                            } catch (fetchErr) {
                                let errorMsg = fetchErr?.message || 'Network error';
                                if (isScriptCat) {
                                    errorMsg += '\n\n检测到当前脚本管理器为 ScriptCat。该环境下可能触发连接规则上限，建议：\n1. 临时禁用其他联网脚本后重试\n2. 或改用 Tampermonkey / Violentmonkey 运行本脚本';
                                }
                                onError(errorMsg);
                                reject(new Error(errorMsg));
                            }
                        };

                        const sendWithGM = (requestStream, fetchMode = false) => {
                            let buffer = '';
                            const state = { thinkTagSent: false, contentStarted: false };

                            GM_xmlhttpRequest({
                                method: 'POST',
                                url: url,
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${key}`
                                },
                                data: JSON.stringify({ model, messages, stream: requestStream }),
                                ...(fetchMode ? { fetch: true } : {}),
                                onprogress: (response) => {
                                    if (requestStream && response.responseText) {
                                        const newText = response.responseText.substring(buffer.length);
                                        buffer = response.responseText;
                                        parseSseText(newText, state);
                                    }
                                },
                                onload: (response) => {
                                    try {
                                        if (response?.status && (response.status < 200 || response.status >= 300)) {
                                            throw new Error(`HTTP ${response.status}`);
                                        }
                                        if (requestStream) {
                                            if (state.thinkTagSent && !state.contentStarted) {
                                                onChunk('</think>');
                                            }
                                        } else {
                                            const data = JSON.parse(response.responseText);
                                            const message = data.choices?.[0]?.message;
                                            let fullContent = '';
                                            if (message?.reasoning_content) {
                                                fullContent += `<think>${message.reasoning_content}</think>`;
                                            }
                                            if (message?.content) {
                                                fullContent += message.content;
                                            }
                                            if (fullContent) onChunk(fullContent);
                                        }
                                        onDone();
                                        resolve();
                                    } catch (e) {
                                        onError(e.message);
                                        reject(e);
                                    }
                                },
                                onerror: (response) => {
                                    console.error('[AI速读] GM_xmlhttpRequest 原始错误对象:', response);
                                    const rawError = [
                                        response?.error,
                                        response?.statusText,
                                        response?.status,
                                        response?.responseText
                                    ].filter(Boolean).join(' | ');
                                    let errorMsg = rawError || 'Network error';

                                    // 命中 Session rule 错误时，自动回退到 fetch 模式 + 非流式，尽量提升可用性
                                    if (/Session rule count exceeded/i.test(rawError)) {
                                        if (!hasRetriedWithFetchMode) {
                                            hasRetriedWithFetchMode = true;
                                            console.warn('[AI速读] 检测到 Session rule 错误，正在尝试 fetch 模式回退（非流式）...');
                                            sendWithGM(false, true);
                                            return;
                                        }
                                        console.warn('[AI速读] GM 通道仍失败，正在回退到 window.fetch（可能受页面 CSP 影响）...');
                                        fallbackToWindowFetch();
                                        return;
                                    }

                                    console.error('[AI速读] GM_xmlhttpRequest 错误:', errorMsg);
                                    onError(errorMsg);
                                    reject(new Error(errorMsg));
                                },
                                ontimeout: () => {
                                    if (!hasRetriedWithWindowFetch) {
                                        console.warn('[AI速读] GM 请求超时，尝试 window.fetch 回退...');
                                        fallbackToWindowFetch();
                                        return;
                                    }
                                    onError('Request timeout');
                                    reject(new Error('Request timeout'));
                                }
                            });
                        };

                        sendWithGM(useStream, false);
                    });
                }

                // 回退到 fetch（如果 GM_xmlhttpRequest 不可用）
                console.log('[AI速读] ⚠️ GM_xmlhttpRequest 不可用，回退到 fetch（可能会被 CSP 阻止）');
                console.log('[AI速读] 如果看到此消息，请确保：');
                console.log('[AI速读] 1. 脚本已在 Tampermonkey 中正确安装');
                console.log('[AI速读] 2. 脚本版本为 2.5.1 或更高');
                console.log('[AI速读] 3. 已刷新页面（Ctrl+Shift+R）');
                if (skipFetchFallback) {
                    throw new Error('当前环境为 GitHub + ScriptCat：GitHub 的 CSP 会拦截页面侧 fetch。请改用 Tampermonkey 或 Violentmonkey 运行本脚本。');
                }
                await sendWithWindowFetch(useStream);
            } catch (e) { onError(e.message); }
        },

        // ========== 导出功能相关工具函数 ==========

        // 下载文件（优先GM_download，失败则回退到<a download>）
        downloadFile(content, filename, type) {
            const blob = new Blob([content], { type });
            const url = URL.createObjectURL(blob);

            let usedGm = false;
            try {
                if (typeof GM_download === 'function') {
                    usedGm = true;
                    GM_download({
                        url,
                        name: filename,
                        saveAs: false,
                        onerror: function (err) {
                            console.warn('GM_download 失败，回退到 <a download> 方式：', err);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = filename;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                        },
                    });
                }
            } catch (e) {
                console.warn('调用 GM_download 异常，将使用 <a download>：', e);
                usedGm = false;
            }

            if (!usedGm) {
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }

            // 延迟释放URL
            setTimeout(() => URL.revokeObjectURL(url), 10000);
        },

        // 清理文件名中的非法字符
        sanitizeFilename(filename) {
            return filename.replace(/[<>:"/\\|?*]/g, '_').substring(0, 200);
        },

        // ========== 智能内容分段功能 ==========

        // 检测文章结构
        detectArticleStructure() {
            const headings = [];
            const selectors = 'h1, h2, h3, h4, h5, h6';
            
            document.querySelectorAll(selectors).forEach((h, index) => {
                const level = parseInt(h.tagName[1]);
                const text = h.textContent.trim();
                
                // 过滤太短或无意义的标题
                if (text.length < 2 || text.length > 200) return;
                
                // 获取元素位置
                const rect = h.getBoundingClientRect();
                const position = rect.top + window.scrollY;
                
                headings.push({
                    level,
                    text,
                    position,
                    element: h,
                    index,
                    tag: h.tagName.toLowerCase()
                });
            });
            
            console.log(`[AI速读] 检测到 ${headings.length} 个标题`);
            return headings;
        },

        // 按章节提取内容
        extractBySection(heading, nextHeading = null) {
            const start = heading.element;
            let content = '';
            let current = start.nextElementSibling;
            
            // 确定结束位置
            const endElement = nextHeading ? nextHeading.element : null;
            
            while (current) {
                // 如果遇到下一个标题，停止
                if (endElement && current === endElement) break;
                
                // 如果遇到同级或更高级的标题，停止
                if (current.matches('h1, h2, h3, h4, h5, h6')) {
                    const currentLevel = parseInt(current.tagName[1]);
                    if (currentLevel <= heading.level) break;
                }
                
                // 提取内容
                const html = current.outerHTML || '';
                const text = this.cookedToAiText(html, {
                    includeImages: false,
                    includeQuotes: true,
                    includeCode: true
                });
                
                if (text.trim()) {
                    content += text + '\n\n';
                }
                
                current = current.nextElementSibling;
            }
            
            return content.trim();
        },

        // 生成结构化大纲
        generateOutline(headings) {
            let outline = '## 📑 文章大纲\n\n';
            
            headings.forEach((h, index) => {
                const indent = '  '.repeat(h.level - 1);
                outline += `${indent}${index + 1}. ${h.text}\n`;
            });
            
            return outline + '\n';
        },

        // 生成结构化总结
        async generateStructuredSummary(headings, onProgress) {
            const summaries = [];
            
            for (let i = 0; i < headings.length; i++) {
                const section = headings[i];
                const nextSection = headings[i + 1];
                
                if (onProgress) {
                    onProgress(i + 1, headings.length, section.text);
                }
                
                const content = this.extractBySection(section, nextSection);
                
                // 如果内容太短，跳过
                if (content.length < 50) {
                    summaries.push({
                        title: section.text,
                        level: section.level,
                        summary: '(内容过短，已跳过)',
                        content: content
                    });
                    continue;
                }
                
                summaries.push({
                    title: section.text,
                    level: section.level,
                    summary: null, // 稍后填充
                    content: content
                });
            }
            
            return summaries;
        },

        // HTML 转 AI 优化文本
        cookedToAiText(html, options = {}) {
            const { 
                includeImages = true, 
                includeQuotes = true,
                includeCode = true 
            } = options;
            
            const parser = new DOMParser();
            const doc = parser.parseFromString(html || '', 'text/html');
            
            function serialize(node, inPre = false) {
                if (!node) return '';
                
                // 文本节点
                if (node.nodeType === Node.TEXT_NODE) {
                    return node.nodeValue || '';
                }
                
                // 非元素节点
                if (node.nodeType !== Node.ELEMENT_NODE) {
                    return '';
                }
                
                const el = node;
                const tag = el.tagName.toLowerCase();
                
                // 特殊标签处理
                switch(tag) {
                    case 'br':
                        return '\n';
                        
                    case 'img':
                        if (!includeImages) return '';
                        const src = el.getAttribute('src') || el.getAttribute('data-src') || '';
                        const alt = el.getAttribute('alt') || '图片';
                        if (!src) return '';
                        return `\n[图片: ${alt}](${src})\n`;
                        
                    case 'a':
                        const hasImg = el.querySelector('img');
                        if (hasImg) {
                            return Array.from(el.childNodes).map(c => serialize(c, inPre)).join('');
                        }
                        const href = el.getAttribute('href') || '';
                        const text = Array.from(el.childNodes).map(c => serialize(c, inPre)).join('').trim();
                        if (!href || !text) return text;
                        if (text === href) return text;
                        return `${text}（${href}）`;
                        
                    case 'pre':
                        if (!includeCode) return '';
                        const codeEl = el.querySelector('code');
                        const langClass = codeEl?.getAttribute('class') || '';
                        const lang = (langClass.match(/lang(?:uage)?-([a-z0-9_+-]+)/i) || [])[1] || '';
                        const code = (codeEl ? codeEl.textContent : el.textContent) || '';
                        return `\n\`\`\`${lang}\n${code.replace(/\n+$/g, '')}\n\`\`\`\n\n`;
                        
                    case 'code':
                        if (inPre) return el.textContent || '';
                        const t = (el.textContent || '').replace(/\n/g, ' ');
                        return t ? `\`${t}\`` : '';
                        
                    case 'blockquote':
                        if (!includeQuotes) {
                            const inner = (el.textContent || '').trim();
                            return inner ? '\n(引用已省略)\n' : '';
                        }
                        const inner = Array.from(el.childNodes).map(c => serialize(c, inPre)).join('');
                        return `\n【引用】\n${inner.trim()}\n【/引用】\n\n`;
                        
                    case 'h1':
                    case 'h2':
                    case 'h3':
                    case 'h4':
                    case 'h5':
                    case 'h6':
                        const level = parseInt(tag[1]);
                        const heading = (el.textContent || '').trim();
                        return heading ? `\n${'#'.repeat(level)} ${heading}\n\n` : '';
                        
                    case 'li':
                        const liContent = Array.from(el.childNodes).map(c => serialize(c, inPre)).join('').trim();
                        return liContent ? `- ${liContent}\n` : '';
                        
                    case 'ul':
                    case 'ol':
                        const listContent = Array.from(el.childNodes).map(c => serialize(c, inPre)).join('');
                        return `\n${listContent}\n`;
                        
                    case 'p':
                        const pContent = Array.from(el.childNodes).map(c => serialize(c, inPre)).join('').trim();
                        return pContent ? `${pContent}\n\n` : '\n';
                        
                    case 'table':
                        // 简单的表格处理
                        return '\n[表格内容]\n';
                        
                    default:
                        const nextInPre = inPre || tag === 'pre';
                        return Array.from(el.childNodes).map(c => serialize(c, nextInPre)).join('');
                }
            }
            
            let text = Array.from(doc.body.childNodes).map(n => serialize(n, false)).join('');
            
            // 清理文本
            text = text.replace(/\r\n/g, '\n');
            text = text.replace(/[ \t]+\n/g, '\n');
            text = text.replace(/\n{3,}/g, '\n\n');
            
            return text.trim();
        }
    };

    class AppUI {
        constructor() {
            this.host = document.createElement('div');
            this.host.id = 'ld-summary-pro';
            document.body.appendChild(this.host);
            this.shadow = this.host.attachShadow({ mode: 'open' });

            this.isOpen = false;
            this.btnPos = GM_getValue('btnPos', { side: 'right', top: '50%' });
            this.side = this.btnPos.side;
            this.sidebarWidth = GM_getValue('sidebarWidth', 420);
            this.currentTheme = GM_getValue('currentTheme', 'light');
            this.chatHistory = [];
            this.postContent = '';
            this.lastSummary = '';
            this.isGenerating = false;
            this.currentTab = 'summary';
            this.userMessageCount = 0;
            this.userScrolledUp = false;
            this.isProgrammaticScroll = false;

            this.init();
        }

        init() {
            const style = document.createElement('style');
            style.textContent = STYLES;
            this.shadow.appendChild(style);
            this.render();
            this.restoreState();
            
            // 使用 setTimeout 确保 DOM 完全渲染后再绑定事件
            setTimeout(() => {
                this.bindEvents();
                this.bindKeyboardShortcuts();
                console.log('[AI速读] 初始化完成');
            }, 0);
        }

        Q(s) { return this.shadow.querySelector(s); }

        render() {
            const arrowLeft = `<svg viewBox="0 0 24 24"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>`;
            const arrowRight = `<svg viewBox="0 0 24 24"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>`;
            const sendIcon = `<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`;
            const arrowUpIcon = `<svg viewBox="0 0 24 24"><path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/></svg>`;
            const arrowDownIcon = `<svg viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/></svg>`;

            // 创建容器元素而不是使用 innerHTML +=
            const container = document.createElement('div');
            container.innerHTML = `
                <!-- 悬浮按钮 -->
                <div id="toggle-btn" title="拖动改变位置，点击展开/关闭 (Ctrl+Shift+S)">${arrowLeft}</div>

                <!-- 侧边栏 -->
                <div class="sidebar-panel" id="sidebar">
                    <div class="resize-handle" id="resizer"></div>

                    <!-- Toast 通知 - 在侧边栏内 -->
                    <div class="toast" id="toast"></div>

                    <!-- Header -->
                    <div class="header">
                        <div class="header-title">
                            <div class="header-title-icon">💡</div>
                            智能总结
                        </div>
                        <div class="header-actions">
                            <button class="icon-btn" id="btn-theme" data-tooltip="切换主题">🌙</button>
                            <button class="icon-btn" id="btn-close" data-tooltip="关闭">✕</button>
                        </div>
                    </div>

                    <!-- Tab 导航 -->
                    <div class="tab-bar">
                        <div class="tab-item active" data-tab="summary"><span>📝 总结</span></div>
                        <div class="tab-item" data-tab="chat"><span>💬 对话</span></div>
                        <div class="tab-item" data-tab="export"><span>📦 导出</span></div>
                        <div class="tab-item" data-tab="settings"><span>⚙️ 设置</span></div>
                    </div>

                    <!-- 内容区 -->
                    <div class="content-area">

                        <!-- 总结页面 -->
                        <div id="page-summary" class="view-page active">
                            <div class="form-group">
                                <label class="form-label">当前页面</label>
                                <div style="padding: 12px; background: var(--bg-hover); border-radius: var(--radius-sm); font-size: 12px; color: var(--text-sec); margin-bottom: 16px;">
                                    <div style="margin-bottom: 6px;"><strong>标题:</strong> <span id="page-title-display">-</span></div>
                                    <div style="word-break: break-all;"><strong>URL:</strong> <span id="page-url-display">-</span></div>
                                </div>
                            </div>

                            <div class="form-group">
                                <label class="form-label">总结模式</label>
                                <select id="summary-mode" style="width: 100%; padding: 10px; border: 2px solid var(--border-light); border-radius: var(--radius-md); background: var(--bg-input); color: var(--text-main); font-size: 14px; margin-bottom: 8px;">
                                    <option value="full">📄 完整总结 - 总结全文内容</option>
                                    <option value="structured">📑 结构化总结 - 按章节分段总结</option>
                                    <option value="outline">📋 大纲模式 - 仅生成文章大纲</option>
                                </select>
                                <div id="mode-description" style="font-size: 12px; color: var(--text-muted); line-height: 1.5; padding: 8px 12px; background: var(--bg-hover); border-radius: var(--radius-sm);">
                                    对整篇文章进行全面总结，适合短文章或需要完整理解的内容
                                </div>
                            </div>

                            <button class="btn" id="btn-summary">
                                <div class="spinner"></div>
                                <span class="btn-text">✨ 总结当前网页内容</span>
                            </button>

                            <div id="summary-result" class="result-box empty">
                                <div class="tip-text">
                                    <span class="tip-icon">🤖</span>
                                    点击「总结当前网页内容」后，<br>AI 将自动提取并分析页面内容<br><br>
                                    💡 总结完成后可切换到<strong>「对话」</strong>继续追问
                                </div>
                            </div>

                            <div class="shortcut-hint">
                                <span class="kbd">Ctrl</span>+<span class="kbd">Shift</span>+<span class="kbd">S</span> 快速打开
                            </div>
                        </div>

                        <!-- 对话页面 -->
                        <div id="page-chat" class="view-page">
                            <div class="chat-container">
                                <!-- 工具栏 -->
                                <div class="chat-toolbar">
                                    <div class="chat-toolbar-title">
                                        对话记录
                                        <span class="msg-count" id="msg-count">0</span>
                                    </div>
                                    <button class="btn-clear" id="btn-clear-chat" title="清空对话">
                                        🗑️ 清空
                                    </button>
                                </div>

                                <!-- 消息区域 -->
                                <div class="chat-messages-wrapper">
                                    <!-- 滚动到顶部按钮 -->
                                    <div class="scroll-buttons top-area">
                                        <button class="scroll-btn" id="btn-scroll-top" title="滚动到顶部">
                                            ${arrowUpIcon}
                                        </button>
                                    </div>

                                    <div class="chat-messages" id="chat-messages">
                                        <div id="chat-list" class="chat-list"></div>
                                        <div id="chat-empty" class="tip-text">
                                            <span class="tip-icon">💬</span>
                                            请先在<strong>「总结」</strong>页面生成网页摘要，<br>然后即可基于内容进行对话
                                        </div>
                                    </div>

                                    <!-- 滚动到底部按钮 -->
                                    <div class="scroll-buttons bottom-area">
                                        <button class="scroll-btn" id="btn-scroll-bottom" title="滚动到底部">
                                            ${arrowDownIcon}
                                        </button>
                                    </div>
                                </div>

                                <!-- 输入区域 -->
                                <div class="chat-input-area">
                                    <div class="chat-input-row">
                                        <textarea id="chat-input" class="chat-input" placeholder="输入你的问题... (Enter 发送)" rows="1"></textarea>
                                        <button class="send-btn" id="btn-send" title="发送消息">${sendIcon}</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 导出页面 -->
                        <div id="page-export" class="view-page">
                            <div class="form-group">
                                <label class="form-label">导出类型</label>
                                <select id="export-type">
                                    <option value="summary">总结内容（Markdown）</option>
                                    <option value="chat">对话历史（文本）</option>
                                    <option value="html">网页快照（HTML）</option>
                                </select>
                            </div>

                            <div id="summary-export-options" class="form-group">
                                <label class="form-label">总结导出选项</label>
                                <div class="setting-item-row" style="margin-bottom:12px;">
                                    <div class="setting-info">
                                        <div class="setting-label">包含思考过程</div>
                                        <div class="setting-desc">导出时包含AI的思考过程</div>
                                    </div>
                                    <label class="toggle-switch">
                                        <input type="checkbox" id="export-include-thinking" checked>
                                        <span class="toggle-slider"></span>
                                    </label>
                                </div>
                            </div>

                            <div id="html-export-options" class="form-group" style="display:none;">
                                <label class="form-label">HTML 导出选项</label>
                                <div class="setting-item-row" style="margin-bottom:12px;">
                                    <div class="setting-info">
                                        <div class="setting-label">包含原始内容</div>
                                        <div class="setting-desc">导出时包含网页原始内容</div>
                                    </div>
                                    <label class="toggle-switch">
                                        <input type="checkbox" id="export-include-original" checked>
                                        <span class="toggle-slider"></span>
                                    </label>
                                </div>
                                <label class="setting-label" style="font-size:13px;margin-bottom:8px;">主题选择</label>
                                <select id="export-html-theme">
                                    <option value="light">浅色主题</option>
                                    <option value="dark">深色主题</option>
                                </select>
                            </div>

                            <button class="btn" id="btn-export">
                                <div class="spinner"></div>
                                <span class="btn-text">📦 开始导出</span>
                            </button>

                            <div id="export-status" class="result-box empty" style="margin-top:16px;min-height:100px;">
                                <div class="tip-text">
                                    <span class="tip-icon">📦</span>
                                    选择导出类型后，<br>点击「开始导出」即可下载文件
                                </div>
                            </div>
                        </div>

                        <!-- 设置页面 -->
                        <div id="page-settings" class="view-page settings-page">
                            <div class="settings-group">
                                <div class="settings-group-title">API 配置</div>
                                <div class="setting-item">
                                    <label class="setting-label">API 地址</label>
                                    <input type="text" id="cfg-url" placeholder="https://api.openai.com/v1/chat/completions">
                                </div>
                                <div class="setting-item">
                                    <label class="setting-label">API Key</label>
                                    <input type="password" id="cfg-key" placeholder="sk-...">
                                </div>
                                <div class="setting-item">
                                    <label class="setting-label">模型名称</label>
                                    <input type="text" id="cfg-model" placeholder="deepseek-chat">
                                </div>
                            </div>

                            <div class="settings-group">
                                <div class="settings-group-title">提示词配置</div>
                                
                                <div class="setting-item">
                                    <label class="setting-label">总结模板</label>
                                    <div class="setting-desc">选择适合的总结模板，或使用自定义提示词</div>
                                    <select id="cfg-template" style="width: 100%; padding: 10px; border: 2px solid var(--border-light); border-radius: var(--radius-md); background: var(--bg-input); color: var(--text-main); font-size: 14px; margin-bottom: 8px;">
                                        <option value="general">📝 通用总结</option>
                                        <option value="technical">💻 技术文档</option>
                                        <option value="news">📰 新闻文章</option>
                                        <option value="tutorial">📚 教程指南</option>
                                        <option value="research">🔬 学术论文</option>
                                        <option value="product">🎁 产品介绍</option>
                                        <option value="custom">✏️ 自定义</option>
                                    </select>
                                    <div id="template-description" style="font-size: 12px; color: var(--text-muted); line-height: 1.5; padding: 8px 12px; background: var(--bg-hover); border-radius: var(--radius-sm); margin-bottom: 12px;">
                                        适用于各类网页内容的通用总结
                                    </div>
                                </div>
                                
                                <div class="setting-item">
                                    <label class="setting-label">总结提示词</label>
                                    <div class="setting-desc">用于生成网页内容摘要时的系统指令</div>
                                    <textarea id="cfg-prompt-sum" rows="4"></textarea>
                                </div>
                                <div class="setting-item">
                                    <label class="setting-label">对话提示词</label>
                                    <div class="setting-desc">用于后续追问时的系统指令</div>
                                    <textarea id="cfg-prompt-chat" rows="4"></textarea>
                                </div>
                            </div>

                            <div class="settings-group">
                                <div class="settings-group-title">高级设置</div>
                                <div class="setting-item setting-item-row">
                                    <div class="setting-info">
                                        <label class="setting-label">流式输出</label>
                                        <div class="setting-desc">开启后内容会逐字显示，关闭则等待完成后一次性显示</div>
                                    </div>
                                    <label class="toggle-switch">
                                        <input type="checkbox" id="cfg-stream" checked>
                                        <span class="toggle-slider"></span>
                                    </label>
                                </div>
                                <div class="setting-item setting-item-row">
                                    <div class="setting-info">
                                        <label class="setting-label">自动滚动</label>
                                        <div class="setting-desc">生成内容时自动滚动到最新位置（正文和思考内容）</div>
                                    </div>
                                    <label class="toggle-switch">
                                        <input type="checkbox" id="cfg-autoscroll" checked>
                                        <span class="toggle-slider"></span>
                                    </label>
                                </div>
                            </div>

                            <button class="btn" id="btn-save">💾 保存设置</button>
                        </div>

                    </div>
                </div>
            `;
            
            // 将容器添加到 shadow DOM
            this.shadow.appendChild(container);
        }

        restoreState() {
            this.host.style.setProperty('--sidebar-width', `${this.sidebarWidth}px`);

            const btn = this.Q('#toggle-btn');
            btn.style.top = this.btnPos.top;
            this.applySideState();
            
            // 恢复主题
            this.currentTheme = GM_getValue('currentTheme', 'light');
            if (this.currentTheme === 'dark') {
                this.host.classList.add('dark-theme');
                this.Q('#btn-theme').textContent = '☀️';
                this.Q('#btn-theme').title = '切换到浅色主题';
            } else if (this.currentTheme === 'orange') {
                this.host.classList.add('orange-theme');
                this.Q('#btn-theme').textContent = '🟤';
                this.Q('#btn-theme').title = '切换到棕色主题';
            } else if (this.currentTheme === 'brown') {
                this.host.classList.add('brown-theme');
                this.Q('#btn-theme').textContent = '🟡';
                this.Q('#btn-theme').title = '切换到金色主题';
            } else if (this.currentTheme === 'gold') {
                this.host.classList.add('gold-theme');
                this.Q('#btn-theme').textContent = '⚫';
                this.Q('#btn-theme').title = '切换到黑白主题';
            } else if (this.currentTheme === 'mono') {
                this.host.classList.add('mono-theme');
                this.Q('#btn-theme').textContent = '🌙';
                this.Q('#btn-theme').title = '切换到深色主题';
            } else {
                this.Q('#btn-theme').textContent = '🔶';
                this.Q('#btn-theme').title = '切换到橙红主题';
            }

            this.Q('#cfg-url').value = GM_getValue('apiUrl', 'https://api.deepseek.com/v1/chat/completions');
            this.Q('#cfg-key').value = GM_getValue('apiKey', '');
            this.Q('#cfg-model').value = GM_getValue('model', 'deepseek-chat');
            
            // 恢复模板选择
            const savedTemplate = GM_getValue('summaryTemplate', 'general');
            this.Q('#cfg-template').value = savedTemplate;
            this.updateTemplateUI(savedTemplate);
            
            // 恢复总结模式
            const savedMode = GM_getValue('summaryMode', 'full');
            this.Q('#summary-mode').value = savedMode;
            this.updateSummaryModeUI(savedMode);
            
            this.Q('#cfg-prompt-sum').value = GM_getValue('prompt_sum', SUMMARY_TEMPLATES.general.prompt);
            this.Q('#cfg-prompt-chat').value = GM_getValue('prompt_chat', '你是一个网页内容阅读助手。基于上文中的网页内容，回答用户的问题。回答要准确、简洁，必要时引用原文。');
            this.Q('#cfg-stream').checked = GM_getValue('useStream', true);
            this.Q('#cfg-autoscroll').checked = GM_getValue('autoScroll', true);
            
            // 显示当前页面信息
            this.updatePageInfo();
        }

        applySideState() {
            const btn = this.Q('#toggle-btn');
            const sidebar = this.Q('#sidebar');
            const resizer = this.Q('#resizer');
            const arrowLeft = `<svg viewBox="0 0 24 24"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>`;
            const arrowRight = `<svg viewBox="0 0 24 24"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>`;

            btn.style.left = '';
            btn.style.right = '';

            if (this.side === 'left') {
                sidebar.className = 'sidebar-panel panel-left' + (this.isOpen ? ' open' : '');
                resizer.className = 'resize-handle handle-left';
                btn.className = 'btn-snap-left' + (this.isOpen ? ' arrow-flip' : '');
                btn.innerHTML = arrowRight;
            } else {
                sidebar.className = 'sidebar-panel panel-right' + (this.isOpen ? ' open' : '');
                resizer.className = 'resize-handle handle-right';
                btn.className = 'btn-snap-right' + (this.isOpen ? ' arrow-flip' : '');
                btn.innerHTML = arrowLeft;
            }

            this.updateButtonPosition();
        }

        updateButtonPosition(useTransition = true) {
            const btn = this.Q('#toggle-btn');

            if (!useTransition) {
                btn.style.transition = 'none';
            } else {
                btn.style.transition = '';
            }

            if (this.side === 'left') {
                btn.style.right = 'auto';
                btn.style.left = this.isOpen ? `${this.sidebarWidth}px` : '0';
            } else {
                btn.style.left = 'auto';
                btn.style.right = this.isOpen ? `${this.sidebarWidth}px` : '0';
            }

            if (!useTransition) {
                btn.offsetHeight;
                requestAnimationFrame(() => {
                    btn.style.transition = '';
                });
            }
        }

        bindEvents() {
            const btn = this.Q('#toggle-btn');
            
            // 检查关键元素是否存在
            const saveBtn = this.Q('#btn-save');
            console.log('[AI速读] 检查元素:', {
                toggleBtn: !!btn,
                saveBtn: !!saveBtn,
                cfgUrl: !!this.Q('#cfg-url'),
                cfgKey: !!this.Q('#cfg-key'),
                cfgModel: !!this.Q('#cfg-model')
            });

            this.shadow.addEventListener('click', (e) => {
                const toggle = e.target.closest('[data-thinking-toggle]');
                if (toggle) {
                    const block = toggle.closest('[data-thinking-block]');
                    if (block) {
                        block.classList.toggle('expanded');
                    }
                }
            });

            let isDrag = false, hasMoved = false, startX, startY, startRect;

            btn.addEventListener('mousedown', (e) => {
                isDrag = true;
                hasMoved = false;
                startX = e.clientX;
                startY = e.clientY;
                startRect = btn.getBoundingClientRect();

                if (!this.isOpen) {
                    btn.style.transition = 'none';
                }
                btn.style.cursor = 'grabbing';
                e.preventDefault();
            });

            window.addEventListener('mousemove', (e) => {
                if (!isDrag) return;

                const dx = e.clientX - startX;
                const dy = e.clientY - startY;

                if (Math.abs(dx) > 5 || Math.abs(dy) > 5) hasMoved = true;

                if (!this.isOpen && hasMoved) {
                    btn.style.left = `${startRect.left + dx}px`;
                    btn.style.top = `${startRect.top + dy}px`;
                    btn.style.right = 'auto';
                    btn.className = 'btn-floating';
                }
            });

            window.addEventListener('mouseup', (e) => {
                if (!isDrag) return;
                isDrag = false;
                btn.style.cursor = 'grab';
                btn.style.transition = '';

                if (hasMoved && !this.isOpen) {
                    const winW = window.innerWidth;
                    const btnRect = btn.getBoundingClientRect();
                    const centerX = btnRect.left + btnRect.width / 2;

                    this.side = centerX < winW / 2 ? 'left' : 'right';

                    let newTop = btnRect.top;
                    if (newTop < 10) newTop = 10;
                    if (newTop > window.innerHeight - 60) newTop = window.innerHeight - 60;

                    this.btnPos = { side: this.side, top: `${newTop}px` };
                    GM_setValue('btnPos', this.btnPos);

                    btn.style.top = `${newTop}px`;
                    this.applySideState();
                } else if (!hasMoved) {
                    this.toggleSidebar();
                }
            });

            this.Q('#btn-close').onclick = () => this.toggleSidebar();
            this.Q('#btn-theme').onclick = () => this.toggleTheme();

            this.shadow.querySelectorAll('.tab-item').forEach(tab => {
                tab.onclick = () => {
                    const tabName = tab.dataset.tab;
                    this.switchTab(tabName);
                };
            });

            let isResizing = false;
            this.Q('#resizer').addEventListener('mousedown', (e) => {
                isResizing = true;
                document.body.style.cursor = 'col-resize';
                this.Q('#sidebar').style.transition = 'none';
                document.body.style.transition = 'none';
                e.preventDefault();
            });

            window.addEventListener('mousemove', (e) => {
                if (!isResizing) return;
                let newW = this.side === 'right' ? (window.innerWidth - e.clientX) : e.clientX;
                if (newW > 320 && newW < 700) {
                    this.sidebarWidth = newW;
                    this.host.style.setProperty('--sidebar-width', `${newW}px`);
                    if (this.isOpen) {
                        this.squeezeBody(true);
                        this.updateButtonPosition(false);
                    }
                }
            });

            window.addEventListener('mouseup', () => {
                if (isResizing) {
                    isResizing = false;
                    document.body.style.cursor = '';
                    this.Q('#sidebar').style.transition = '';
                    document.body.style.transition = 'margin 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
                    GM_setValue('sidebarWidth', this.sidebarWidth);
                }
            });

            // 移除了 range-all 和 range-recent 按钮的绑定（通用版本不需要）
            
            this.Q('#btn-summary').onclick = () => this.doSummary();
            this.Q('#btn-send').onclick = () => this.doChat();

            this.Q('#chat-input').onkeydown = (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.doChat();
                }
            };

            this.Q('#chat-input').addEventListener('input', (e) => {
                const el = e.target;
                el.style.height = 'auto';
                el.style.height = Math.min(el.scrollHeight, 140) + 'px';
            });

            this.Q('#btn-clear-chat').onclick = () => this.clearChat();

            this.Q('#btn-scroll-top').onclick = () => this.scrollToTop();
            this.Q('#btn-scroll-bottom').onclick = () => this.forceScrollToBottom();

            const chatMessages = this.Q('#chat-messages');
            let lastScrollTop = 0;
            chatMessages.addEventListener('scroll', () => {
                const currentScrollTop = chatMessages.scrollTop;
                const scrollHeight = chatMessages.scrollHeight;
                const clientHeight = chatMessages.clientHeight;
                const isNearBottom = scrollHeight - currentScrollTop - clientHeight < 80;
                if (this.isGenerating && !this.isProgrammaticScroll) {
                    if (currentScrollTop < lastScrollTop - 10) {
                        this.userScrolledUp = true;
                    } else if (isNearBottom) {
                        this.userScrolledUp = false;
                    }
                }
                lastScrollTop = currentScrollTop;
                this.updateScrollButtons();
            });

            // 保存按钮事件绑定
            this.Q('#btn-save').onclick = () => {
                console.log('[AI速读] 保存设置...');
                try {
                    GM_setValue('apiUrl', this.Q('#cfg-url').value.trim());
                    GM_setValue('apiKey', this.Q('#cfg-key').value.trim());
                    GM_setValue('model', this.Q('#cfg-model').value.trim());
                    
                    // 保存模板选择
                    const template = this.Q('#cfg-template').value;
                    GM_setValue('summaryTemplate', template);
                    
                    // 只有自定义模板才保存提示词
                    if (template === 'custom') {
                        GM_setValue('prompt_sum', this.Q('#cfg-prompt-sum').value);
                    }
                    
                    GM_setValue('prompt_chat', this.Q('#cfg-prompt-chat').value);
                    GM_setValue('useStream', this.Q('#cfg-stream').checked);
                    GM_setValue('autoScroll', this.Q('#cfg-autoscroll').checked);
                    console.log('[AI速读] 设置保存成功');
                    this.showToast('设置已保存', 'success');
                    this.switchTab('summary');
                } catch (error) {
                    console.error('[AI速读] 保存设置失败:', error);
                    this.showToast('保存失败: ' + error.message, 'error');
                }
            };

            // 导出功能事件绑定
            this.Q('#export-type').onchange = (e) => {
                const exportType = e.target.value;
                this.Q('#summary-export-options').style.display = exportType === 'summary' ? 'block' : 'none';
                this.Q('#html-export-options').style.display = exportType === 'html' ? 'block' : 'none';
            };

            this.Q('#btn-export').onclick = () => this.doExport();
            
            // 模板切换事件
            this.Q('#cfg-template').onchange = (e) => {
                const template = e.target.value;
                this.updateTemplateUI(template);
                GM_setValue('summaryTemplate', template);
            };
            
            // 总结模式切换事件
            this.Q('#summary-mode').onchange = (e) => {
                const mode = e.target.value;
                this.updateSummaryModeUI(mode);
                GM_setValue('summaryMode', mode);
            };
            
            console.log('[AI速读] 事件绑定完成');
        }

        bindKeyboardShortcuts() {
            document.addEventListener('keydown', (e) => {
                if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 's') {
                    e.preventDefault();
                    this.toggleSidebar();
                }
                if (e.key === 'Escape' && this.isOpen) {
                    this.toggleSidebar();
                }
            });
        }

        updateTemplateUI(template) {
            const descEl = this.Q('#template-description');
            const promptEl = this.Q('#cfg-prompt-sum');
            
            if (template === 'custom') {
                descEl.textContent = '使用自定义提示词，可以根据需要自由编辑';
                promptEl.disabled = false;
                promptEl.style.opacity = '1';
            } else {
                const tmpl = SUMMARY_TEMPLATES[template];
                if (tmpl) {
                    descEl.textContent = `${tmpl.icon} ${tmpl.description}`;
                    promptEl.value = tmpl.prompt;
                    promptEl.disabled = true;
                    promptEl.style.opacity = '0.7';
                }
            }
        }

        updateSummaryModeUI(mode) {
            const descEl = this.Q('#mode-description');
            
            const descriptions = {
                full: '对整篇文章进行全面总结，适合短文章或需要完整理解的内容',
                structured: '识别文章结构，按章节分段总结，适合长文章和技术文档。会自动检测标题层级，生成结构化摘要',
                outline: '快速生成文章大纲，列出所有章节标题，适合快速了解文章结构'
            };
            
            descEl.textContent = descriptions[mode] || descriptions.full;
        }

        toggleTheme() {
            // 主题循环: light -> orange -> brown -> gold -> mono -> dark -> light
            const currentTheme = this.currentTheme || 'light';
            
            // 移除所有主题类
            this.host.classList.remove('dark-theme', 'orange-theme', 'brown-theme', 'gold-theme', 'mono-theme');
            
            if (currentTheme === 'light') {
                // 切换到橙红主题
                this.currentTheme = 'orange';
                this.host.classList.add('orange-theme');
                this.Q('#btn-theme').textContent = '🟤';
                this.Q('#btn-theme').title = '切换到棕色主题';
            } else if (currentTheme === 'orange') {
                // 切换到棕色主题
                this.currentTheme = 'brown';
                this.host.classList.add('brown-theme');
                this.Q('#btn-theme').textContent = '🟡';
                this.Q('#btn-theme').title = '切换到金色主题';
            } else if (currentTheme === 'brown') {
                // 切换到金色主题
                this.currentTheme = 'gold';
                this.host.classList.add('gold-theme');
                this.Q('#btn-theme').textContent = '⚫';
                this.Q('#btn-theme').title = '切换到黑白主题';
            } else if (currentTheme === 'gold') {
                // 切换到黑白主题
                this.currentTheme = 'mono';
                this.host.classList.add('mono-theme');
                this.Q('#btn-theme').textContent = '🌙';
                this.Q('#btn-theme').title = '切换到深色主题';
            } else if (currentTheme === 'mono') {
                // 切换到深色主题
                this.currentTheme = 'dark';
                this.host.classList.add('dark-theme');
                this.Q('#btn-theme').textContent = '☀️';
                this.Q('#btn-theme').title = '切换到浅色主题';
            } else {
                // 切换到浅色主题
                this.currentTheme = 'light';
                this.Q('#btn-theme').textContent = '🔶';
                this.Q('#btn-theme').title = '切换到橙红主题';
            }
            
            GM_setValue('currentTheme', this.currentTheme);
            console.log('[AI速读] 切换主题:', this.currentTheme);
        }

        showToast(message, type = '') {
            const toast = this.Q('#toast');
            toast.textContent = message;
            toast.className = 'toast' + (type ? ` ${type}` : '');

            requestAnimationFrame(() => {
                toast.classList.add('show');
            });

            setTimeout(() => {
                toast.classList.remove('show');
            }, 2500);
        }

        copyToClipboard(text) {
            try {
                GM_setClipboard(text, 'text');
                return true;
            } catch (e) {
                const textarea = document.createElement('textarea');
                textarea.value = text;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                return true;
            }
        }

        updateScrollButtons() {
            const chatMessages = this.Q('#chat-messages');
            const scrollTop = chatMessages.scrollTop;
            const scrollHeight = chatMessages.scrollHeight;
            const clientHeight = chatMessages.clientHeight;
            const distanceToBottom = scrollHeight - scrollTop - clientHeight;

            const btnTop = this.Q('#btn-scroll-top');
            const btnBottom = this.Q('#btn-scroll-bottom');

            if (scrollTop > 50) {
                btnTop.classList.add('visible');
            } else {
                btnTop.classList.remove('visible');
            }

            if (this.isGenerating && this.userScrolledUp) {
                btnBottom.classList.add('visible', 'generating');
            } else if (distanceToBottom > 50) {
                btnBottom.classList.add('visible');
                btnBottom.classList.remove('generating');
            } else {
                btnBottom.classList.remove('visible', 'generating');
            }
        }

        scrollToTop() {
            const chatMessages = this.Q('#chat-messages');
            chatMessages.scrollTo({ top: 0, behavior: 'smooth' });
        }

        scrollToBottom(force = false) {
            if (!force && !GM_getValue('autoScroll', true)) {
                this.updateScrollButtons();
                return;
            }
            if (!force && this.userScrolledUp) {
                this.updateScrollButtons();
                return;
            }
            const chatMessages = this.Q('#chat-messages');
            this.isProgrammaticScroll = true;
            setTimeout(() => {
                chatMessages.scrollTop = chatMessages.scrollHeight;
                setTimeout(() => {
                    this.isProgrammaticScroll = false;
                    this.updateScrollButtons();
                }, 50);
            }, 0);
        }

        forceScrollToBottom() {
            this.userScrolledUp = false;
            const chatMessages = this.Q('#chat-messages');
            this.isProgrammaticScroll = true;
            setTimeout(() => {
                chatMessages.scrollTop = chatMessages.scrollHeight;
                setTimeout(() => {
                    this.isProgrammaticScroll = false;
                    this.updateScrollButtons();
                }, 50);
            }, 0);
        }

        clearChat() {
            if (this.chatHistory.length === 0) return;

            if (confirm('确定要清空所有对话记录吗？\n（总结上下文将保留，可以继续提问）')) {
                if (this.chatHistory.length > 3) {
                    this.chatHistory = this.chatHistory.slice(0, 3);
                }
                this.Q('#chat-list').innerHTML = '';
                this.userMessageCount = 0;
                this.updateMessageCount();
                if (this.chatHistory.length <= 3) {
                    const emptyDiv = this.Q('#chat-empty');
                    emptyDiv.classList.remove('hidden');
                    emptyDiv.innerHTML = '<span class="tip-icon">💬</span>对话已清空<br>可以继续基于网页内容提问';
                }

                this.showToast('对话已清空');
            }
        }

        updateMessageCount() {
            this.Q('#msg-count').textContent = this.userMessageCount;
        }

        toggleSidebar() {
            this.isOpen = !this.isOpen;
            const sidebar = this.Q('#sidebar');
            const btn = this.Q('#toggle-btn');

            if (this.isOpen) {
                sidebar.classList.add('open');
                btn.classList.add('arrow-flip');
                this.squeezeBody(true);
                this.updatePageInfo();
            } else {
                sidebar.classList.remove('open');
                btn.classList.remove('arrow-flip');
                this.squeezeBody(false);
            }

            this.updateButtonPosition();
        }

        squeezeBody(active) {
            const body = document.body;
            body.style.transition = 'margin 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
            if (!active) {
                body.style.marginLeft = '';
                body.style.marginRight = '';
            } else {
                if (this.side === 'left') {
                    body.style.marginLeft = `${this.sidebarWidth}px`;
                    body.style.marginRight = '';
                } else {
                    body.style.marginRight = `${this.sidebarWidth}px`;
                    body.style.marginLeft = '';
                }
            }
        }

        switchTab(tabName) {
            this.shadow.querySelectorAll('.tab-item').forEach(t => {
                t.classList.toggle('active', t.dataset.tab === tabName);
            });
            this.shadow.querySelectorAll('.view-page').forEach(p => {
                p.classList.toggle('active', p.id === `page-${tabName}`);
            });
            this.currentTab = tabName;
            if (tabName === 'chat') {
                setTimeout(() => this.updateScrollButtons(), 100);
            }
            if (tabName === 'summary') {
                this.updatePageInfo();
            }
        }

        updatePageInfo() {
            try {
                const pageData = Core.extractPageContent();
                const titleEl = this.Q('#page-title-display');
                const urlEl = this.Q('#page-url-display');
                
                if (titleEl) titleEl.textContent = pageData.title || '无标题';
                if (urlEl) {
                    urlEl.textContent = pageData.url;
                    urlEl.title = pageData.url;
                }
                
                // 在控制台输出调试信息
                if (pageData.success) {
                    console.log('[AI速读] 页面信息更新成功:', {
                        title: pageData.title,
                        contentLength: pageData.contentLength,
                        method: pageData.extractMethod
                    });
                } else {
                    console.error('[AI速读] 页面信息更新失败:', pageData.error);
                }
            } catch (error) {
                console.error('[AI速读] updatePageInfo 错误:', error);
            }
        }

        initRangeInputs() {
            // 通用版本不需要楼层范围
        }

        setRange(type) {
            // 通用版本不需要楼层范围
        }

        setLoading(btnId, isLoading) {
            const btn = this.Q(btnId);
            this.isGenerating = isLoading;
            btn.disabled = isLoading;
            btn.classList.toggle('loading', isLoading);
            if (btnId === '#btn-send') {
                const input = this.Q('#chat-input');
                if (input) {
                    input.disabled = isLoading;
                    input.placeholder = isLoading ? '正在生成回复...' : '输入你的问题... (Enter 发送)';
                }
            }
        }

        async doSummary() {
            this.setLoading('#btn-summary', true);
            const resultBox = this.Q('#summary-result');
            resultBox.classList.remove('empty');
            
            // 获取总结模式
            const mode = GM_getValue('summaryMode', 'full');
            
            resultBox.innerHTML = `
                <div style="color:var(--text-sec); display:flex; align-items:center; gap:10px;">
                    <div class="thinking">
                        <div class="thinking-dot"></div>
                        <div class="thinking-dot"></div>
                        <div class="thinking-dot"></div>
                    </div>
                    正在提取网页内容...
                </div>
            `;

            try {
                // 根据模式选择不同的处理方式
                if (mode === 'outline') {
                    await this.doOutlineSummary(resultBox);
                } else if (mode === 'structured') {
                    await this.doStructuredSummary(resultBox);
                } else {
                    await this.doFullSummary(resultBox);
                }
            } catch (e) {
                const errorHtml = `
                    <div style="color:var(--danger); padding: 20px;">
                        <div style="font-size: 18px; margin-bottom: 12px;">❌ 总结失败</div>
                        <div style="font-size: 14px; line-height: 1.6; color: var(--text-sec);">
                            ${Core.escapeHtml(e.message)}
                        </div>
                    </div>
                `;
                resultBox.innerHTML = errorHtml;
                this.setLoading('#btn-summary', false);
                console.error('[AI速读] doSummary 错误:', e);
            }
        }

        // 完整总结模式
        async doFullSummary(resultBox) {
            // 提取当前页面内容
            const pageData = Core.extractPageContent();
            
            console.log('[AI速读] 页面数据:', pageData);
            
            if (!pageData.success || !pageData.content || pageData.content.length < 50) {
                const errorMsg = pageData.error || '未能提取到有效的网页内容';
                throw new Error(`${errorMsg}\n\n提示：\n1. 请确保页面已完全加载\n2. 某些动态加载的页面可能需要等待内容加载完成\n3. 可以尝试刷新页面后重试\n\n提取到的内容长度: ${pageData.contentLength || 0} 字`);
            }

            this.postContent = `标题: ${pageData.title}\nURL: ${pageData.url}\n时间: ${pageData.timestamp}\n提取方式: ${pageData.extractMethod}\n内容长度: ${pageData.contentLength} 字\n\n内容:\n${pageData.content}`;

            resultBox.innerHTML = `
                <div style="color:var(--text-sec); display:flex; align-items:center; gap:10px;">
                    <div class="thinking">
                        <div class="thinking-dot"></div>
                        <div class="thinking-dot"></div>
                        <div class="thinking-dot"></div>
                    </div>
                    AI 正在分析中... (已提取 ${pageData.contentLength} 字)
                </div>
            `;

            // 获取提示词（根据模板）
            const template = GM_getValue('summaryTemplate', 'general');
            let sysPrompt;
            if (template === 'custom') {
                sysPrompt = GM_getValue('prompt_sum', SUMMARY_TEMPLATES.general.prompt);
            } else {
                sysPrompt = SUMMARY_TEMPLATES[template]?.prompt || SUMMARY_TEMPLATES.general.prompt;
            }
            
            const messages = [
                { role: 'system', content: sysPrompt },
                { role: 'user', content: `网页内容:\n${this.postContent}` }
            ];

            let aiText = '';
            await Core.streamChat(messages,
                (chunk) => {
                    aiText += chunk;
                    const currentBlock = resultBox.querySelector('[data-thinking-block]');
                    const isExpanded = currentBlock?.classList.contains('expanded') || false;

                    resultBox.innerHTML = `
                        <div class="result-actions">
                            <button class="result-action-btn" id="btn-copy-summary">📋 复制</button>
                        </div>
                    ` + Core.renderWithThinking(aiText, true, isExpanded);
                    if (GM_getValue('autoScroll', true)) {
                        setTimeout(() => {
                            resultBox.scrollTop = resultBox.scrollHeight;
                            const thinkingInner = resultBox.querySelector('.thinking-content-inner');
                            if (thinkingInner && isExpanded) {
                                thinkingInner.scrollTop = thinkingInner.scrollHeight;
                            }
                        }, 0);
                    }
                    const copyBtn = this.Q('#btn-copy-summary');
                    if (copyBtn) {
                        copyBtn.onclick = () => {
                            this.copyToClipboard(aiText);
                            copyBtn.classList.add('copied');
                            copyBtn.textContent = '✓ 已复制';
                            setTimeout(() => {
                                copyBtn.classList.remove('copied');
                                copyBtn.textContent = '📋 复制';
                            }, 2000);
                        };
                    }
                },
                () => {
                    this.setLoading('#btn-summary', false);
                    const arrowUpIcon = `<svg viewBox="0 0 24 24"><path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/></svg>`;
                    
                    resultBox.innerHTML = `
                        <div class="result-actions">
                            <button class="result-action-btn" id="btn-copy-summary">📋 复制</button>
                            <button class="result-action-btn" id="btn-toggle-expand">📖 收起</button>
                        </div>
                        <button class="result-expand-btn" id="btn-expand-bottom">
                            ${arrowUpIcon}
                            <span>展开查看完整内容</span>
                        </button>
                    ` + Core.renderWithThinking(aiText, false);
                    
                    // 默认展开状态，不添加 collapsed 类
                    resultBox.classList.remove('collapsed');
                    
                    // 复制按钮
                    const copyBtn = this.Q('#btn-copy-summary');
                    if (copyBtn) {
                        copyBtn.onclick = () => {
                            this.copyToClipboard(aiText);
                            copyBtn.classList.add('copied');
                            copyBtn.textContent = '✓ 已复制';
                            setTimeout(() => {
                                copyBtn.classList.remove('copied');
                                copyBtn.textContent = '📋 复制';
                            }, 2000);
                        };
                    }
                    
                    // 展开/收起按钮（顶部）
                    const toggleBtn = this.Q('#btn-toggle-expand');
                    if (toggleBtn) {
                        toggleBtn.onclick = () => {
                            const isCollapsed = resultBox.classList.contains('collapsed');
                            if (isCollapsed) {
                                resultBox.classList.remove('collapsed');
                                toggleBtn.textContent = '📖 收起';
                            } else {
                                resultBox.classList.add('collapsed');
                                toggleBtn.textContent = '📖 展开';
                            }
                        };
                    }
                    
                    // 展开按钮（底部）
                    const expandBtn = this.Q('#btn-expand-bottom');
                    if (expandBtn) {
                        expandBtn.onclick = () => {
                            resultBox.classList.remove('collapsed');
                            if (toggleBtn) toggleBtn.textContent = '📖 收起';
                        };
                    }

                    this.lastSummary = aiText;
                    const chatPrompt = GM_getValue('prompt_chat', '');
                    this.chatHistory = [
                        { role: 'system', content: chatPrompt },
                        { role: 'user', content: `以下是网页内容供你参考:\n${this.postContent}` },
                        { role: 'assistant', content: aiText }
                    ];
                    this.Q('#chat-list').innerHTML = '';
                    this.userMessageCount = 0;
                    this.updateMessageCount();
                    this.Q('#chat-empty').classList.remove('hidden');
                    this.Q('#chat-empty').innerHTML = '<span class="tip-icon">✅</span>总结已完成！<br>现在可以基于网页内容进行对话';
                    
                    console.log('[AI速读] 总结完成');
                },
                (err) => {
                    resultBox.innerHTML = `<div style="color:var(--danger)">❌ 错误: ${err}</div>`;
                    this.setLoading('#btn-summary', false);
                    this.showToast('总结失败: ' + err, 'error');
                    console.error('[AI速读] 总结失败:', err);
                }
            );
        }

        // 大纲模式
        async doOutlineSummary(resultBox) {
            resultBox.innerHTML = `
                <div style="color:var(--text-sec); display:flex; align-items:center; gap:10px;">
                    <div class="thinking">
                        <div class="thinking-dot"></div>
                        <div class="thinking-dot"></div>
                        <div class="thinking-dot"></div>
                    </div>
                    正在分析文章结构...
                </div>
            `;

            // 检测文章结构
            const headings = Core.detectArticleStructure();
            
            if (headings.length === 0) {
                throw new Error('未检测到文章标题结构\n\n提示：\n1. 该页面可能没有使用标准的标题标签（h1-h6）\n2. 建议使用"完整总结"模式');
            }

            // 生成大纲
            const outline = Core.generateOutline(headings);
            const pageData = Core.extractPageContent();
            
            let result = `# 📋 文章大纲\n\n`;
            result += `**标题**: ${pageData.title}\n`;
            result += `**检测到**: ${headings.length} 个章节\n\n`;
            result += `---\n\n`;
            result += outline;
            
            // 添加章节详情
            result += `\n## 📊 章节详情\n\n`;
            headings.forEach((h, index) => {
                result += `### ${index + 1}. ${h.text}\n`;
                result += `- **层级**: H${h.level}\n`;
                result += `- **标签**: \`<${h.tag}>\`\n\n`;
            });

            resultBox.innerHTML = `
                <div class="result-actions">
                    <button class="result-action-btn" id="btn-copy-summary">📋 复制</button>
                </div>
            ` + DOMPurify.sanitize(marked.parse(result));

            // 复制按钮
            const copyBtn = this.Q('#btn-copy-summary');
            if (copyBtn) {
                copyBtn.onclick = () => {
                    this.copyToClipboard(result);
                    copyBtn.classList.add('copied');
                    copyBtn.textContent = '✓ 已复制';
                    setTimeout(() => {
                        copyBtn.classList.remove('copied');
                        copyBtn.textContent = '📋 复制';
                    }, 2000);
                };
            }

            this.lastSummary = result;
            this.setLoading('#btn-summary', false);
            console.log('[AI速读] 大纲生成完成');
        }

        // 结构化总结模式
        async doStructuredSummary(resultBox) {
            resultBox.innerHTML = `
                <div style="color:var(--text-sec); display:flex; align-items:center; gap:10px;">
                    <div class="thinking">
                        <div class="thinking-dot"></div>
                        <div class="thinking-dot"></div>
                        <div class="thinking-dot"></div>
                    </div>
                    正在分析文章结构...
                </div>
            `;

            // 检测文章结构
            const headings = Core.detectArticleStructure();
            
            if (headings.length === 0) {
                throw new Error('未检测到文章标题结构\n\n提示：\n1. 该页面可能没有使用标准的标题标签（h1-h6）\n2. 建议使用"完整总结"模式');
            }

            if (headings.length > 20) {
                throw new Error(`检测到 ${headings.length} 个章节，数量过多\n\n提示：\n1. 建议使用"大纲模式"快速查看结构\n2. 或使用"完整总结"模式对全文总结`);
            }

            const pageData = Core.extractPageContent();
            
            // 生成结构化总结
            let result = `# 📑 结构化总结\n\n`;
            result += `**标题**: ${pageData.title}\n`;
            result += `**章节数**: ${headings.length}\n\n`;
            result += `---\n\n`;

            // 按章节总结
            for (let i = 0; i < headings.length; i++) {
                const section = headings[i];
                const nextSection = headings[i + 1];
                
                resultBox.innerHTML = `
                    <div style="color:var(--text-sec); display:flex; align-items:center; gap:10px;">
                        <div class="thinking">
                            <div class="thinking-dot"></div>
                            <div class="thinking-dot"></div>
                            <div class="thinking-dot"></div>
                        </div>
                        正在总结第 ${i + 1}/${headings.length} 章节: ${section.text}
                    </div>
                `;

                const content = Core.extractBySection(section, nextSection);
                
                // 添加章节标题
                result += `${'#'.repeat(section.level + 1)} ${section.text}\n\n`;
                
                if (content.length < 50) {
                    result += `> 内容过短，已跳过总结\n\n`;
                } else if (content.length < 500) {
                    // 内容较短，直接显示
                    result += `${content}\n\n`;
                } else {
                    // 内容较长，生成摘要
                    const summary = await this.summarizeSection(section.text, content);
                    result += `${summary}\n\n`;
                }
                
                result += `---\n\n`;
            }

            resultBox.innerHTML = `
                <div class="result-actions">
                    <button class="result-action-btn" id="btn-copy-summary">📋 复制</button>
                </div>
            ` + DOMPurify.sanitize(marked.parse(result));

            // 复制按钮
            const copyBtn = this.Q('#btn-copy-summary');
            if (copyBtn) {
                copyBtn.onclick = () => {
                    this.copyToClipboard(result);
                    copyBtn.classList.add('copied');
                    copyBtn.textContent = '✓ 已复制';
                    setTimeout(() => {
                        copyBtn.classList.remove('copied');
                        copyBtn.textContent = '📋 复制';
                    }, 2000);
                };
            }

            this.lastSummary = result;
            this.postContent = `标题: ${pageData.title}\n\n结构化总结:\n${result}`;
            
            // 设置对话上下文
            const chatPrompt = GM_getValue('prompt_chat', '');
            this.chatHistory = [
                { role: 'system', content: chatPrompt },
                { role: 'user', content: `以下是网页的结构化总结:\n${this.postContent}` },
                { role: 'assistant', content: result }
            ];
            
            this.setLoading('#btn-summary', false);
            console.log('[AI速读] 结构化总结完成');
        }

        // 总结单个章节
        async summarizeSection(title, content) {
            const prompt = `请简要总结以下章节的核心内容（2-3句话）：

章节标题：${title}

内容：
${content.substring(0, 2000)}`;

            let summary = '';
            
            try {
                const messages = [
                    { role: 'user', content: prompt }
                ];
                
                await Core.streamChat(messages,
                    (chunk) => {
                        summary += chunk;
                    },
                    () => {},
                    (err) => {
                        console.error('[AI速读] 章节总结失败:', err);
                        summary = '(总结失败)';
                    }
                );
            } catch (e) {
                summary = '(总结失败)';
            }
            
            return summary || '(无内容)';
        }

        async doChat() {
            if (this.isGenerating) return;
            if (this.chatHistory.length === 0) {
                return alert('请先在「总结」页面生成网页内容摘要');
            }

            const input = this.Q('#chat-input');
            const txt = input.value.trim();
            if (!txt) return;

            input.value = '';
            input.style.height = 'auto';
            this.Q('#chat-empty').classList.add('hidden');
            this.userScrolledUp = false;

            this.addBubble('user', txt);
            this.chatHistory.push({ role: 'user', content: txt });
            this.userMessageCount++;
            this.updateMessageCount();

            const msgDiv = this.addBubble('ai', '');
            msgDiv.innerHTML = `
                <div class="thinking">
                    <div class="thinking-dot"></div>
                    <div class="thinking-dot"></div>
                    <div class="thinking-dot"></div>
                </div>
            `;
            let aiText = '';

            this.setLoading('#btn-send', true);

            await Core.streamChat(this.chatHistory,
                (chunk) => {
                    aiText += chunk;
                    const currentBlock = msgDiv.querySelector('[data-thinking-block]');
                    const isExpanded = currentBlock?.classList.contains('expanded') || false;

                    msgDiv.innerHTML = Core.renderWithThinking(aiText, true, isExpanded);
                    if (GM_getValue('autoScroll', true) && isExpanded) {
                        setTimeout(() => {
                            const thinkingInner = msgDiv.querySelector('.thinking-content-inner');
                            if (thinkingInner) {
                                thinkingInner.scrollTop = thinkingInner.scrollHeight;
                            }
                        }, 0);
                    }
                    this.scrollToBottom();
                },
                () => {
                    msgDiv.innerHTML = Core.renderWithThinking(aiText, false);
                    this.chatHistory.push({ role: 'assistant', content: aiText });
                    this.setLoading('#btn-send', false);
                    this.userScrolledUp = false;
                    this.updateScrollButtons();
                },
                (err) => {
                    msgDiv.innerHTML += `<br><span style="color:var(--danger)">❌ ${err}</span>`;
                    this.setLoading('#btn-send', false);
                }
            );
        }

        addBubble(role, text) {
            const div = document.createElement('div');
            div.className = `bubble bubble-${role}`;
            div.innerHTML = role === 'user' ? text : Core.renderWithThinking(text);
            this.Q('#chat-list').appendChild(div);
            this.scrollToBottom();
            return div;
        }

        // ========== 导出功能相关方法 ==========

        async doExport() {
            const exportType = this.Q('#export-type').value;
            const statusBox = this.Q('#export-status');

            console.log('[AI速读] 开始导出，类型:', exportType);

            this.setLoading('#btn-export', true);
            statusBox.classList.remove('empty');
            statusBox.innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><div class="thinking"><div class="thinking-dot"></div><div class="thinking-dot"></div><div class="thinking-dot"></div></div>正在准备导出...</div>`;

            try {
                if (exportType === 'summary') {
                    await this.exportSummary(statusBox);
                } else if (exportType === 'chat') {
                    await this.exportChat(statusBox);
                } else if (exportType === 'html') {
                    await this.exportHtml(statusBox);
                }
                this.setLoading('#btn-export', false);
            } catch (e) {
                console.error('[AI速读] 导出失败:', e);
                statusBox.innerHTML = `<div style="color:var(--danger)">❌ 导出失败: ${e.message}</div>`;
                this.setLoading('#btn-export', false);
                this.showToast('导出失败: ' + e.message, 'error');
            }
        }

        async exportSummary(statusBox) {
            const includeThinking = this.Q('#export-include-thinking').checked;
            
            if (!this.lastSummary) {
                throw new Error('暂无总结内容，请先生成总结');
            }

            statusBox.innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><div class="thinking"><div class="thinking-dot"></div><div class="thinking-dot"></div><div class="thinking-dot"></div></div>正在生成 Markdown 文件...</div>`;

            const pageData = Core.extractPageContent();
            let content = '';

            // 添加页面信息
            content += `# ${pageData.title}\n\n`;
            content += `> 来源: ${pageData.url}\n`;
            content += `> 导出时间: ${new Date().toLocaleString('zh-CN')}\n\n`;
            content += `---\n\n`;

            // 添加总结内容
            if (includeThinking) {
                const { thinking, content: mainContent } = Core.parseThinkingContent(this.lastSummary);
                
                if (thinking) {
                    content += `## 💡 思考过程\n\n`;
                    content += `${thinking}\n\n`;
                    content += `---\n\n`;
                }
                
                if (mainContent) {
                    content += `## 📝 总结内容\n\n`;
                    content += `${mainContent}\n\n`;
                }
            } else {
                const { content: mainContent } = Core.parseThinkingContent(this.lastSummary);
                content += `## 📝 总结内容\n\n`;
                content += `${mainContent}\n\n`;
            }

            // 添加页脚
            content += `---\n\n`;
            content += `*由 AI速读 生成*\n`;

            const filename = Core.sanitizeFilename(`${pageData.title}_总结.md`);
            Core.downloadFile(content, filename, 'text/markdown');

            statusBox.innerHTML = `<div style="color:var(--success)">✅ Markdown 文件已导出！<br><small>文件名: ${filename}</small></div>`;
            this.showToast('总结导出成功', 'success');
        }

        async exportChat(statusBox) {
            if (this.chatHistory.length === 0) {
                throw new Error('暂无对话历史');
            }

            statusBox.innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><div class="thinking"><div class="thinking-dot"></div><div class="thinking-dot"></div><div class="thinking-dot"></div></div>正在生成对话文本...</div>`;

            const pageData = Core.extractPageContent();
            let content = '';

            // 添加页面信息
            content += `对话历史 - ${pageData.title}\n`;
            content += `来源: ${pageData.url}\n`;
            content += `导出时间: ${new Date().toLocaleString('zh-CN')}\n`;
            content += `对话轮数: ${this.chatHistory.filter(m => m.role === 'user').length}\n`;
            content += `\n${'='.repeat(60)}\n\n`;

            // 添加对话内容
            for (const msg of this.chatHistory) {
                if (msg.role === 'system') continue;
                
                const label = msg.role === 'user' ? '👤 用户' : '🤖 AI';
                content += `${label}:\n`;
                
                if (msg.role === 'assistant') {
                    const { thinking, content: mainContent } = Core.parseThinkingContent(msg.content);
                    if (thinking) {
                        content += `\n[思考过程]\n${thinking}\n\n`;
                    }
                    content += `${mainContent}\n`;
                } else {
                    content += `${msg.content}\n`;
                }
                
                content += `\n${'-'.repeat(60)}\n\n`;
            }

            // 添加页脚
            content += `\n由 AI速读 生成\n`;

            const filename = Core.sanitizeFilename(`${pageData.title}_对话.txt`);
            Core.downloadFile(content, filename, 'text/plain');

            statusBox.innerHTML = `<div style="color:var(--success)">✅ 对话文本已导出！<br><small>文件名: ${filename}</small></div>`;
            this.showToast('对话导出成功', 'success');
        }

        async exportHtml(statusBox) {
            const includeOriginal = this.Q('#export-include-original').checked;
            const theme = this.Q('#export-html-theme').value;

            statusBox.innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><div class="thinking"><div class="thinking-dot"></div><div class="thinking-dot"></div><div class="thinking-dot"></div></div>正在生成 HTML 文件...</div>`;

            const pageData = Core.extractPageContent();
            
            const themeColors = theme === 'dark' ? {
                bg: '#1a1f1c',
                card: '#232a26',
                text: '#e8f5ef',
                textSec: '#a8c9b8',
                border: 'rgba(107, 194, 153, 0.15)',
                primary: '#6bc299'
            } : {
                bg: '#f5f9f7',
                card: '#ffffff',
                text: '#1f3a2e',
                textSec: '#4a6456',
                border: 'rgba(82, 166, 125, 0.12)',
                primary: '#52a67d'
            };

            let summaryHtml = '';
            if (this.lastSummary) {
                const { thinking, content } = Core.parseThinkingContent(this.lastSummary);
                
                if (thinking) {
                    summaryHtml += `
                        <div style="background: ${theme === 'dark' ? 'rgba(107, 194, 153, 0.05)' : 'rgba(82, 166, 125, 0.05)'}; padding: 20px; border-radius: 8px; margin-bottom: 20px; border: 1px solid ${themeColors.border};">
                            <h3 style="color: ${themeColors.primary}; margin-top: 0;">💡 思考过程</h3>
                            <div style="color: ${themeColors.textSec}; line-height: 1.8;">${marked.parse(thinking)}</div>
                        </div>
                    `;
                }
                
                if (content) {
                    summaryHtml += `
                        <div style="line-height: 1.8;">
                            ${marked.parse(content)}
                        </div>
                    `;
                }
            }

            let originalHtml = '';
            if (includeOriginal && pageData.content) {
                const contentPreview = pageData.content.length > 5000 
                    ? pageData.content.substring(0, 5000) + '\n\n[内容过长，已截断...]'
                    : pageData.content;
                
                originalHtml = `
                    <div style="background: ${themeColors.card}; padding: 20px; border-radius: 8px; margin-top: 30px; border: 1px solid ${themeColors.border};">
                        <h2 style="color: ${themeColors.text}; border-bottom: 2px solid ${themeColors.border}; padding-bottom: 10px;">📄 原始内容</h2>
                        <div style="color: ${themeColors.text}; line-height: 1.8; white-space: pre-wrap; font-family: inherit;">
                            ${Core.escapeHtml(contentPreview)}
                        </div>
                    </div>
                `;
            }

            const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${Core.escapeHtml(pageData.title)} - AI速读</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background: ${themeColors.bg}; 
            color: ${themeColors.text}; 
            line-height: 1.6; 
            padding: 20px; 
        }
        .container { max-width: 900px; margin: 0 auto; }
        .header { 
            background: ${themeColors.card}; 
            padding: 30px; 
            border-radius: 12px; 
            margin-bottom: 20px; 
            border: 1px solid ${themeColors.border}; 
        }
        .header h1 { 
            font-size: 28px; 
            margin-bottom: 15px; 
            color: ${themeColors.text}; 
        }
        .header-meta { 
            color: ${themeColors.textSec}; 
            font-size: 14px; 
            line-height: 1.8;
        }
        .content { 
            background: ${themeColors.card}; 
            padding: 30px; 
            border-radius: 12px; 
            border: 1px solid ${themeColors.border}; 
        }
        .content h2 { 
            color: ${themeColors.text}; 
            margin: 20px 0 12px; 
            border-bottom: 2px solid ${themeColors.border}; 
            padding-bottom: 8px; 
        }
        .content h3 { 
            color: ${themeColors.primary}; 
            margin: 16px 0 10px; 
        }
        .content p { margin-bottom: 14px; }
        .content ul, .content ol { 
            padding-left: 24px; 
            margin: 12px 0; 
        }
        .content li { margin-bottom: 8px; }
        .content code { 
            background: ${theme === 'dark' ? 'rgba(107, 194, 153, 0.1)' : 'rgba(82, 166, 125, 0.08)'}; 
            padding: 3px 8px; 
            border-radius: 4px; 
            font-family: 'Courier New', monospace; 
            font-size: 0.9em; 
        }
        .content pre { 
            background: ${theme === 'dark' ? '#1e1e1e' : '#f5f5f5'}; 
            padding: 15px; 
            border-radius: 8px; 
            overflow-x: auto; 
            margin: 15px 0;
        }
        .content pre code { 
            background: none; 
            padding: 0; 
        }
        .content blockquote { 
            border-left: 4px solid ${themeColors.primary}; 
            padding-left: 15px; 
            margin: 15px 0; 
            color: ${themeColors.textSec}; 
        }
        .content table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 15px 0; 
        }
        .content table th { 
            background: ${themeColors.primary}; 
            color: white; 
            padding: 12px; 
            text-align: left; 
        }
        .content table td { 
            padding: 10px 12px; 
            border-bottom: 1px solid ${themeColors.border}; 
        }
        .content table tr:hover { 
            background: ${theme === 'dark' ? 'rgba(107, 194, 153, 0.05)' : 'rgba(82, 166, 125, 0.05)'}; 
        }
        .footer { 
            text-align: center; 
            color: ${themeColors.textSec}; 
            margin-top: 30px; 
            font-size: 13px; 
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>${Core.escapeHtml(pageData.title)}</h1>
            <div class="header-meta">
                <div>📎 来源: <a href="${pageData.url}" style="color: ${themeColors.primary};">${pageData.url}</a></div>
                <div>📅 导出时间: ${pageData.timestamp}</div>
                <div>📊 内容长度: ${pageData.contentLength} 字</div>
            </div>
        </div>
        <div class="content">
            <h2>📝 AI 总结</h2>
            ${summaryHtml || '<p style="color: ' + themeColors.textSec + ';">暂无总结内容</p>'}
        </div>
        ${originalHtml}
        <div class="footer">
            由 AI速读 生成 | ${new Date().toLocaleString('zh-CN')}
        </div>
    </div>
</body>
</html>`;

            const filename = Core.sanitizeFilename(`${pageData.title}_快照.html`);
            Core.downloadFile(html, filename, 'text/html');

            statusBox.innerHTML = `<div style="color:var(--success)">✅ HTML 文件已导出！<br><small>文件名: ${filename}</small></div>`;
            this.showToast('HTML 导出成功', 'success');
        }
    }

    window.addEventListener('load', () => new AppUI());

})();
