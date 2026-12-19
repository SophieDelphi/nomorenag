# ADR-0002: Messaging channels behind a ChannelAdapter

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Agreed tasks are mirrored to a chat both people already use, and check-ins arrive there. Users should eventually pick their channel (Telegram, WhatsApp, Discord, Signal, …). v1 supports one.

Constraints found while researching:

- **WhatsApp Cloud API:** groups must be created by the business and joined via invite link; messages can't be edited or deleted; billing is per message; business verification is required.
- **Telegram Bot API:** free; a bot can be added to an existing group; inline keyboard callback buttons support approve/reply without typing.
- **Signal:** no official bot API.

## Decision

- Define a `ChannelAdapter` interface. Rough shape: `send(target, message) → externalId`, `parseInbound(webhook) → InboundEvent`, plus capability flags (`canEdit`, `supportsButtons`, `supportsGroups`).
- First adapter: **Telegram**. Expo push is a separate notifier for in-app events.
- **Postgres is the record.** Chat messages are a mirror. Corrections are posted as new messages, never as edits.
- Inbound messages (button presses, replies) become domain commands, which go through the same validation as API calls.

## Consequences

- Adding WhatsApp or Discord later means one new adapter and no domain changes.
- Each user needs to link their chat identity (Telegram `/start` deep link with a one-time token).

## Alternatives considered

- **WhatsApp first:** blocked on verification and cost; revisit after dogfooding.
- **Push only:** loses the shared-record feeling of a common chat.
