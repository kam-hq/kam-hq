<div align="center">

# Kushal A M

**Systems Architect · Full-Stack Engineer · Applied AI & Distributed Ledger Systems**  
*B.Tech Computer Science & Engineering (Blockchain) · Presidency University, Bangalore (2022–2026)*

[![LinkedIn](https://img.shields.io/badge/LinkedIn-ku5hal-0a1220?style=flat-square&logo=linkedin&logoColor=8fa8d4&labelColor=060b14)](https://linkedin.com/in/ku5hal)
[![Email](https://img.shields.io/badge/Email-indexkam%40gmail.com-0a1220?style=flat-square&logo=gmail&logoColor=ffb347&labelColor=060b14)](mailto:indexkam@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-kam--hq-0a1220?style=flat-square&logo=github&logoColor=eef4ff&labelColor=060b14)](https://github.com/kam-hq)

<br/>

<a href="https://github.com/kam-hq/kam-hq">
  <img src="https://raw.githubusercontent.com/kam-hq/kam-hq/game-state/unlit-world.svg" width="100%" alt="Unlit Night — Live ASCII ARPG rendered in animated SVG" />
</a>

<br/>

<sub><b>Play directly from this README.</b> Each button opens a pre-filled issue that moves the wanderer, casts spells, and re-renders the world automatically via GitHub Actions on an isolated <code>game-state</code> branch.</sub>

<br/><br/>

[![North](https://img.shields.io/badge/↑_North-122038?style=for-the-badge&logoColor=eef4ff)](https://github.com/kam-hq/kam-hq/issues/new?title=unlit%3Amove%3Anorth&body=Just+click+%22Submit+new+issue%22+to+move+North+in+Unlit+Night.)
[![South](https://img.shields.io/badge/↓_South-122038?style=for-the-badge&logoColor=eef4ff)](https://github.com/kam-hq/kam-hq/issues/new?title=unlit%3Amove%3Asouth&body=Just+click+%22Submit+new+issue%22+to+move+South+in+Unlit+Night.)
[![West](https://img.shields.io/badge/←_West-122038?style=for-the-badge&logoColor=eef4ff)](https://github.com/kam-hq/kam-hq/issues/new?title=unlit%3Amove%3Awest&body=Just+click+%22Submit+new+issue%22+to+move+West+in+Unlit+Night.)
[![East](https://img.shields.io/badge/→_East-122038?style=for-the-badge&logoColor=eef4ff)](https://github.com/kam-hq/kam-hq/issues/new?title=unlit%3Amove%3Aeast&body=Just+click+%22Submit+new+issue%22+to+move+East+in+Unlit+Night.)
[![Strike](https://img.shields.io/badge/⚔_Strike-5c1d2a?style=for-the-badge&logoColor=ff5c6c)](https://github.com/kam-hq/kam-hq/issues/new?title=unlit%3Aaction%3Astrike&body=Just+click+%22Submit+new+issue%22+to+Strike+the+nearest+enemy.)
[![Ember](https://img.shields.io/badge/✦_Ember-6b3410?style=for-the-badge&logoColor=ffb347)](https://github.com/kam-hq/kam-hq/issues/new?title=unlit%3Aaction%3Aember&body=Just+click+%22Submit+new+issue%22+to+cast+Ember+for+15+MP.)
[![Rest](https://img.shields.io/badge/⛨_Rest-15382e?style=for-the-badge&logoColor=4fd18b)](https://github.com/kam-hq/kam-hq/issues/new?title=unlit%3Aaction%3Arest&body=Just+click+%22Submit+new+issue%22+to+Rest+and+restore+HP%2FMP.)
[![New Run](https://img.shields.io/badge/↺_New_Run-1f2736?style=for-the-badge&logoColor=cdd9f0)](https://github.com/kam-hq/kam-hq/issues/new?title=unlit%3Areset&body=Just+click+%22Submit+new+issue%22+to+start+a+fresh+Unlit+Night+run.)

</div>

<details>
<summary><b>How Unlit Night works (world lore, controls & engine internals)</b></summary>

<br/>

Inspired by *Ansenjeo*'s nocturnal ASCII ARPG aesthetic, **Unlit Night** runs inside this repo with zero external servers:
- **Procedural ASCII lighting shader** ([`game/render.js`](game/render.js)): renders sky stars, moon halo, mountain ridge, biome silhouettes, rippling moonlit water reflection, wind-swept grass, and live actors with radial campfire/lantern falloff in pure animated SVG + SMIL + CSS (zero JavaScript).
- **Turn-based world engine** ([`game/engine.js`](game/engine.js)): a persistent `9 × 5` sector world with combat, crits, leveling, torch decay, AoE fire spells (`Ember`), and 5 hidden relics linked to my repositories.
- **Zero heatmap pollution** ([`.github/workflows/unlit-game.yml`](.github/workflows/unlit-game.yml)): every player move commits exclusively to the isolated `game-state` branch, leaving the `main` branch and contribution graph completely clean.

| Relic | Coordinates | Linked System | Lore |
| :--- | :---: | :--- | :--- |
| **Glass Oracle** | `[2, 3]` | [`smart-mirror`](https://github.com/kam-hq/smart-mirror) | Silent mirror reading wind & sky |
| **Vial of Provenance** | `[3, 2]` | [`pharma-chain`](https://github.com/kam-hq/pharma-chain) | Fourfold custody on immutable stone |
| **Vision Totem** | `[1, 0]` | [`pashu-parichay`](https://github.com/kam-hq/pashu-parichay) | 90.9% mAP50 sight across 73 forms |
| **Cipher Seal** | `[5, 1]` | [`upi-fraud-detection`](https://github.com/kam-hq/upi-fraud-detection) | Sub-50ms ward anchored in SHA-256 |
| **Ballot Runestone** | `[7, 0]` | [`chain-vote`](https://github.com/kam-hq/chain-vote) | One-soul one-mark consensus seal |

**Minimap legend:** `@` Wanderer · `F` Ember Camp · `◆` Relic · `!` Enemy · `^` Pines · `~` Deep Water (impassable)

</details>

<br/>

> *"We’re making the world a better place through technology, one algorithm at a time, disrupting everything that came before us."*  
> *— Veni. Vidi. Vici.*

---

## Flagship Systems

<table>
<tr>
<td width="50%" valign="top">

### [PashuParichay](https://github.com/kam-hq/pashu-parichay)
*Hybrid edge + cloud livestock breed recognition*

- **90.9% mAP50 / 91.9% precision** across **73 indigenous cattle & buffalo breeds**.
- Offline edge inference via **TensorFlow.js** paired with **YOLOv8** segmentation and **Gemini 1.5 Flash** multimodal reasoning.
- FastAPI backend with live WebRTC camera inference, auto-capture, and geolocation-based vet discovery.

`Python` `FastAPI` `YOLOv8` `PyTorch` `TensorFlow.js` `React` `TypeScript` `Gemini API`

</td>
<td width="50%" valign="top">

### [AI UPI Fraud Detection](https://github.com/kam-hq/upi-fraud-detection)
*Real-time ML risk engine anchored to Ethereum*

- **Sub-50ms LightGBM** classifier evaluating **15+ behavioral & velocity features**.
- Explainable AI with **TreeSHAP** per-feature risk attribution charts and live WebSocket alerts to a React console.
- Cryptographic SHA-256 trust digests anchored on-chain (**zero PII stored on Ethereum**), monitored via Prometheus & Grafana.

`Python` `FastAPI` `LightGBM` `SHAP` `Solidity` `Ethereum` `React` `Docker` `PostgreSQL`

</td>
</tr>
<tr>
<td width="50%" valign="top">

### [PharmaChain](https://github.com/kam-hq/pharma-chain)
*Decentralized pharmaceutical supply chain provenance*

- 4-tier custody state machine: **Manufacturer → Distributor → Pharmacy → Patient**.
- Role-based EVM smart contracts with MetaMask authentication and tamper-resistant **IPFS** compliance manifests.

`Solidity` `Ethereum` `React` `TypeScript` `Vite` `IPFS` `ethers.js` `Hardhat`

</td>
<td width="50%" valign="top">

### [ChainVote](https://github.com/kam-hq/chain-vote)
*Trustless EVM polling & governance protocol*

- Audited `VotingContract.sol` guaranteeing one-wallet-one-vote integrity with double-vote prevention.
- Real-time Recharts distribution visuals and instant receipt verification on testnet.

`Solidity` `Ethereum` `TypeScript` `React` `Tailwind CSS` `Hardhat` `ethers.js`

</td>
</tr>
<tr>
<td colspan="2" valign="top">

### [Smart Mirror](https://github.com/kam-hq/smart-mirror)
*Asynchronous Python ambient display for embedded SBCs* — Multi-threaded telemetry polling OpenWeatherMap, RSS news feeds, and connectivity status on a lightweight Tkinter interface built for Raspberry Pi. &nbsp; `Python` `Tkinter` `OpenWeather API` `feedparser` `Embedded IoT`

</td>
</tr>
</table>

---

## Architecture Pattern

```mermaid
flowchart LR
  subgraph INGRESS ["Ingress"]
    I1["Edge Camera / IoT"]
    I2["Transaction / Web3 Events"]
  end
  subgraph ML ["Intelligence"]
    M1["YOLOv8 + TF.js<br/>(90.9% mAP50)"]
    M2["LightGBM + SHAP<br/>(&lt;50ms SLA)"]
  end
  subgraph CHAIN ["Provenance"]
    C1["SHA-256 Digest<br/>(Zero PII)"]
    C2["Solidity EVM<br/>+ IPFS Manifests"]
  end
  subgraph OPS ["Presentation & Ops"]
    O1["React / WebSocket<br/>Consoles"]
    O2["Prometheus<br/>& Grafana"]
  end
  I1 --> M1 --> C1
  I2 --> M2 --> C1
  C1 --> C2 --> O1
  M1 & M2 --> O2
```

---

## Stack

| Layer | Core Tooling |
| :--- | :--- |
| **Consensus & Web3** | `Solidity` `Ethereum` `Hardhat` `ethers.js` `IPFS` `MetaMask` `Smart Contract Auditing` |
| **Applied AI & Vision** | `PyTorch` `Ultralytics YOLOv8` `LightGBM` `SHAP` `TensorFlow.js` `Gemini 1.5 Flash` `scikit-learn` |
| **Backends & APIs** | `FastAPI` `Python` `Java` `Node.js` `Express.js` `WebSockets` `REST APIs` `Microservices` |
| **Frontend** | `TypeScript` `React` `Vite` `Next.js` `Tailwind CSS` `Recharts` `HTML5` `CSS3` |
| **Data & Infra** | `PostgreSQL` `MongoDB` `MySQL` `Docker` `GitHub Actions` `Prometheus` `Grafana` `Linux` |

---

## The 19-Year Contribution Canvas (2008–2026)

| Years | Style | Rendered Motif |
| :--- | :--- | :--- |
| **2008 – 2022** | 7-Row Centered Typography | `WE ARE MAKING THE WORLD A BETTER PLACE THROUGH TECH ONE ALGORITHM AT A TIME` |
| **2023 – 2025** | James231 3D Shaded Relief | `VENI` · `VIDI` · `VICI` |
| **2026** | High-Density Typography | `KUSHAL` + flagship release anchors |

<div align="center">

<sub><b>Open to Software Engineering, Distributed Systems, Applied AI & Web3 roles.</b><br/>
<a href="https://linkedin.com/in/ku5hal">LinkedIn</a> · <a href="mailto:indexkam@gmail.com">Email</a> · <a href="https://github.com/kam-hq">GitHub</a></sub>

</div>
