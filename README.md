# GPT-Archive

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Coming%20Soon-blue)](https://chrome.google.com/webstore/detail/gpt-archive)

[English](#english) | [中文](#中文) | [日本語](#日本語) | [Français](#français)

---

## English

### The Problem

ChatGPT's native export feature is **not available** for Team and Enterprise users. Individual users can easily export their conversations, but business users are left without any built-in solution to backup or archive their important AI conversations.

### The Solution

**GPT-Archive** is a Chrome extension that fills this gap. It allows **all ChatGPT users** - including Team and Enterprise subscribers - to export their conversation history as beautifully formatted, self-contained HTML files.

### Features

- **Universal Access**: Works for all ChatGPT users, including Free, Plus, Team, and Enterprise tiers
- **Export Options**: Export current conversation or bulk export all conversations
- **Batch Export**: Download up to 99,999 conversations with configurable intervals
- **Resume Support**: Skip already downloaded conversations to resume interrupted exports
- **Rate Limiting**: Configurable request intervals (default 5s) to avoid API limits
- **Multi-language**: Supports English, 简体中文, 日本語, Français
- **Progress Persistence**: Download state is cached even when switching browser tabs
- **Beautiful HTML**: Exported files maintain ChatGPT's styling with embedded CSS and images
- **Image Export**: AI-generated images and uploaded images are embedded as Base64 in the HTML

### Installation

#### From Chrome Web Store (Coming Soon)
1. Visit [GPT-Archive on Chrome Web Store](https://chrome.google.com/webstore/detail/gpt-archive)
2. Click "Add to Chrome"
3. Pin the extension for easy access

#### Manual Installation (Developer Mode)
1. Download the latest release from [Releases](https://github.com/17914hugo/gpt-archive/releases)
2. Unzip the file
3. Open Chrome and navigate to `chrome://extensions/`
4. Enable "Developer mode" in the top right
5. Click "Load unpacked" and select the unzipped folder

### Usage

1. Open [ChatGPT](https://chatgpt.com) in your browser
2. Click the GPT-Archive icon in your browser toolbar
3. Configure export options:
   - **Range**: Current conversation or All conversations
   - **Count**: Number of conversations to export (50 default, 99999 for all)
   - **Skip**: Start from Nth conversation (useful for resuming)
   - **Interval**: Delay between requests (5000ms default)
4. Click "Start Download"
5. Files will be saved to your default Downloads folder

### File Naming

Exported files follow the pattern: `XXX_Conversation Title.html`
- `XXX`: Sequential number (001, 002, etc.)
- `Conversation Title`: Original conversation name

Example: `001_Project Planning Discussion.html`

### Privacy

- All processing happens locally in your browser
- No data is sent to external servers
- Conversations are not stored or transmitted anywhere

### Why We Built This

As Team and Enterprise ChatGPT users ourselves, we were frustrated by the lack of export functionality. While individual users could easily download their data, business users had no way to backup critical conversations, compliance records, or valuable AI-generated insights. GPT-Archive was created to solve this problem for the entire ChatGPT community.

### Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Known Issues / Limitations

- **Projects Feature**: The Projects/Workspace folder export feature is temporarily disabled due to compatibility issues with the latest ChatGPT UI updates. This feature will be re-enabled in a future update.

### Roadmap / TODO

- [ ] Re-enable Projects/Workspace folder export
- [ ] Support for custom export templates
- [ ] Export to Markdown format
- [ ] Export to PDF format
- [ ] Chrome Web Store publication

### License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 中文

### 问题背景

ChatGPT 的原生导出功能**不向 Team 和企业版用户开放**。个人用户可以轻松导出对话，但商业用户却没有内置方案来备份或归档重要的 AI 对话。

### 解决方案

**GPT-Archive** 填补了这一空白。它允许**所有 ChatGPT 用户**（包括 Team 和企业版订阅者）将对话历史导出为格式精美的独立 HTML 文件。

### 功能特点

- **通用访问**：适用于所有 ChatGPT 用户，包括免费版、Plus、Team 和企业版
- **导出选项**：导出当前对话或批量导出所有对话
- **批量导出**：最多可下载 99,999 个对话，可配置间隔时间
- **断点续传**：跳过已下载的对话，恢复中断的导出任务
- **速率限制**：可配置的请求间隔（默认 5 秒），避免触发 API 限制
- **多语言**：支持 English、简体中文、日本語、Français
- **进度持久化**：即使切换浏览器标签页，下载状态也会被缓存
- **精美 HTML**：导出文件保持 ChatGPT 样式，CSS 和图片内嵌
- **图片导出**：AI 生成的图片和上传的图片以 Base64 格式嵌入 HTML 中

### 安装方法

#### 从 Chrome 应用商店安装（即将上线）
1. 访问 [GPT-Archive Chrome 应用商店页面](https://chrome.google.com/webstore/detail/gpt-archive)
2. 点击"添加至 Chrome"
3. 固定扩展程序以便快速访问

#### 手动安装（开发者模式）
1. 从 [Releases](https://github.com/17914hugo/gpt-archive/releases) 下载最新版本
2. 解压文件
3. 打开 Chrome 浏览器，访问 `chrome://extensions/`
4. 在右上角启用"开发者模式"
5. 点击"加载已解压的扩展程序"，选择解压后的文件夹

### 使用方法

1. 在浏览器中打开 [ChatGPT](https://chatgpt.com)
2. 点击浏览器工具栏中的 GPT-Archive 图标
3. 配置导出选项：
   - **范围**：当前对话或所有对话
   - **数量**：要导出的对话数量（默认 50，99999 表示全部）
   - **跳过**：从第 N 个对话开始（用于恢复导出）
   - **间隔**：请求之间的延迟（默认 5000 毫秒）
4. 点击"开始下载"
5. 文件将保存到您的默认下载文件夹

### 隐私说明

- 所有处理都在您的浏览器本地完成
- 不会向外部服务器发送任何数据
- 对话内容不会被存储或传输到任何地方

### 开发初衷

作为 ChatGPT Team 和企业版用户，我们对缺乏导出功能感到沮丧。虽然个人用户可以轻松下载数据，但商业用户却无法备份关键对话、合规记录或有价值的 AI 生成见解。GPT-Archive 的创建旨在为整个 ChatGPT 社区解决这个问题。

### 已知问题 / 限制

- **Projects 功能**：由于与最新 ChatGPT UI 更新的兼容性问题，Projects/Workspace 文件夹导出功能暂时被禁用。此功能将在未来更新中重新启用。

### 路线图 / 待办事项

- [ ] 重新启用 Projects/Workspace 文件夹导出
- [ ] 支持自定义导出模板
- [ ] 支持导出为 Markdown 格式
- [ ] 支持导出为 PDF 格式
- [ ] 发布到 Chrome Web Store

### 许可证

本项目采用 MIT 许可证 - 详情请参阅 [LICENSE](LICENSE) 文件。

---

## 日本語

### 問題の背景

ChatGPT のネイティブエクスポート機能は、**Team および Enterprise ユーザーには利用できません**。個人ユーザーは簡単に会話をエクスポートできますが、ビジネスユーザーには重要な AI 会話をバックアップまたはアーカイブするための組み込みソリューションがありません。

### ソリューション

**GPT-Archive** はこの空白を埋めます。Team および Enterprise 加入者を含む**すべての ChatGPT ユーザー**が、会話履歴を美しくフォーマットされた自己完結型 HTML ファイルとしてエクスポートできるようにします。

### 主な機能

- **ユニバーサルアクセス**: Free、Plus、Team、Enterprise のすべてのユーザーに対応
- **エクスポートオプション**: 現在の会話またはすべての会話をエクスポート
- **バッチエクスポート**: 最大 99,999 件の会話を設定可能な間隔でダウンロード
- **再開サポート**: 既にダウンロードした会話をスキップして中断したエクスポートを再開
- **レート制限**: API 制限を回避するための設定可能なリクエスト間隔（デフォルト 5 秒）
- **多言語対応**: English、简体中文、日本語、Français をサポート
- **進捗の永続化**: ブラウザタブを切り替えてもダウンロード状態がキャッシュされます
- **美しい HTML**: エクスポートされたファイルは ChatGPT のスタイルを維持し、CSS と画像が埋め込まれています
- **画像エクスポート**: AI 生成画像とアップロード画像は Base64 形式で HTML に埋め込まれます

### ライセンス

このプロジェクトは MIT ライセンスの下でライセンスされています - 詳細は [LICENSE](LICENSE) ファイルをご覧ください。

---

## Français

### Le Problème

La fonction d'exportation native de ChatGPT **n'est pas disponible** pour les utilisateurs Team et Enterprise. Les utilisateurs individuels peuvent facilement exporter leurs conversations, mais les utilisateurs professionnels n'ont aucune solution intégrée pour sauvegarder ou archiver leurs conversations AI importantes.

### La Solution

**GPT-Archive** comble cette lacune. Il permet à **tous les utilisateurs ChatGPT** - y compris les abonnés Team et Enterprise - d'exporter leur historique de conversations sous forme de fichiers HTML autonomes et parfaitement formatés.

### Fonctionnalités

- **Accès Universel**: Fonctionne pour tous les utilisateurs ChatGPT, y compris les niveaux Free, Plus, Team et Enterprise
- **Options d'Exportation**: Exporter la conversation actuelle ou exporter en masse toutes les conversations
- **Exportation en Lot**: Téléchargez jusqu'à 99 999 conversations avec des intervalles configurables
- **Reprise**: Ignorez les conversations déjà téléchargées pour reprendre les exports interrompus
- **Limitation de Débit**: Intervalles de requête configurables (5s par défaut) pour éviter les limites API
- **Multilingue**: Supporte l'English, 简体中文, 日本語, Français
- **Persistance de la Progression**: L'état du téléchargement est mis en cache même lors du changement d'onglet
- **HTML Magnifique**: Les fichiers exportés conservent le style de ChatGPT avec CSS et images intégrés
- **Exportation d'Images**: Les images générées par l'IA et les images téléchargées sont intégrées en Base64 dans le HTML

### Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## Development

### Project Structure

```
gpt-archive/
├── manifest.json              # Extension manifest
├── _locales/                  # i18n translations
│   ├── en/messages.json
│   ├── zh_CN/messages.json
│   ├── ja/messages.json
│   └── fr/messages.json
├── popup/                     # Popup UI
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── content/                   # Content script
│   └── content.js
├── background/                # Service worker
│   └── background.js
├── icons/                     # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── README.md
├── LICENSE
└── CONTRIBUTING.md
```

### Build from Source

```bash
# Clone the repository
git clone https://github.com/17914hugo/gpt-archive.git
cd gpt-archive

# No build step required - pure JavaScript
# Load the folder directly in Chrome developer mode
```

### Tech Stack

- Manifest V3
- Vanilla JavaScript (ES6+)
- Chrome Extension APIs
- No external dependencies

---

## Support

- 🐛 [Report Bug](../../issues)
- 💡 [Request Feature](../../issues)

## Acknowledgments

- Created to solve a real problem faced by ChatGPT Team/Enterprise users
- Inspired by the need for data portability and compliance
- Built with ❤️ for the AI community

---

**⭐ Star this repo if you find it helpful!**
