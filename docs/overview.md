---
id: overview
title: 夥伴總覽 Partner Overview
slug: overview
sidebar_position: -2
---

# 夥伴總覽 Partner Overview

ChanGPT 以現代 AI 技術（Agentic RAG、可溯源引用）推進**宗教科技（Religious-tech）**，
並透過 **Model Context Protocol (MCP)** 對夥伴開放各佛學典藏的語意檢索。

ChanGPT advances **Religious-tech** and opens its Buddhist corpora to partners over the
**Model Context Protocol (MCP)** — connect from Claude or any MCP-compatible client, or
call directly over HTTP.

## 存取模型 Access model

所有 MCP 服務共用同一套存取方式：

| | |
|---|---|
| **協定 Protocol** | MCP `2024-11-05` |
| **傳輸 Transports** | `GET/POST /sse`（SSE）· `POST /mcp`（streamable-HTTP） |
| **認證 Auth** | `Authorization: Bearer <YOUR_API_KEY>`（或 `X-API-Key`） |
| **回傳 Returns** | grounded 段落 — 原文片段＋章節脈絡（context）＋引用（citation / source_url） |

金鑰**逐一發放**，並依服務個別授權。請向對接窗口說明用途與所需典藏。

## MCP 服務 Servers

| 服務 Service | 典藏 Corpus | 文件 Docs | 端點 Endpoint |
|---|---|---|---|
| **DDC** ⭐ | 《法鼓全集》＋ wisbook（聖嚴法師） | [DDC Guide](/docs/partner-access) | `https://ddc.changpt.org` ✅ 已上線 |
| **CBETA** | 印順・太虛・演培・呂澂（CBETA 大藏經） | [CBETA Guide](/docs/cbeta-access) | 開通時提供 |
| **星雲大師** | 佛教叢書 | [星雲 Guide](/docs/hsingyun-access) | 開通時提供 |
| **七葉佛教書舍** | 社群佛典（約 84 家） | — | 開通時提供 |
| **法鼓 DDM** | 法鼓新聞・雜誌・學佛 Q&A・心靈小品・有聲書 | — | 開通時提供 |
| **YouTube 開示** | 法鼓山影音轉錄 | — | 開通時提供 |

**DDC** 已上線並有完整文件；CBETA 與星雲大師採相同存取模型（文件如上），端點與金鑰於開通時
提供；其餘服務持續擴充。

## 開始使用 Get started

以 **DDC** 為範例，最快的上手方式：

- 📖 [DDC Partner Access Guide](/docs/partner-access) — 端點、連線、工具（`retrieve` 等）。
- 🧪 [API 測試台 Playground](/docs/playground) — 在瀏覽器貼上金鑰直接試 `retrieve`。

## 取得存取權 Getting access

聯絡你的對接窗口，說明用途、預估用量與需要的典藏，我們會為你發放對應服務的 API Key
與端點。

Contact your onboarding contact with your use case, expected load, and which corpora you
need; we'll issue the API key(s) and endpoint(s) for those services.
