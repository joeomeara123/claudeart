---
name: art
description: Orchestrates Palindrom blog header and visual content generation. Activates when user requests images, blog headers, or visual content creation.
---

# Art Skill - Palindrom Image Generation

## Purpose

Generate high-quality, on-brand imagery for Palindrom content. This skill orchestrates the full creative pipeline from content analysis to final image output.

## Activation Triggers

Activate this skill when the user:
- Requests a blog header image
- Asks to create visual content for an article
- Wants imagery for Palindrom materials
- Says "create art for...", "generate image for...", "make a header for..."

## Workflow

### Step 1: Content Analysis
If given a URL or text content:
1. Fetch and read the content
2. Invoke `story-explanation` skill to extract the 24-item narrative analysis
3. Identify the core theme, tension, and transformation arc

### Step 2: Concept Development
1. Invoke `be-creative` skill with UltraThink mode
2. Develop 3 visual metaphor concepts based on the narrative
3. Select the strongest concept that aligns with Palindrom aesthetic

### Step 3: Style Selection
Choose the appropriate style from `CORE/aesthetic.md`:

**Use Editorial Illustration when:**
- Content is conceptual or abstract
- Topic is thought leadership or strategy
- Need for text overlay space
- Professional/refined tone needed

**Use ASCII/Digital Decay when:**
- Content involves technical transformation
- Topic is about AI/data/algorithms
- Strong nature metaphor fits the narrative
- Want to emphasize human→digital transition

### Step 4: Prompt Construction
Build the image generation prompt:

```
[STYLE FOUNDATION]
+ [SUBJECT from narrative analysis]
+ [COLOR PALETTE from aesthetic.md]
+ [COMPOSITION requirements]
+ [ASPECT RATIO for use case]
```

### Step 5: Image Generation
Run the tool:
```bash
cd ~/.claude/skills/art/tools && npx tsx generate-ulart-image.ts "YOUR PROMPT" --aspect 16:9
```

Primary model: Imagen 3 (via Google AI)
Fallback: GPT-image-1, then Flux

### Step 6: Validation
Review generated image against criteria:
- [ ] Matches Palindrom color palette
- [ ] Appropriate style applied
- [ ] Clear focal point
- [ ] Works with potential text overlay
- [ ] Evokes the narrative theme

If validation fails, regenerate with refined prompt.

## Quick Commands

| Command | Action |
|---------|--------|
| `art header [URL]` | Full workflow for blog header |
| `art concept [topic]` | Just generate concepts, no image |
| `art editorial [subject]` | Direct editorial illustration |
| `art ascii [subject]` | Direct ASCII decay style |

## Example Usage

**Input:** "Create a blog header for our article about AI governance in healthcare"

**Process:**
1. Analyze: Healthcare + AI + governance = trust, oversight, human-in-loop
2. Concept: An eye (perception/oversight) transitioning from organic to digital
3. Style: ASCII decay (technical transformation theme)
4. Prompt: "Grayscale photograph of a human eye, transitioning to blue and purple ASCII characters on the right side, digital decay effect, representing AI oversight, on off-white background"
5. Generate with Imagen 3
6. Validate and deliver

## Output Format

Always provide:
1. The generated image file path
2. The prompt used (for iteration)
3. Brief explanation of creative choices
4. Suggestions for text overlay placement if applicable
