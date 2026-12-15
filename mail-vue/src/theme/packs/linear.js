/**
 * Linear 风格主题包 —— 灵感源自 Awwwards 标杆产品 Linear 的暗黑精密机能美学。
 *
 * 核心特征：
 *  1. 底色：Deep Obsidian（深黑曜石色 #08090A），无厚重卡片阴影，靠 1px 微细半透明描边区分
 *  2. 主色：Electric Indigo（经典电罗兰紫 #5E6AD2）
 *  3. 高光与质感：浮层与面板具备精密内高光（inset 0 1px 0 0 rgba(255,255,255,0.08)）
 *  4. 登录页：暗夜环境弥散光（Ambient Glow）+ 28px 极细精密网格点阵
 */

const LINEAR_PRIMARY = {
    '--el-color-primary': '#5E6AD2',
    '--el-color-primary-dark-2': '#4E58BF',
    '--el-color-primary-light-3': '#717CE0',
    '--el-color-primary-light-5': '#8A94EA',
    '--el-color-primary-light-7': '#B4BCF4',
    '--el-color-primary-light-9': 'rgba(94, 106, 210, 0.15)',
}

// 暗色常态细线与微填充
const DARK_BORDER = 'rgba(255, 255, 255, 0.08)'
const DARK_BORDER_LIGHT = 'rgba(255, 255, 255, 0.05)'
const DARK_HOVER = 'rgba(255, 255, 255, 0.04)'
const DARK_ACTIVE = 'rgba(94, 106, 210, 0.16)'

// 浅色常态细线与微填充
const LIGHT_BORDER = 'rgba(0, 0, 0, 0.08)'
const LIGHT_BORDER_LIGHT = 'rgba(0, 0, 0, 0.05)'
const LIGHT_HOVER = 'rgba(0, 0, 0, 0.03)'
const LIGHT_ACTIVE = 'rgba(94, 106, 210, 0.10)'

