# NETPULSE · WiFi Intelligence Monitor

A real-time, browser-based WiFi dashboard with a cinematic dark UI. No install, no dependencies — just open `index.html`.

---

## Getting Started

Download and unzip the package, then open `index.html` in any modern browser. That's it.

```
wifiscanner/
├── index.html   ← open this
├── style.css
└── app.js
```

The dashboard auto-refreshes every 3 seconds. Hit **Scan** in the top-right to force an immediate refresh.

---

## What It Shows

**Hero row (top)**

- **Signal** — dBm value with a live rotating radar sweep. Sweep glow intensity scales with signal strength. Blips echo and fade as the arm passes.
- **Download** — current speed in Mbps with a semicircular arc gauge, sparkline history, and peak/avg readouts.
- **Upload** — same as download, in cyan.
- **Latency** — current ping in ms, jitter, per-host breakdown (Gateway / DNS / CDN / Google), and a mini sparkline.

**Main grid**

| Panel | Contents |
|---|---|
| Network Identity | SSID, BSSID, protocol, band, channel, link speed, MTU |
| Addressing | IP, subnet mask, gateway, DNS servers (primary + secondary), IPv6 |
| Security | Encryption type, auth method, firewall status, VPN detection + security verdict badge |
| Throughput History | 50-sample dual-line chart (DL + UL overlaid) |
| Channel Map 2.4 GHz | All 13 channels, your channel highlighted, neighbours shown |
| Channel Map 5 GHz | Common 5 GHz channels with your channel highlighted |
| DNS & Packets | DNS response time, RX packets, TX packets, packet loss |
| Session | Uptime clock, connected-since time, 48-segment uptime bar, session download/upload totals |
| Event Stream | Rolling log of network events (DHCP, beacons, ARP, DNS queries, etc.) |

---

## Files

`index.html` — structure and layout only. No inline styles or scripts.

`style.css` — all visual design: colour tokens, typography, card layouts, radar, arc gauges, channel bars, responsive breakpoints.

`app.js` — all logic: ambient particle canvas, radar animation loop, arc gauge drawing, chart rendering, data simulation, countdown ring, DOM updates.

---

## How the Data Works

The browser doesn't expose raw WiFi hardware metrics (signal strength, packet counters, channel info), so NETPULSE simulates realistic values using a persistent "router" config generated on first load and a slowly drifting baseline for speed/latency/signal. Values behave like a real connection — gradual fluctuations, occasional spikes, session data accumulation — but are not read from your actual adapter.

For true hardware-level stats you'd need a native app using platform APIs (`netsh wlan` on Windows, `airport` on macOS, `iwconfig` on Linux).

---

## Customisation

**Refresh interval** — change `countdownMax` near the top of `app.js` (default `3`, in seconds).

**Simulated baseline speeds** — adjust `baseDL` and `baseUL` in the `ROUTER` block in `app.js` to simulate slower or faster connections.

**Accent colour** — swap `--indigo: #6366f1` in `:root` inside `style.css` to any hex value. The radar glow, arc gauges, and chart lines all pull from this token.

**Max chart history** — `MAX_HIST` in `app.js` (default `50` samples).

---

## Browser Support

Works in any Chromium-based browser, Firefox, or Safari with no extensions needed. Requires JavaScript enabled.

---

## Notes

- All data is estimated / simulated. No network requests are made.
- No frameworks, no build step, no node_modules.
- Fonts load from Google Fonts (Space Grotesk + JetBrains Mono). Offline use will fall back to system fonts.
