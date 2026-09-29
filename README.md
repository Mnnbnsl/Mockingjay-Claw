# 🐦 Mockingjay (Mockingjay-Claw)

> **Autonomous terminal AI coding agent & engineering companion built for speed, safety, and human-in-the-loop control.**

Mockingjay is a next-generation terminal-based AI assistant powered by **Bun**, the **Vercel AI SDK**, **OpenRouter**, and **Firecrawl**. It bridges the gap between autonomous task execution and developer safety with a staged in-memory filesystem overlay, interactive diff reviews, live web research, and external skill integration.

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture & Design Philosophy](#-architecture--design-philosophy)
- [Modes of Operation](#-modes-of-operation)
  - [1. 🤖 Agent Mode](#1--agent-mode)
  - [2. 🧭 Plan Mode](#2--plan-mode)
  - [3. ❓ Ask Mode](#3--ask-mode)
- [Built-In Tool Suite](#-built-in-tool-suite)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Configuration](#environment-configuration)
- [Usage](#-usage)
- [Safety & Sandboxing](#-safety--sandboxing)
- [Project Structure](#-project-structure)
- [Roadmap & Future Developments](#-roadmap--future-developments)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

Modern AI coding agents frequently suffer from one of two extremes: either they are purely passive chatbots requiring copy-pasting, or they recklessly overwrite files and execute dangerous shell commands directly on your system.

**Mockingjay** strikes the optimal balance:
- **Autonomous reasoning**: Leverages iterative tool loops (`ToolLoopAgent`) to inspect directories, search file contents, research external documentation, and plan execution.
- **Zero blind writes**: All file additions, edits, and deletions are isolated in an in-memory virtual staging overlay.
- **Granular human approval**: Inspect colored unified diffs file-by-file or accept changes as a whole before anything touches your real disk.

---

## ✨ Key Features

- **🛡️ Staged Virtual Overlay & Diff Review**: Full transaction-like staging of file modifications, additions, and deletions. Review unified diffs in terminal markdown before confirming.
- **🧭 Multi-Phase Planning with Web Research**: Breeds structured plans (1–15 steps with complexity estimations and hints) by combining local codebase inspection with live web research via **Firecrawl**.
- **❓ Intelligent Workspace Q&A**: Ask deep architectural or implementation questions and optionally save the verified answer as a standalone `.md` documentation file.
- **🌐 Web Intelligence**: Integrated `web_search`, `web_crawl` (markdown conversion), and direct HTTP fetching for up-to-date documentation and library references.
- **🧩 Skills Extensibility**: Native interoperability with `SKILL.md` files from Cursor (`~/.cursor/skills-cursor`), Claude (`~/.claude/skills`), or custom directories defined in `SKILLS_DIRS`.
- **🎨 Premium Terminal UI**: Styled with `@clack/prompts`, gradient banners (`gradient-string`), figlet ASCII art, and terminal-rendered Markdown (`marked-terminal`).
- **⚡ Provider Agnostic**: Connects through OpenRouter to run state-of-the-art models (Anthropic Claude 3.5 Sonnet, OpenAI GPT-4o, DeepSeek V3/R1, or free community tiers).

---

## 🏗️ Architecture & Design Philosophy

```
                             ┌───────────────────────┐
                             │      User / CLI       │
                             └──────────┬────────────┘
                                        │
                               [ clack / prompts ]
                                        ▼
    ┌───────────────────────────────────────────────────────────────────┐
    │                         MOCKINGJAY CORE                           │
    │                                                                   │
    │  ┌───────────────┐      ┌─────────────────┐      ┌─────────────┐  │
    │  │  Agent Mode   │      │    Plan Mode    │      │  Ask Mode   │  │
    │  └───────┬───────┘      └────────┬────────┘      └──────┬──────┘  │
    │          │                       │                      │         │
    │          └───────────────────────┼──────────────────────┘         │
    │                                  ▼                                │
    │                     ┌─────────────────────────┐                   │
    │                     │   AI ToolLoop Engine    │                   │
    │                     │  (Vercel AI SDK Core)   │                   │
    │                     └────────────┬────────────┘                   │
    │                                  │                                │
    │         ┌────────────────────────┴────────────────────────┐       │
    │         ▼                                                 ▼       │
    │  ┌───────────────┐                              ┌────────────────┐│
    │  │ Tool Executor │                              │   Web Tools    ││
    │  │  & Staging    │                              │  (Firecrawl)   ││
    │  └───────┬───────┘                              └────────────────┘│
    └──────────┼────────────────────────────────────────────────────────┘
               │
      [ Interactive Diff & Approval Flow ]
               │
               ▼
    ┌───────────────────────┐
    │  Real Disk Workspace  │
    └───────────────────────┘
```

1. **Orchestrator**: Manages prompts, lifecycle hooks, step budgets, and agent iterations.
2. **Action Tracker**: Logs every read, staged write, folder creation, search, and shell call with precise timestamps and parameters.
3. **Tool Executor**: Implements an in-memory virtual filesystem overlay. When the agent reads a file it just modified, it reads the staged version without altering the underlying disk until approval.
4. **Approval Engine**: Translates staged actions into clean unified patches and handles user choices (`Approve All`, `Review One-by-One with Diff View`, or `Reject/Cancel`).

---

## 🕹️ Modes of Operation

### 1. 🤖 Agent Mode
Autonomous execution for tasks requiring multi-step investigation, code generation, refactoring, and command execution.
- Gathers context via filesystem exploration (`read_file`, `list_files`, `search_files`).
- Stages changes in memory without immediate writes.
- Prompts user with interactive approval:
  - View colorized diffs.
  - Approve or reject individual file modifications.
  - Approve or reject queued shell commands.

### 2. 🧭 Plan Mode
Deconstructs large or ambiguous engineering tasks into actionable milestones:
- Leverages read-only codebase tools and web research tools (`web_search`, `web_crawl`).
- Outputs a validated schema containing:
  - High-level research summary.
  - Sequence of discrete steps with titles, descriptions, hints, and complexity tags (`low`, `medium`, `high`).
- Allows the user to select specific steps or execute the complete plan sequentially.

### 3. ❓ Ask Mode
Your interactive terminal sounding board:
- Has read-only access to workspace files and live web search.
- Synthesizes answers to questions such as *"How does our authentication middleware work?"* or *"What dependencies need updating?"*.
- Offers one-click export to a clean markdown document (e.g., `ask.md`).

---

## 🧰 Built-In Tool Suite

### Workspace Tools
| Tool Name | Type | Description |
| :--- | :--- | :--- |
| `read_file` | Read-only | Reads text files within the workspace root. |
| `list_files` | Read-only | Lists directory trees (supports recursive exploration). |
| `search_files` | Read-only | Searches files via glob patterns (`*.ts`, `**/*.md`) with optional content substring matching. |
| `analyze_codebase` | Read-only | Summarizes codebase metrics (total files, directories). |
| `create_file` | Mutation (Staged) | Stages new file creation. |
| `modify_file` | Mutation (Staged) | Stages replacement of existing file contents. |
| `delete_file` | Mutation (Staged) | Stages file deletion. |
| `create_folder` | Mutation (Staged) | Stages directory creation (`mkdir -p`). |
| `execute_shell` | Mutation (Staged) | Queues workspace shell commands for review before execution. |

### Web & Research Tools
| Tool Name | Description |
| :--- | :--- |
| `web_search` | Queries the web and extracts titles, URLs, and snippets via Firecrawl. |
| `web_crawl` | Scrapes arbitrary URLs and transforms HTML into clean Markdown. |
| `fetch_url` | Direct HTTP GET to inspect API responses and raw web pages. |

### Skills Tools
| Tool Name | Description |
| :--- | :--- |
| `list_skills` | Discovers available `SKILL.md` files across Cursor and Claude skill locations. |
| `read_skill` | Reads instructions and prompt specifications from custom skill folders. |

---

## 🚀 Getting Started

### Prerequisites
- [Bun](https://bun.sh/) (v1.1+ recommended)
- Node.js (optional, Bun runtime is preferred)
- An [OpenRouter API Key](https://openrouter.ai/)
- A [Firecrawl API Key](https://www.firecrawl.dev/) (optional, required for web crawling and search)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Mnnbnsl/Mockingjay-Claw.git
   cd Mockingjay-Claw
   ```

2. **Install dependencies:**
   ```bash
   bun install
   ```

3. **Link CLI globally (optional):**
   ```bash
   bun link
   ```

### Environment Configuration

Create a `.env` file in the project root:

```env
# OpenRouter API Key (Required)
OPENROUTER_API_KEY=your_openrouter_api_key_here

# Model ID (Default: 'openrouter/free' or e.g., 'anthropic/claude-3.5-sonnet')
OPENROUTER_DEFAULT_MODEL=anthropic/claude-3.5-sonnet

# Firecrawl API Key (Optional, enables web search and crawl)
FIRECRAWL_API_KEY=your_firecrawl_api_key_here

# Additional custom skills directories (Semicolon-separated)
SKILLS_DIRS=C:/my-skills;/path/to/extra/skills
```

---

## 💻 Usage

### Launching the Assistant

Start the interactive terminal UI:

```bash
bun run index.ts wakeup
```

Or if installed / linked as a binary:

```bash
mockingjay wakeup
```

### Example Workflow: Refactoring with Agent Mode
1. Run `bun run index.ts wakeup` and select **CLI** > **Run Agent**.
2. Enter your goal:
   ```text
   Extract the database connection logic from server.ts into a dedicated db/client.ts module.
   ```
3. The agent inspects `server.ts`, plans the separation, and stages `db/client.ts` and changes to `server.ts`.
4. Review the staged modifications:
   - Select **Review one by one**.
   - Choose **Show diff** to verify code adjustments.
   - Select **Accept** to apply changes to disk.

---

## 🔒 Safety & Sandboxing

Mockingjay is engineered with defense-in-depth measures:
- **Path Escaping Prevention**: Paths attempting directory traversal (`../`) outside the configured workspace root are instantly blocked.
- **Sensitive Path Exclusion**: Automatic exclusion policy for sensitive or volatile paths (`.env*`, `.git`, `node_modules`, `dist`, `build`, `*.log`).
- **File Read Limits**: Configurable ceiling (`maxFileSizeToRead`) prevents memory exhaustion from reading massive binaries or logs.
- **Non-Destructive Staging**: No file on disk is modified or removed without an explicit approval status recorded in the `ActionTracker`.

---

## 📁 Project Structure

```
my-claw/
├── ai/
│   ├── ai.config.ts         # OpenRouter model configuration & initialization
│   └── index.ts             # AI module exports
├── modes/
│   ├── agent/               # Autonomous agent orchestration
│   │   ├── actionTracker.ts # Action logging & status tracker
│   │   ├── agentTools.ts    # Tool definitions conforming to AI SDK
│   │   ├── approval.ts      # Clack-based diff and interactive review engine
│   │   ├── diffView.ts      # Unified two-file diff generation
│   │   ├── orchestrator.ts  # Agent execution loop
│   │   ├── toolExecutor.ts  # Virtual overlay filesystem & disk applier
│   │   └── types.ts         # Agent configuration, action, and status types
│   ├── ask/                 # Q&A mode with optional Markdown export
│   │   └── orchestrator.ts  # Read-only query runner
│   ├── plan/                # Structured planning with web research
│   │   ├── orchestrator.ts  # Step selection and execution runner
│   │   ├── planner.ts       # Structured JSON plan generator
│   │   ├── selection.ts     # Multi-step interactive CLI selector
│   │   ├── types.ts         # Plan schemas and step interfaces
│   │   └── webTools.ts      # Firecrawl search & crawl integrations
│   └── cli.ts               # CLI navigation menu
├── tui/
│   ├── terminalMd.ts        # Terminal Markdown rendering via marked
│   └── wakeup.ts            # Gradient banner & initial prompt router
├── index.ts                 # CLI entrypoint (Commander setup)
├── package.json             # Manifest and dependency tree
└── tsconfig.json            # TypeScript configuration
```

---

## 🔮 Roadmap & Future Developments

- [ ] **🤖 Telegram & Remote Daemon Mode**:
  - Remote agent monitoring and approval workflows via Telegram bot interface (foundation initiated in `wakeup.ts`).
  - Webhook notifications for completed plans and approval requests.
- [ ] **✂️ Fine-Grained Hunk & Patch Editing**:
  - Replace full-file rewrites with line-level unified diff hunk application for large files.
- [ ] **🧠 Semantic Context & Codebase Indexing**:
  - Vector embeddings / SQLite-based semantic search for large codebases.
  - AST analysis and Symbol Graph navigation using tree-sitter or TypeScript compiler APIs.
- [ ] **⏪ Automatic Rollback & Git Stash Snapshots**:
  - Auto-create lightweight Git snapshot branches or stashes before applying approved modifications.
- [ ] **🔄 Multi-Turn Conversational Memory**:
  - Continuous chat session retention with context pruning and prompt caching.
- [ ] **⚡ Live Streaming & Telemetry**:
  - Stream LLM token generation directly into terminal Markdown renderers.
- [ ] **🔌 Extensible Plugin System**:
  - Custom user-defined tools via configuration files (MCP server support and custom bash executors).

---

## 🤝 Contributing

Contributions, feedback, and issues are warmly welcomed!

1. Fork the project repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. Commit your changes:
   ```bash
   git commit -m "Add amazing feature"
   ```
4. Push to your branch:
   ```bash
   git push origin feature/amazing-feature
   ```
5. Open a Pull Request.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).