## 部署前提条件
这是一个使用 [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app) 引导的 [Next.js](https://nextjs.org) 项目。
需要先安装 Node.js，推荐使用 Node.js 18.x 版本。
Node.js 下载地址：https://nodejs.org/en/download/

## 开始使用

首先，运行开发服务器：

```bash
npm run dev
# 或
yarn dev
# 或
pnpm dev
# 或
bun dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看结果。

你可以通过修改 `app/page.tsx` 开始编辑页面。页面会在你编辑文件时自动更新。

本项目使用 [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) 自动优化并加载 [Geist](https://vercel.com/font)，这是 Vercel 推出的新字体系列。

## 了解更多

要了解更多关于 Next.js 的信息，请查看以下资源：

- [Next.js 文档](https://nextjs.org/docs) - 了解 Next.js 功能和 API。
- [学习 Next.js](https://nextjs.org/learn) - 一个 Next.js 交互式教程。

你可以查看 [Next.js GitHub 仓库](https://github.com/vercel/next.js) - 欢迎反馈和贡献！

## 部署到 Vercel

部署 Next.js 应用程序最简单的方法是使用 Next.js 创建者提供的 [Vercel 平台](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme)。

查看我们的 [Next.js 部署文档](https://nextjs.org/docs/app/building-your-application/deploying) 了解更多详细信息。

## API Key 获取

- Moonshot (Kimi) API Key: https://platform.moonshot.cn/docs/overview
- DeepSeek API Key: https://platform.deepseek.com/
- Gemini API Key: https://aistudio.google.com/
- Doubao API Key: https://console.volcengine.com/
- Qwen API Key: https://bailian.console.aliyun.com/

其他的模型需要中转 API，目前程序设置的默认使用 yibu 平台，如果需要其他平台，需要在 `src/lib/aiService.ts` 中修改。
一步 API 控制台：https://yibuapi.com/console