---
title: Roadmap — Complete Audio Coverage
slug: roadmap-audio-coverage
sidebar_position: 11
---

# Roadmap — Complete Audio Coverage

**Goal:** every teaching that appears in question-answering — book chapters and e-book
passages alike — can be listened to, not only read. Where a produced podcast exists we use
it; where none exists, we generate narration.

This page is a public-facing summary of the plan; implementation detail lives in the
engineering repository.

## Design principles

- **Offline-first.** Audio is generated in batches and stored as files. There is no
  real-time text-to-speech in the request path, which keeps answers fast and makes the audio
  portable.
- **Keyed and cacheable.** Each clip is tied to a voice identity and its source text, so it
  can be regenerated or migrated without re-deriving anything.
- **Consistent with the reader.** Generated audio uses the same text the reader shows, so
  what you hear matches what you see.

## Voice approach

Two open, permissively-licensed synthesis systems were evaluated for quality and the ability
to reproduce a specific voice. The result of the evaluation:

- **Zero-shot voice cloning** — producing a voice from a single clean reference clip, with no
  training — matched or exceeded a fine-tuned model when the source material is older archival
  audio.
- **Decision:** zero-shot cloning is the synthesis approach. The remaining quality lever is
  the choice of reference clip, not a training run.

## Rollout stages

1. **Neutral / narrator voice** for chapters and e-books without existing audio.
2. **Master's voice**, gated on the appropriate institutional approvals.

Each stage produces standard audio files that plug into the existing reader — the same
playback row already used for podcast chapters — so no new playback machinery is needed.

## Status

Planning and voice evaluation are **complete**:

- The offline-first design is settled — generated audio ships as files that plug into the
  existing reader, so adding it introduces **no new real-time service**.
- The synthesis approach is settled — zero-shot voice cloning, with the reference clip as the
  single quality lever.

Remaining before rollout: the production audio build itself, and — for the Master's voice —
the appropriate institutional approvals. There is no change to current behavior in the
meantime.
