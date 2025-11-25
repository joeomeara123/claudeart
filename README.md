# Claude Art - Palindrom Skills System

A custom skills system for Claude Code that generates Palindrom-branded imagery using AI image generation.

## Setup

1. Copy all files to `~/.claude/`:
   ```bash
   cp -r CLAUDE.md .gitignore settings.json skills ~/.claude/
   ```

2. Create your `.env` file at `~/.claude/.env`:
   ```
   GOOGLE_AI_API_KEY=your_key_here
   OPENAI_API_KEY=your_key_here
   REPLICATE_API_TOKEN=your_key_here
   ```

3. Install dependencies:
   ```bash
   cd ~/.claude/skills/art/tools && npm install
   ```

4. Create output directory:
   ```bash
   mkdir -p ~/.claude/output
   ```

## Usage

In Claude Code, ask to create blog art:
- "Create a blog header for [URL]"
- "Generate art for an article about [topic]"

Or run the tool directly:
```bash
cd ~/.claude/skills/art/tools && npx tsx generate-ulart-image.ts "your prompt" --aspect 16:9
```

## Image Generation Models

- **Primary:** Nano Banana Pro (Gemini 3 Pro Image) via Google AI
- **Fallback 1:** DALL-E 3 via OpenAI
- **Fallback 2:** Flux 1.1 Pro via Replicate

## Visual Styles

1. **Editorial Illustration** - Hand-drawn, sketchy magazine style
2. **ASCII/Digital Decay** - Grayscale photos transitioning to ASCII art

## Palindrom Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| White Smoke | #F5F5F5 | Background |
| Light Salmon | #FFA07A | Warm accent |
| Medium Orchid | #BA55D3 | Purple/AI accent |
| Blue | #0000FF | Primary brand |
| Black | #000000 | Linework |

## Structure

```
~/.claude/
├── CLAUDE.md              # Main instructions for Claude Code
├── settings.json          # Permissions config
├── .env                   # API keys (not in repo)
├── output/                # Generated images
└── skills/
    ├── CORE/              # Brand identity & aesthetic
    ├── art/               # Image generation orchestration
    │   ├── tools/         # Image generation CLI
    │   └── workflows/     # Style guides
    ├── story-explanation/ # Content analysis
    └── be-creative/       # Concept development
```
