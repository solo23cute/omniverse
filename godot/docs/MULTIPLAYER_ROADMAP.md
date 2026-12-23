# Armyverse multiplayer foundation

## Direction

Multiplayer is now an active development track for **Armyverse: San Aurelio**. The intended experience is a shared San Aurelio session where players can explore, meet, race, take on co-op missions, compete in team challenges, and eventually use supported properties and businesses together.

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
8. Treat public matchmaking, dedicated servers, voice, cross-play and persistent shared-world hosting as later decisions. The first online tests should be invite-only and small.

## Delivery milestones

### M1 — Connection and session lifecycle
- Godot ENet host/join/leave transport wrapper.
- Connection state and player/session signals.
- Configurable address, port and small player cap.
- Offline mode remains the default and continues to work without a server.
- Automated startup/import checks and a documented two-instance manual test.

### M2 — Replicated player slice
- Spawn one network avatar per connected peer.
- Local-only camera and input authority.
- Interpolated remote movement and clean despawn on disconnect.
- Host/join UI and visible connection/player status.
- Test two clients on one LAN before internet play.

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

### M6 — Internet service and release hardening
- Choose dedicated hosting or relay/NAT traversal based on cost and scale.
- Authentication, moderation, privacy, abuse reporting, telemetry opt-in, server monitoring, load tests and recovery plans.
- Android network testing across Wi-Fi/mobile networks and poor connectivity.

## Current implementation boundary

The first code slice adds a reusable ENet session transport manager. It provides host/join/leave lifecycle and connection signals. It does **not** yet replicate player avatars, sync missions/vehicles, provide matchmaking, or host a public online service. Those are explicit next milestones and must be implemented and tested before advertising them as available.
