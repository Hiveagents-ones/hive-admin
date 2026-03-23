import type { ThemeConfig } from "antd";

/**
 * ONES 主题配置
 * 设计语言来源: /Users/prayer/grid/ 像素 Logo 项目
 * 极简黑白 + 网格美学
 */
const onesTheme: ThemeConfig = {
  token: {
    // 主色 — Logo 像素色
    colorPrimary: "#222222",
    // 圆角 — 像素/网格感，偏方正
    borderRadius: 4,
    // 字体
    fontFamily: "system-ui, -apple-system, sans-serif",
    // 边框
    colorBorder: "#eeeeee",
    colorBorderSecondary: "#eeeeee",
    // 背景
    colorBgLayout: "#f7f7f7",
    // 文字
    colorText: "#222222",
    colorTextSecondary: "#666666",
    // 链接
    colorLink: "#222222",
    colorLinkHover: "#555555",
  },
  components: {
    Layout: {
      siderBg: "#ffffff",
      headerBg: "#ffffff",
      bodyBg: "#f7f7f7",
    },
    Menu: {
      itemBg: "transparent",
      itemColor: "#666666",
      itemHoverColor: "#222222",
      itemHoverBg: "#f5f5f5",
      itemSelectedColor: "#222222",
      itemSelectedBg: "#f0f0f0",
      darkItemBg: "transparent",
    },
    Button: {
      primaryColor: "#ffffff",
      colorPrimary: "#222222",
      colorPrimaryHover: "#444444",
      colorPrimaryActive: "#000000",
    },
    Card: {
      borderRadiusLG: 4,
    },
  },
};

export default onesTheme;
