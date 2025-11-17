'use client';

import React from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { useTheme } from '@/context/ThemeContext';

export default function AntdConfigProvider({ children }: { children: React.ReactNode }) {
  let theme = 'light';
  let isDark = false;

  try {
    const themeContext = useTheme();
    theme = themeContext.theme;
    isDark = theme === 'dark';
  } catch (error) {
    // Theme context not available yet, use default light theme
    console.warn('Theme context not available, using light theme as default');
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          fontFamily: "var(--font-nunito), 'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
          fontSize: 14,
          borderRadius: 8,
          colorPrimary: '#3b82f6',
          colorSuccess: '#10b981',
          colorWarning: '#f59e0b',
          colorError: '#ef4444',
          colorInfo: '#3b82f6',
        },
        components: {
          Button: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
            controlHeight: 36,
          },
          Input: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
            controlHeight: 36,
          },
          Select: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
            controlHeight: 36,
          },
          Table: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
          },
          Modal: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
          },
          Card: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
          },
          Form: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
          },
          Menu: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
          },
          Drawer: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
          },
          Typography: {
            fontFamily: "var(--font-nunito), 'Nunito', sans-serif",
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
