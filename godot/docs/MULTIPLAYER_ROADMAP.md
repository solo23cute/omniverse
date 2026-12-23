# Armyverse multiplayer foundation

## Direction

Multiplayer is local co-op only for **Armyverse: San Aurelio**: one host and one guest on the same device or local network, with a hard maximum of two players total. There is no public matchmaking, internet server browser, relay service or third-player slot. Single-player remains fully playable offline.

This document describes the target and implementation order. It is not a claim that those gameplay features are already live.

## Multiplayer product goals

- **Shared free roam:** join a hosted San Aurelio session and see other connected players in the same world.
- **Parties and profiles:** player identity, display name, party membership, presence and reconnect handling.
- **Co-op missions:** shared objectives, mission state ownership, rewards and clear host migration/disconnect rules.
- **Races and challenges:** synchronized starts, checkpoints, results and anti-cheat validation on the authoritative host/server.
- **Car meets:** synchronized vehicle presence, emotes, cosmetic presentation and optional private meet sessions.
- **Properties and businesses:** ownership and progression stored as server-validated persistent data, not trusted client values.
- **Social and safety:** invite-only/private sessions first, sensible player limits, mute/block/report hooks and no public chat until moderation and abuse controls exist.

## Architecture rules

1. Keep the single-player campaign complete and independently playable. Multiplayer is an additional mode, not a replacement.
2. Use an authoritative host/server for mission outcomes, currency, inventory, property ownership, race results and other valuable state. Clients send requests; they do not award themselves rewards.
3. Keep rendering, input and simulation separate from networking so offline play does not depend on a network connection.
4. Give every networked player a stable session identity and separate local save data from shared world/session state.
5. Replicate only the state needed by other players. Do not continuously send the whole world, inventories or save files.
6. Use reliable messages for important events and appropriate throttled/unreliable updates for frequent movement snapshots.
7. Validate every client request, cap packet sizes and player counts, handle disconnects/timeouts, and never expose server secrets in the client.
8. Treat public matchmaking, dedicated servers, voice, cross-play and persistent shared-world hosting are out of scope. Local sessions are limited to two players total.

## Delivery milestones

### M1 — Connection and session lifecycle
- Godot ENet host/join/leave transport wrapper.
- Connection state and player/session signals.
- Local IPv4 address/port and a fixed two-player total cap (one host + one guest).
- Offline mode remains the default and continues to work without a server.
- Automated startup/import checks and a documented two-instance manual test.

### M2 — Replicated player slice
- Spawn one network avatar per connected peer.
- Local-only camera and input authority.
- Interpolated remote movement and clean despawn on disconnect.
- Host/join UI and visible connection/player status.
- Test exactly two clients on one LAN; additional clients must be refused.

### M3 — Shared world interactions
- Server-validated interaction requests.
- Shared doors/interiors, pickups and activity state.
- Reconnect and late-join snapshots; prevent duplicate rewards.

### M4 — First complete multiplayer activity
- One co-op mission from lobby to completion, with objective sync, failure/disconnect handling and reward validation.
- One race/challenge with authoritative checkpoints and results.

### M5 — Social and progression
- Parties/invites, profiles, car meets and team challenges.
- Shared property/business features only after persistent ownership and economy validation are secure.

### M6 — Local co-op release hardening
- Verify the strict two-player cap and rejection of any additional connection.
- Test private IPv4 LAN and localhost sessions, disconnect/reconnect behavior, and Android Wi-Fi compatibility.
- Keep the mode private to the local network; do not add public matchmaking, internet relays or dedicated servers.

## Current implementation boundary

The ENet transport accepts only localhost/private IPv4 addresses and creates hosts with exactly one remote-client slot: two players total including the host. Internet play and matchmaking are intentionally unsupported. Avatar replication remains in development and must pass a real two-client test before being called ready.
