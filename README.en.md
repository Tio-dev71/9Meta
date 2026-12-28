# 9Meta

[Tiếng Việt](README.md) · **English**

<p align="center">
  <img src="icon.png" width="72" height="72" alt="9Meta" />
</p>

<p align="center">
  <strong>9Meta</strong> lets you manage multiple messaging accounts from one desktop app.
</p>

<p align="center">
  <a href="https://github.com/Tio-dev71/9Meta/releases/latest">Download for Windows or macOS</a> ·
  <a href="https://t.me/tiodev71">Telegram</a> ·
  <a href="https://www.facebook.com/tiodev71/">Facebook</a>
</p>

## Overview

9Meta keeps each account signed in separately so you can switch between conversations without signing out. Group accounts by client, project, or team, then manage contacts, reuse replies, and review Zalo campaigns in the same workspace.

The interface is in Vietnamese. This guide includes the Vietnamese button labels so you can follow along in the app.

### Signing in to Zalo

**You sign in directly on [Zalo Web](https://chat.zalo.me/) inside 9Meta.** Zalo authenticates your account and decides when to request verification again. 9Meta does not operate a separate Zalo login server or bypass Zalo’s authentication checks.

9Meta opens the site in Electron/Chromium. Each profile has its own browser storage, including local cookies that keep the session active. You can switch between signed-in accounts. [MCP](MCP.md) operates independently of sign-in.

9Meta also adds features such as using conversation names to fill in CRM records, blocking read receipts or typing indicators, and running messaging campaigns. See [main.js](main.js) and [preload.js](preload.js) for implementation details.

> **Before signing in** · 9Meta is a third-party app. Successful sign-in does not imply Zalo’s approval. Review sections 4.5 and 4.7 of [Zalo’s terms](https://zalo.me/zalo/dieukhoan/) and each platform’s rules. Accounts may be restricted.
>
> [Terms](TERMS.md) · [Privacy](PRIVACY.md) · [Disclaimer](DISCLAIMER.md) · [Security reports](SECURITY.md) · [MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
>
> **Version note** · This README describes the `main` branch. Release [v1.9.0](https://github.com/Tio-dev71/9Meta/releases/tag/v1.9.0) predates the manual default for new campaigns, the confirmation prompts for Campaign and AI Rewrite, and the **Điều khoản, quyền riêng tư và giấy phép** entry in the system tray menu.

### Credits

The first version of **9Meta**, originally called **Dép Lào**, was built on [Messlỏ for Windows](https://github.com/nct88/MessengerMulti-Windows) by **[Nguyễn Công Trường (nct88)](https://github.com/nct88)**. Both the desktop app and the project website still use portions of Messlỏ’s code. Thank you, Trường, for sharing the source code that gave this project its start.

<p align="center">
  <img src="preview.png" alt="9Meta desktop interface with the account sidebar and messaging workspace" width="100%" />
</p>

## Get started

1. Open the [latest release](https://github.com/Tio-dev71/9Meta/releases/latest). Choose the `.exe` installer for Windows x64 or the Universal `.dmg` or `.zip` for macOS on Intel and Apple Silicon.
2. Open 9Meta. Click **+** in the left sidebar, enter a name, and choose a platform. You can also add an avatar and a proxy.
3. Click **Lưu** (Save) and sign in to the messaging service in the new tab.
4. Click a profile in the sidebar to switch accounts. Open **Bảng công cụ** (Tools) to access workspaces, contacts, campaigns, and AI features.

## Features

### 1. Account profiles

Each profile uses its own Chromium session to keep sign-ins separate. Give each account a name, avatar, platform, and optional proxy. Unread badges appear next to individual profiles.

Right-click a profile to edit it. You can delete a profile as long as at least one other profile remains in the workspace.

### 2. Supported platforms

- Zalo
- Messenger
- Facebook and Facebook Pages
- Telegram
- WhatsApp
- Microsoft Teams
- Gmail

Bulk messaging campaigns are currently available only for **Zalo**.

### 3. Workspaces

Use a separate workspace for each client, project, or team. Each workspace has its own profiles, CRM contacts, quick replies, campaigns, activity records, and AI settings.

To create one, open **Workspace**, enter a name, and click **Tạo mới** (Create). 9Meta switches to the new workspace immediately.

### 4. Dashboard and analytics

Open **Dashboard** for counts of profiles, contacts, campaigns, and quick replies. Review recent activity, download history, and campaign logs. A successful send command does not confirm that a recipient received the message.

### 5. Mini CRM

Contacts belong to individual profiles. Select a profile, open **CRM mini**, and enter the customer's name, phone number, status, tags, and internal notes. Click **Lưu contact** (Save contact).

If a conversation is already open, click **Lấy từ tab hiện tại** (Use current tab) to fill in available details. You can use saved contacts as recipients for Zalo campaigns.

### 6. Zalo campaigns

Choose a sending mode based on how you want to select recipients.

| Mode in the app | What it does |
| --- | --- |
| **Gửi ở Zalo account hiện tại** | Uses the active Zalo profile to find and message selected recipients. |
| **Assist – tự gửi thủ công** | Default for new campaigns. Records the queue and logs. You open each conversation and send the message yourself. |
| **Gửi qua tất cả tài khoản Zalo** | Switches between Zalo profiles in the workspace and sends to the conversation already open in each profile. |

> **Before using all accounts**, check the open conversation in every profile. This mode sends to those conversations without looking up a recipient by name or phone number.

Follow these steps to create a campaign.

1. Select a Zalo profile and open **Campaign**.
2. Enter the campaign name and message. Set the minimum and maximum delay in milliseconds, the recipient limit, and the sending mode.
3. For a single profile, choose recipients from **Danh bạ CRM** (CRM contacts) or **Hội thoại gần đây** (Recent conversations).
4. Click **Tạo campaign Zalo** (Create Zalo campaign). Click **Chọn** (Select) on the campaign you want to run.
5. Review the recipients, then click **Chạy campaign chọn** (Run selected campaign). Use **Pause** or **Stop** as needed.

Confirm the mode and recipients before starting. Name matching may select the wrong person, especially with duplicate names. If the chat name cannot be verified, automatic lookup skips that conversation. Only message people who agreed to receive it and respect [Zalo’s terms](https://zalo.me/zalo/dieukhoan/). Pausing cannot recall a command already sent.

### 7. Quick replies

Open **Tin mẫu** (Quick replies), enter a message, and click **Thêm** (Add). Templates are shared across the workspace.

In a supported chat, type `/` to see suggestions. Type `/1`, `/2`, or `/3` to select a template by its position. Check the conversation before pressing **Enter**, as this can send the message immediately.

### 8. AI Rewrite

Use **AI Rewrite** to shorten a draft, soften its tone, or write a customer support reply.

1. Enter your OpenAI-compatible chat completions endpoint, API key, and model name, such as `gpt-4o-mini`.
2. Paste the draft, choose a rewrite mode, and click **Chạy AI** (Run AI).
3. Review the result, then click **Copy** or **Lưu thành quick reply** (Save as a quick reply).

Verify the destination before approving each request. Use HTTPS or local loopback HTTP. Only **Lưu cấu hình** (Save settings) stores your API key in the unencrypted workspace file. The configured AI provider receives the text you submit. Check that you have permission to share any customer information it contains.

### 9. Read receipts and typing indicators

You can block read receipts and typing indicators separately. Support varies by platform and may change when a messaging service updates its web app.

### 10. Zalo Web prompts

9Meta may automatically grant browser permissions for files, clipboard, camera and microphone on supported sites, including Zalo Web. If Zalo still asks to access your downloads folder, review the request before clicking **Cho phép** (Allow). You can dismiss the Zalo PC download banner if it appears.

### 11. Downloads

Track download progress, open completed files, reveal them in their folders, and remove entries from the download list.

### 12. App lock

Click **Khóa app** (Lock app), press **Ctrl+L** on Windows, or press **Cmd+L** on macOS. The first time you lock the app, 9Meta asks you to create a password. You can also set the app to lock on startup.

### 13. Window controls

Switch between light and dark themes, zoom in or out, reload a tab, enter full screen, or keep the window on top. 9Meta also supports the system tray and update checks.

### 14. MCP and Hermes

9Meta supports both sides of the Model Context Protocol (MCP). You can run them independently or together.

- **Server** lets an AI assistant on the same computer read data you authorize. Choose a profile and grant access to CRM data, campaign reports, or workspace-wide quick replies. The server starts disabled.
- **Host** connects 9Meta to a local or remote MCP server over Streamable HTTP. Review the tool name and JSON arguments before approving a call. AI Rewrite can suggest arguments or summarize results with your permission.
- **Hermes** sends tasks to an optional Hermes Agent running separately on your computer. To let Hermes read 9Meta data, use **Sao chép cho Hermes** (Copy for Hermes) in the Server tab and add the configuration to `~/.hermes/config.yaml`. Keep the copied access token private.

**Try both MCP roles without an AI account**

1. Open **Bảng công cụ → MCP & Hermes → Server**.
2. Select a profile, check **CRM**, and click **Cấp quyền đọc** (Grant read access).
3. Click **Thử trong Host** (Try in Host). Choose `9meta_get_crm_summary` and leave the arguments as `{}`.
4. Click **Xem lại và gọi** (Review and call) and confirm. The result shows the number of contacts in each CRM status.
5. Click **Ngắt tất cả** (Disconnect all) to close connections, revoke access tokens, and clear the in-memory activity log.

Locking 9Meta, switching workspaces, or quitting also revokes access. The built-in server cannot read chat history, send messages, or modify contacts. External servers and Hermes may have additional permissions.

See the [MCP and Hermes configuration guide (Vietnamese)](MCP.md) for tool names, permission scopes, and Gateway setup.

## Run from source

Use Node.js 22 to match the GitHub Actions build environment.

```bash
git clone https://github.com/Tio-dev71/9Meta.git
cd 9Meta
npm ci
npm start
```

Use `npm ci` for a clean install from the lockfile or `npm install` when updating dependencies. Run `npm test` to execute the MCP tests with sample data and a mock Gateway.

## Build the app

Run the command for your target platform from the repository root. The build outputs go to `dist/`.

| Target | Command |
| --- | --- |
| Windows x64 installer | `npm run build` |
| Windows x64 portable app | `npm run build:portable` |
| macOS Universal disk image and ZIP | `npm run build:mac` |

## Tech stack

- Electron and Chromium BrowserView
- HTML, CSS, and JavaScript
- Model Context Protocol SDK and Zod
- electron-builder and electron-updater

## 9Meta developer

**Nguyễn Đình Thọ / Tiodev71** · [Telegram](https://t.me/tiodev71) · [Facebook](https://www.facebook.com/tiodev71/)

## License

9Meta is released under the MIT License. Code derived from [Messlỏ](https://github.com/nct88/MessengerMulti-Windows/blob/61d1f8e51d981131e5bc2b07f27a2ca6f06552de/package.json#L60-L61) is copyright © 2026 truong.it (Nguyễn Công Trường).

<details>
<summary>Full MIT License for code derived from Messlỏ</summary>

MIT License

Copyright (c) 2026 truong.it

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

</details>
