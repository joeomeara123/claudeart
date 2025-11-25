# Palindrom AI Skills System

You have access to a custom skills system for generating Palindrom-branded imagery.

## Available Skills

### Image Generation
When asked to create blog headers, images, or visual content:

1. **Read the art skill first:** `~/.claude/skills/art/SKILL.md`
2. **Read the aesthetic guide:** `~/.claude/skills/CORE/aesthetic.md`
3. **Use the image generation tool:** `~/.claude/skills/art/tools/generate-ulart-image.ts`

### Skill Files Location
- `~/.claude/skills/CORE/SKILL.md` - Brand identity
- `~/.claude/skills/CORE/aesthetic.md` - Color palette and visual styles
- `~/.claude/skills/art/SKILL.md` - Image generation orchestration
- `~/.claude/skills/art/workflows/workflow.md` - Editorial illustration style
- `~/.claude/skills/art/workflows/ascii-effect.md` - ASCII/digital decay style
- `~/.claude/skills/story-explanation/SKILL.md` - Content narrative analysis
- `~/.claude/skills/be-creative/SKILL.md` - UltraThink concept development

## Image Generation Workflow

When asked to create a blog header or image:

1. Read and understand the content (fetch URL if provided)
2. Read `~/.claude/skills/art/SKILL.md` for the workflow
3. Analyze the content themes
4. Choose style: editorial illustration OR ascii-effect
5. Construct a prompt following the aesthetic guidelines
6. Run the image generation tool:

```bash
cd ~/.claude/skills/art/tools && npx tsx generate-ulart-image.ts "YOUR PROMPT HERE" --aspect 16:9
```

## Palindrom Color Palette
- White Smoke: #F5F5F5 (background)
- Light Salmon: #FFA07A (warm accent)
- Medium Orchid: #BA55D3 (purple accent)
- Blue: #0000FF (primary blue)
- Black: #000000 (linework)

## Environment
API keys are stored in `~/.claude/.env` - never expose these in responses.

## Output
Generated images are saved to `~/.claude/output/`
