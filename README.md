<div align="center">
  <img src="https://i.imgur.com/vHqBHgv.png" alt="Shapeshift Logo" width="120" />
  <h1>Shapeshift: Dynamic Interface Transformation Engine</h1>
  <p><strong>Transform any website interface in real-time with an intelligent DOM scanner and centralized dashboard.</strong></p>
</div>

<hr />

## 📖 Table of Contents
- [Introduction](#-introduction)
- [System Architecture](#-system-architecture)
- [Key Features](#-key-features)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
  - [1. Repository Setup](#1-repository-setup)
  - [2. Environment Variables](#2-environment-variables)
  - [3. Database Initialization](#3-database-initialization)
  - [4. Extension Compilation](#4-extension-compilation)
  - [5. Loading the Chrome Extension](#5-loading-the-chrome-extension)
- [Usage Guide](#-usage-guide)
  - [Connecting the Extension](#connecting-the-extension)
  - [Initiating a DOM Scan](#initiating-a-dom-scan)
  - [Configuring Transformations](#configuring-transformations)
- [Database Schema](#-database-schema)
- [Technical Stack](#-technical-stack)
- [Troubleshooting](#-troubleshooting)

<hr />

## 🚀 Introduction

**Shapeshift** is a powerful platform that bridges the gap between a centralized control dashboard and a local browser extension. It allows you to dynamically override, restyle, or hide specific UI components on any third-party website, in real-time, without modifying their actual source code.

By deploying the **Shapeshift Chrome Extension** and connecting it securely to your **Shapeshift Command Center** (the Next.js dashboard), you establish a persistent, synchronized configuration pipeline. Whenever you navigate to a target website, Shapeshift intercepts the DOM and injects your pre-configured CSS rules, creating a truly tailored internet experience.

## 🏗 System Architecture

The project is structured as a robust **Turborepo** monorepo, divided into three core packages:

1. **`apps/web` (Command Center)**
   A Next.js 14 App Router application serving as the brains of the operation. It houses the user authentication (Clerk), the SQLite database (Prisma), the configuration wizards, and the real-time Server-Sent Events (SSE) telemetry APIs.

2. **`apps/extension` (Transformation Engine)**
   A Manifest V3 Chrome Extension built with Vite and React. It acts as the "hands" of the operation. It communicates securely with the `web` application via an API proxy background worker, caches transformation rules, and executes an interactive DOM scanner on target websites.

3. **`packages/shared-types` (Type Definitions)**
   A centralized TypeScript package ensuring end-to-end type safety between the Chrome Extension and the Next.js API boundaries.

## ✨ Key Features

- **Three-Tab DOM Scanning Choreography**: Start a scan from the dashboard, which seamlessly commands the extension to inject an interactive, bounding-box highlighting scanner onto the target website.
- **Real-Time Configuration Sync**: Any changes made in the dashboard are synchronized to the extension’s local storage cache via bearer-token authenticated API routes.
- **Granular Transformation Rules**: Hide elements, restyle standard CSS properties, or inject fully custom CSS blocks.
- **Analytics & Telemetry**: Monitor cache hit rates, node latency, and view a continuous stream of system events right from your dashboard.
- **Secure Architecture**: The extension requires a unique hex-encoded Connection Token (generated securely via SHA-256) to ensure no unauthorized dashboard can hijack your browser's DOM.

<hr />

## 📦 Prerequisites

Before installing Shapeshift, ensure your development environment meets the following requirements:
- **Node.js** (v18.0.0 or higher)
- **pnpm** (v8 or higher recommended)
- **Google Chrome** (or any Chromium-based browser that supports Manifest V3)

## 🛠 Installation & Setup

### 1. Repository Setup

Clone the repository and install all dependencies across the monorepo workspaces using `pnpm`:

```bash
git clone https://github.com/QuantumGlitch404/Shape-Shift.git
cd Shape-Shift
pnpm install
```

### 2. Environment Variables

Navigate to the `apps/web` directory and create a `.env.local` file. You must provide your **Clerk Authentication** keys for the dashboard to function.

```env
# apps/web/.env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Database configuration (Local SQLite)
DATABASE_URL="file:./dev.db"
```

### 3. Database Initialization

Shapeshift uses Prisma as an ORM with a local SQLite database for rapid development. Navigate to the web app and push the schema:

```bash
cd apps/web
npx prisma db push
```

### 4. Extension Compilation

The Chrome Extension must be built into standard vanilla JavaScript bundles before the browser can load it.

```bash
# From the root directory:
pnpm run build --filter extension
```
This command compiles the Vite project into a `dist/` directory located inside `apps/extension`.

### 5. Loading the Chrome Extension

1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Toggle **Developer mode** in the top right corner.
3. Click **Load unpacked** in the top left menu.
4. Select the `apps/extension/dist` folder on your local machine.
5. The **Shapeshift Control Center** extension should now appear in your toolbar!

*(Note: Every time you run the command in Step 4, you must click the "Reload" icon on the extension in this menu to apply changes).*

<hr />

## 🎮 Usage Guide

### Connecting the Extension

1. Start your local development server from the root directory:
   ```bash
   pnpm run dev
   ```
2. Navigate to `http://localhost:3000` and log in via Clerk.
3. Go to **Settings** in the dashboard to generate or copy your active **Connection Token (Hex)**.
4. Click the Shapeshift extension icon in your Chrome toolbar to open the popup.
5. Paste your Connection Token into the input field and click **Establish Secure Handshake**. The extension is now linked to your database session.

### Initiating a DOM Scan

1. In the Dashboard, click **Start New Scan**.
2. Enter a target URL (e.g., `https://news.ycombinator.com`) and your Chrome Extension ID (found in `chrome://extensions/`).
3. Click **Engage Scan Sequence**.
4. The extension will automatically open the target URL in a new tab. Navigate to this tab.
5. You will see green bounding boxes highlighting DOM elements as you hover. Click elements to select them. Selected elements will appear in a tray at the bottom of the screen.
6. Click **Confirm Selection** in the tray. The extension will automatically redirect your original dashboard tab to the configuration wizard.

### Configuring Transformations

1. On the Configuration screen, you will see a list of the components you just scanned.
2. For each component, select an operation:
   - **Hide Component**: Completely removes the element from the flow.
   - **Restyle**: Apply modern Tailwind-esque styling directly via a GUI.
   - **Custom CSS**: Inject advanced selectors or CSS grid properties.
3. Save the transformation. The rule is immediately synced to the extension's local cache. 
4. Navigate to the target website, and watch your new UI overrides apply in under 0.4ms!

<hr />

## 🗄 Database Schema

The SQLite database powers the state synchronization between the web and the extension:

- **`Token`**: Maps secure hex-hashes to User IDs for API authentication.
- **`Scan`**: Ephemeral sessions tracking active DOM scans. Contains `scanId`, `targetUrl`, and JSON-stringified scanned component geometry.
- **`Transformation`**: Represents a global overriding configuration for a specific `domain`.
- **`Rule`**: Children of `Transformations`. Stores specific CSS selectors, component types, and the `appliedOp` JSON configuration (e.g., hiding or restyling).

## 🧩 Technical Stack

- **Framework**: Next.js 14 (App Router)
- **Monorepo**: Turborepo
- **Authentication**: Clerk (Web) + Custom SHA-256 Bearer Tokens (Extension)
- **Database**: SQLite + Prisma ORM
- **Styling**: Tailwind CSS
- **Extension Bundler**: Vite + React
- **Extension API**: Manifest V3 (Service Workers, Content Scripts, Storage API)

## ⚠️ Troubleshooting

**1. The extension fails to connect / Server throws `HTTP 404` or `HTTP 500`.**
- Ensure your Next.js application is running on `http://localhost:3000`. If port 3000 is occupied and Next.js starts on `3001`, the extension's hardcoded security permissions (`externally_connectable` in `manifest.json`) may block handshakes.
- If you made changes to the database schema, ensure you run `npx prisma db push` and restart the Next.js server.

**2. The target website doesn't show the green scanner boxes.**
- Ensure you have clicked the extension icon at least once and completed the Handshake connection process.
- Ensure the extension has permission to run on all sites (`<all_urls>`).
- Some sites with extremely strict Content Security Policies (CSPs) may block injected inline styles.

**3. Next.js Dev Server shows a blank un-styled page.**
- If you accidentally ran `pnpm run build` while `pnpm run dev` was active, the `.next` development cache was destroyed. Stop the terminal process (`Ctrl + C`) and restart `pnpm run dev`.
