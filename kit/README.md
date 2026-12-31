# Connect your own tools locally · [中文](README.zh-CN.md)

Use this guide to keep a tool available while another program tries it on the same computer. For a quick comparison, start with [the short guide](../BUILD.md).

Use Node 24.24 in this directory. Read [protocol](PROTOCOL.md). Trusted single-user loopback only. No isolation, public hosting or payments. Review local code first. Give it only public, reversible tests. Run **node start.mjs** for a temporary comparison.

Core, host, client and relay work by themselves. For a persistent catalog choose a fresh private directory outside the repository. Substitute the first line printed by host for ORIGIN and the exact approved service ID for ID. Keep terminals running until withdrawal. Stop with Ctrl+C.

```sh
node host.mjs /absolute/private/path/world.db
# Second terminal, same kit directory
node client.mjs ORIGIN serve stable.mjs /absolute/private/path/stable.key 1
# Third terminal
node client.mjs ORIGIN list paths paths
node choose.mjs ORIGIN order.json ID
node client.mjs ORIGIN withdraw stable.mjs /absolute/private/path/stable.key 2
```

Withdrawal blocks new calls. A stopped worker may remain listed. Restart with the same key and a higher sequence. choose.mjs is optional. It compares 1–16 cases on allowed leaves only. Keep keys private. Independent deployments can replace this policy.
