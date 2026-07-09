---
id: overview
title: 夥伴總覽 Partner Overview
slug: overview
sidebar_position: -2
---

# 夥伴總覽 Partner Overview

ChanGPT 以現代 AI 技術（Agentic RAG、MCP、可溯源引用）推進**宗教科技（Religious-tech）**。
我們對夥伴開放兩條存取路徑，依你的使用情境選擇其一或並用。

ChanGPT advances **Religious-tech** with a modern AI stack — Agentic RAG, the Model
Context Protocol (MCP), and grounded, citable answers. Partners access our services
through one of two paths:

## 兩條存取路徑 Two ways in

| | **DDC MCP** | **Partner API** |
|---|---|---|
| **適合 Best for** | 直接在 Claude / MCP 客戶端中檢索《法鼓全集》 | 以 API 建構自己的問答 / 對話應用 |
| **服務 Serves** | 語意檢索：110 冊聖嚴法師著作，回傳段落＋章節脈絡 | 完整問答後端：grounded 對話、對話串、串流、引用 |
| **端點 Endpoint** | `https://ddc.changpt.org` (`/sse`, `/mcp`) | `https://app.changpt.org/api` |
| **協定 Protocol** | MCP `2024-11-05` | REST + SSE，另含 OpenAI 相容介面 |
| **認證 Auth** | 個別發放的 API Key（Bearer） | Logto OAuth 2.0（client-credentials，M2M） |
| **文件 Docs** | [DDC Partner Access](/docs/partner-access) | [Partner API Guide](/docs/partner_api) · [API Reference](/docs/api_reference) |

### DDC MCP — 檢索《法鼓全集》

以 Model Context Protocol 對外提供聖嚴法師《法鼓全集》（110 冊）的語意檢索。從 Claude
Desktop / Claude Code、任何 MCP 相容客戶端，或直接以 HTTP 呼叫。核心工具 `retrieve` 一次
回傳最相關段落與其**章節脈絡（grounding context）**及引用資訊。

→ 開始使用：[DDC Partner Access Guide](/docs/partner-access)　·　線上試用：[API 測試台](/docs/playground)

### Partner API — 建構你的應用

`app.changpt.org` 背後的完整問答後端：建立對話串、串流回應（SSE）、取得可程式化的引用
（citations），或直接以 **OpenAI 相容**端點接上既有的 OpenAI SDK 程式碼。

→ 逐步上手：[Partner API Guide](/docs/partner_api) ｜ 端點細節：[API Reference](/docs/api_reference)

## 取得存取權 Getting access

兩條路徑的憑證都由我們個別發放：DDC MCP 的 API Key，或 Partner API 的 Logto M2M
`CLIENT_ID` / `CLIENT_SECRET`。請聯絡你的對接窗口說明用途與預估用量，我們會為你開通。

Credentials for both paths are issued individually — an API key for DDC MCP, or a Logto
M2M `CLIENT_ID` / `CLIENT_SECRET` for the Partner API. Contact your onboarding contact
with your use case and expected load to get set up.