export default {
    id: 'linear',
    name: { zh: 'Linear 精密', en: 'Linear' },
    className: 'theme-linear',

    light: {
        meta: { desktop: '#F7F8F9', mobile: '#FFFFFF' },
        vars: {
            ...LINEAR_PRIMARY,
            '--el-bg-color': '#FFFFFF',
            '--el-bg-color-page': '#F7F8F9',
            '--el-bg-color-overlay': '#FFFFFF',
            '--el-fill-color-blank': '#FFFFFF',
            '--el-text-color-primary': '#181A1F',
            '--el-text-color-regular': '#383B42',
            '--el-border-color': LIGHT_BORDER,
            '--el-border-color-light': LIGHT_BORDER_LIGHT,
            '--el-border-color-lighter': LIGHT_BORDER_LIGHT,
            '--el-box-shadow-light': '0 8px 24px rgba(0, 0, 0, 0.06)',
            '--extra-light-fill': '#FAFAFB',
            '--light-ill': '#F2F3F5',
            '--light-border': LIGHT_BORDER,
            '--header-actions-border': `inset 0 -1px 0 0 ${LIGHT_BORDER}`,
            '--loadding-background': 'rgba(255, 255, 255, 0.82)',
            '--dark-border': '#D1D5DB',
            '--base-fill': '#F2F3F5',
            '--regular-text-color': '#4B5563',
            '--light-border-color': LIGHT_BORDER,
            '--choose-account-background': LIGHT_ACTIVE,
            '--email-scroll-content-color': 'rgba(24, 26, 31, 0.55)',
            '--search-hit-background': '#ffe58f',
            '--email-hover-background': LIGHT_HOVER,
            '--email-right-click-background': LIGHT_ACTIVE,
            '--login-border': LIGHT_BORDER,
            '--form-desc-color': '#6B7280',
            '--login-switch-color': '#5E6AD2',
            '--scrollbar-track-color': '#9CA3AF',
            '--base-border-color': LIGHT_BORDER,
            '--secondary-text-color': '#6B7280',
            '--message-block-color': 'rgba(0, 0, 0, 0)',
            '--aside-backgound': '#FBFBFC',
            '--aside-right-border': `inset -1px 0 0 0 ${LIGHT_BORDER}`,
            '--aside-text-color': '#4B5563',
            '--aside-active-text-color': '#181A1F',
            '--aside-item-hover': LIGHT_HOVER,
            '--aside-item-active': LIGHT_ACTIVE,
            '--aside-title-background': 'transparent',
            '--aside-title-color': '#181A1F',
            '--login-sky': '#F7F8F9',
            '--writer-background': 'linear-gradient(135deg, #5E6AD2 0%, #717CE0 100%)',
            '--writer-text-color': '#FFFFFF',
        },
        login: {
            art: 'linear-mesh',
            glass: true,
            panelBg: 'rgba(255, 255, 255, 0.76)',
        },
        editor: {
            skin: 'oxide',
            contentCss: 'default',
            scrollbarTrack: '#FFFFFF',
            scrollbarThumb: '#CBD5E1',
        },
        chart: {
            color: '#181A1F',
            background: '#FFFFFF',
            borderColor: '#FFFFFF',
            scaleLineColor: '#E5E7EB',
            crossColor: '#5E6AD2',
            axisColor: '#6B7280',
            splitLineColor: 'rgba(0, 0, 0, 0.06)',
            gaugeSplitLine: '#5E6AD2',
            containerBackground: 'rgba(94, 106, 210, 0.06)',
            series: ['#5E6AD2', '#0284C7', '#0D9488', '#EA580C', '#E11D48', '#9333EA'],
            accent: '#5E6AD2',
        },
    },

    dark: {
        meta: { desktop: '#08090A', mobile: '#08090A' },
        vars: {
            ...LINEAR_PRIMARY,
            // Linear Obsidian 黑曜石底色
            '--el-bg-color': '#08090A',
            '--el-bg-color-page': '#08090A',
            '--el-bg-color-overlay': '#12131A',
            '--el-fill-color-blank': '#0D0E13',
            '--el-text-color-primary': '#EDEDEF',
            '--el-text-color-regular': '#C5C8D0',
            '--el-border-color': DARK_BORDER,
            '--el-border-color-light': DARK_BORDER_LIGHT,
            '--el-border-color-lighter': DARK_BORDER_LIGHT,
            '--el-box-shadow-light': '0 12px 32px rgba(0, 0, 0, 0.5)',
            '--extra-light-fill': '#0F1017',
            '--light-ill': '#14151E',
            '--light-border': DARK_BORDER,
            '--header-actions-border': `inset 0 -1px 0 0 ${DARK_BORDER}`,
            '--loadding-background': 'rgba(8, 9, 10, 0.75)',
            '--dark-border': '#272832',
            '--base-fill': '#161722',
            '--regular-text-color': '#C5C8D0',
            '--light-border-color': DARK_BORDER,
            '--choose-account-background': DARK_ACTIVE,
            '--email-scroll-content-color': 'rgba(237, 237, 239, 0.45)',
            '--search-hit-background': '#8a6a12',
            '--email-hover-background': DARK_HOVER,
            '--email-right-click-background': DARK_ACTIVE,
            '--login-border': DARK_BORDER,
            '--form-desc-color': '#8A8F98',
            '--login-switch-color': '#717CE0',
            '--scrollbar-track-color': '#363845',
            '--base-border-color': DARK_BORDER,
            '--secondary-text-color': '#8A8F98',
            '--message-block-color': 'rgba(20, 21, 30, 0.35)',
            // 侧栏：深色同频一体化，用 1px 细线分隔
            '--aside-backgound': '#0A0B0E',
            '--aside-right-border': `inset -1px 0 0 0 ${DARK_BORDER}`,
            '--aside-text-color': '#8A8F98',
            '--aside-active-text-color': '#EDEDEF',
            '--aside-item-hover': DARK_HOVER,
            '--aside-item-active': DARK_ACTIVE,
            '--aside-title-background': 'transparent',
            '--aside-title-color': '#EDEDEF',
            '--login-sky': '#08090A',
            '--writer-background': 'linear-gradient(135deg, #5E6AD2 0%, #717CE0 100%)',
            '--writer-text-color': '#FFFFFF',
        },
        login: {
            art: 'linear-mesh',
            glass: true,
            panelBg: 'rgba(15, 16, 21, 0.72)',
        },
        editor: {
            skin: 'oxide-dark',
            contentCss: 'dark',
            scrollbarTrack: '#08090A',
            scrollbarThumb: '#363845',
        },
        chart: {
            color: '#EDEDEF',
            background: '#08090A',
            borderColor: '#08090A',
            scaleLineColor: 'rgba(255, 255, 255, 0.08)',
            crossColor: '#5E6AD2',
            axisColor: '#8A8F98',
            splitLineColor: 'rgba(255, 255, 255, 0.05)',
            gaugeSplitLine: '#5E6AD2',
            containerBackground: 'rgba(94, 106, 210, 0.08)',
            series: ['#5E6AD2', '#38BDF8', '#2DD4BF', '#F97316', '#F43F5E', '#A855F7'],
            accent: '#5E6AD2',
        },
    },
}
