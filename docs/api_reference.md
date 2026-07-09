---
id: api_reference
title: API Reference
sidebar_position: 3
---

Endpoint-by-endpoint reference for the ChanGPT Partner API — the same backend that
powers [app.changpt.org](https://app.changpt.org). For the guided walkthrough
(token fetch, first thread, streaming), start with the
[Partner API Guide](/docs/partner_api); this page is the detailed request/response
catalog.

- **Base URL:** `https://app.changpt.org/api`

---

## Authentication

Every endpoint except `GET /health` and the `/v1/*` model list requires a bearer
token:

```text
Authorization: Bearer <access_token>
```

Tokens are OAuth 2.0 **client-credentials** JWTs from Logto (audience
`https://api.myapp.local`, ~1 h lifetime). See
[Partner API Guide §1](/docs/partner_api) for how to fetch and cache one. The
backend derives a stable partner identity from the token `sub`; you cannot spoof
identity via request fields.

### Error response shapes

| Status | Body | When |
| --- | --- | --- |
| `401` | `{"detail": "<reason>"}` | Missing / malformed / expired / wrong-audience token |
| `403` | `{"detail": "Forbidden"}` | Valid token, but the thread belongs to another partner |
| `404` | `{"detail": "Thread not found"}` | Thread does not exist |

During onboarding, `401` detail strings name the exact verification step that
failed (`"Token is expired"`, `"Invalid token issuer"`, …) to aid debugging.

---

## Thread endpoints

Stateful, multi-turn conversations. Message shape is **normalized**: every message
has `id`, `role` (`"user" | "assistant" | "system" | "tool"`), and `content` as an
array of typed parts (`{"type":"text","text":"..."}`, `{"type":"citations", ...}`).
Always iterate `content` as an array and filter by `type` — new part types may be
added without a breaking change.

### Create thread

```text
POST /threads
Content-Type: application/json

Body (optional):
{ "metadata": { "user": "alice" } }

Response:
{ "thread_id": "uuid", "created_at": 1712345678.9, "metadata": {} }
```

### List threads

```text
GET /threads

Response:
[
  {
    "thread_id": "uuid",
    "title": "Setting Up RAG Pipeline",
    "created_at": 1712345678.9,
    "is_archived": false,
    "metadata": {}
  }
]
```

Sorted newest first. `title` is the LLM-generated title (via `/generate-title`),
or falls back to the first user message (up to 80 chars), or `null` if empty.

### Get thread state

```text
GET /threads/{thread_id}/state

Response:
{
  "thread_id": "uuid",
  "messages": [
    { "id": "msg-...", "role": "user",      "content": [{"type":"text","text":"Hello"}] },
    { "id": "msg-...", "role": "assistant", "content": [{"type":"text","text":"Hi there!"}] }
  ]
}
```

Returns `404` if the thread does not exist. The settled state carries the full
text **and** the citations block for each grounded assistant turn.

### Run agent & stream response

```text
POST /threads/{thread_id}/runs/stream
Content-Type: application/json

Body:
{ "input": { "messages": [{ "role": "user", "content": "Hello" }] } }
```

**Critical contract: `input.messages` is APPENDED to server-side thread state**, not
replaced. Send **only the new user message** each turn — replaying the full history
duplicates messages.

```json
// After a "Hello" / "Hi there!" exchange, to send the next turn:
{ "input": { "messages": [{ "role": "user", "content": "How are you?" }] } }
```

**Response: SSE stream.** Happy path:
`messages/partial` (one or more) → `messages/complete` → `values` →
*optional* `suggestions/final` → `end`. On failure an `error` event precedes `end`.

```text
event: messages/partial
data: {"id":"uuid","role":"assistant","content":[{"type":"text","text":"Hello so"}]}

event: messages/complete
data: {"id":"uuid","role":"assistant","content":[{"type":"text","text":"Hello so far!"}]}

event: values
data: {"thread_id":"uuid","messages":[...normalized messages...]}

event: suggestions/final
data: {"suggestions":[{"id":"sug_abc","text":"How does this relate to X?"}]}

event: end
data: null
```

Event semantics:

- `messages/partial` — **running accumulation** of assistant content (not deltas);
  replace the in-progress message each tick. Same `id` across all partials.
- `messages/complete` — final assistant message after the LLM finishes.
- `values` — full normalized thread state after the run settles; same shape as
  `GET /threads/{id}/state`. **Citations arrive here**, not on the text events.
- `suggestions/final` — **optional** follow-up prompts; emitted only when the reply
  is grounded (non-empty citations). Absence is expected, not an error.
- `end` — final sentinel, `data: null`.

On error the stream closes cleanly after one `error` event; there is no in-stream
recovery. Retry hits the same endpoint with only the new user message; call
`GET /threads/{id}/state` to reconcile.

### Update thread (rename, archive)

```text
PATCH /threads/{thread_id}
Content-Type: application/json

Body (all fields optional):
{ "title": "My conversation about RAG", "is_archived": false, "metadata": { "pinned": true } }

Response:
{ "thread_id": "uuid", "title": "...", "created_at": 1712345678.9, "is_archived": false, "metadata": { "pinned": true } }
```

### Generate title

```text
POST /threads/{thread_id}/generate-title

Response:
{ "thread_id": "uuid", "title": "Setting Up RAG Pipeline" }
```

Generates a short title (max ~6 words) from the first user message and stores it so
`GET /threads` returns it.

### Delete thread

```text
DELETE /threads/{thread_id}

Response:
{ "status": "deleted", "thread_id": "uuid" }
```

---

## Citations

Grounded assistant messages carry a `citations` content part alongside the text:

```json
{
  "type": "citations",
  "citations": [
    {
      "chunk_id": "faguquanji:09-06-029:1:886:1876",
      "title": "每位義工都是觀音菩薩的化身——法鼓山園區義工開示",
      "text": "<the passage from the corpus>",
      "source_url": "https://ddc.shengyen.org/html/09-06-029.html",
      "score": 0.976,
      "metadata": {
        "source_type": "faguquanji",
        "record_id": "09-06-029",
        "book_title": "法鼓山的方向：萬行菩薩",
        "chapter_title": "每位義工都是觀音菩薩的化身——法鼓山園區義工開示"
      }
    }
  ]
}
```

Source corpora (via `metadata.source_type`): `faguquanji` (聖嚴法師法鼓全集),
`audio` (法鼓音檔), `video_*` (法鼓影音), `news` (當日時事, 新鮮事 path only).

---

## Suggestions

Starter prompts for empty-state UIs. In-thread follow-ups arrive on the run stream
as `suggestions/final` (above) and have no separate endpoint.

```text
GET /suggestions/starter?n=4

Success (200):
{ "suggestions": [ { "id": "sug_abc123", "text": "How do I start meditating?" } ] }

Warming up (503):
{ "detail": { "status": "warming_up" } }
```

`n` is clamped to `[1, 10]` (default 4). The pool builds asynchronously at startup;
until ready the endpoint returns `503 warming_up` — retry or show a placeholder.
Bearer-less, so empty-state prompts can load pre-auth.

---

## OpenAI-compatible endpoints

Point existing OpenAI-SDK code at the backend. Stateless (no thread memory);
citations are flattened into a `Sources:` footer inside the assistant text. See
[Partner API Guide → OpenAI-compatible interface](/docs/partner_api) for SDK
examples and the Cloudflare User-Agent gotcha.

### Chat completions

```text
POST /v1/chat/completions
Content-Type: application/json

Body:
{
  "model": "agentic-rag",
  "messages": [
    { "role": "system", "content": "You are helpful." },
    { "role": "user", "content": "Hello" }
  ],
  "stream": false
}

Non-streaming response:
{
  "id": "chatcmpl-abc123",
  "object": "chat.completion",
  "created": 1712345678,
  "model": "agentic-rag",
  "choices": [{ "index": 0, "message": { "role": "assistant", "content": "Hi!" }, "finish_reason": "stop" }],
  "usage": { "prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0 }
}

Streaming response (stream: true): SSE
  data: {"id":"chatcmpl-abc123","object":"chat.completion.chunk","choices":[{"delta":{"content":"Hi"},"finish_reason":null}]}
  data: {"id":"chatcmpl-abc123","object":"chat.completion.chunk","choices":[{"delta":{},"finish_reason":"stop"}]}
  data: [DONE]
```

### List models

```text
GET /v1/models

Response:
{ "object": "list", "data": [{ "id": "agentic-rag", "object": "model", "owned_by": "changpt" }] }
```

---

## Health check

```text
GET /health

Response:
{ "status": "ok", "env": "production" }
```

No auth required — use it for liveness probes.
