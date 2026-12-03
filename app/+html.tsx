import { ScrollViewStyleReset } from 'expo-router/html';
import type { ReactNode } from 'react';

/**
 * Web only: the root HTML. The 430px column is set by the root layout in React Native
 * styles, so it behaves the same on every platform. This file only sets the page basics.
 */
export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />
        <meta name="theme-color" content="#FAF7F1" />
        <title>Puppy&rsquo;s Corner</title>
        {/* Body scrolling stays off so ScrollView behaves as it does on native. */}
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: pageCss }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const pageCss = `
html, body, #root {
  height: 100%;
  background-color: #FAF7F1;
}
body {
  -webkit-font-smoothing: antialiased;
}
`;
