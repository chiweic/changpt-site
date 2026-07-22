---
title: Engineering Notes — July 2026
slug: engineering-july-2026
sidebar_position: 10
---

# Engineering Notes — July 2026

A summary of what changed in the question-answering agent during July 2026. This is a
public-facing overview; internal infrastructure and configuration detail is omitted.

## From prototype to a served product

The agent runtime was extracted into its own package and is now served as a first-class
graph, configured entirely through environment settings, with request budgets and
end-to-end tracing. In a head-to-head against the existing production assistant (scored by
an independent judge), it reached quality parity while responding roughly twice as fast and
needing one fewer user round-trip.

## A larger, trustworthy source fleet

Answers can now draw on several attributed corpora, organized into trust tiers:

| Tier | Role |
|------|------|
| **Grounds** — 《法鼓全集》, CBETA, 星雲大師著作, 影音 | may **cite** an answer |
| **Guide** | may **route** retrieval, never grounds an answer |
| **Third-party** | labeled as unverified |

The number of query-mode playbooks grew from 7 to 12 (doctrinal Q&A, events, book and
content discovery, deep research, quizzes, practice assignments, crisis handling, and more).
Every grounds source returns a ready-to-use citation, so links are traceable rather than
assembled from memory.

## Faithfulness enforced in code

Behavior that used to rely on prompt instructions is now enforced mechanically:

- **Link integrity** — every link in an answer must correspond to a source actually
  retrieved in that conversation; anything else is stripped, and correct-but-unlinked
  citations are promoted to their real URL.
- **Convergence budgets** — search, turn, and context-volume caps so heavy research
  finishes with a complete answer instead of failing.
- **Crisis safety** — self-harm or domestic-violence signals get a short message of care and
  an official hotline, and stop there.
- **Current-date awareness** — every request knows today's date, for events and
  calendar-sensitive questions.

A practical lesson from the model comparisons: a model's tendency to self-select the right
playbook varies by model, so we treat that as a first-class quality axis rather than
assuming it.

## A real safety net (end-to-end tests)

A three-tier automated suite now guards the product: a promote gate (served-surface and UX
contracts), a nightly run (per-mode behavior, including crisis handling, citations, and the
in-panel reader), and a weekly run (heavier paths and judged quality). Every user-facing fix
this month shipped with a matching test so it cannot silently regress.

## Product improvements that reached users

- A suggestion-tile panel to re-open the starting prompts mid-conversation.
- The logo doubles as the conversation-history toggle, removing a duplicate control.
- An in-panel EPUB reader so cited books can be read without downloading.
- Chapter audiobook playback: a cited chapter that exists as audio starts from that
  chapter's position.
- Answers now follow the language of the question.

## Investigation: complete audio coverage

We are working toward audio for every chapter and e-book — using the existing podcast where
one exists, and generated speech otherwise. The design is offline-first: audio is produced
in batches and stored as files, with no real-time synthesis in the request path.

A model evaluation compared two open, permissively-licensed text-to-speech systems. The
finding: for narrating in a specific voice from archival source audio, zero-shot voice
cloning matched or beat a fine-tuned model. **Decision:** zero-shot cloning is the synthesis
approach; the fine-tuning effort was cancelled. Production rollout remains gated on the
appropriate approvals.

## What's next

- Production audio build for chapters and e-books (pending approvals).
- Continued hardening of the abstention behavior, backed by a more reliable evaluation.
- A global search budget spanning the main agent and its sub-agents.
