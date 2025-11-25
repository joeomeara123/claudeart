#!/usr/bin/env npx tsx
/**
 * Palindrom Image Generation Tool
 *
 * Usage:
 *   npx tsx generate-ulart-image.ts "your prompt here"
 *   npx tsx generate-ulart-image.ts "your prompt here" --model openai
 *   npx tsx generate-ulart-image.ts "your prompt here" --aspect 16:9
 */

import { config } from "dotenv";
import { resolve, join } from "path";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import Replicate from "replicate";

// Load environment variables from ~/.claude/.env
const homeDir = process.env.HOME || process.env.USERPROFILE || "~";
const envPath = resolve(homeDir, ".claude", ".env");
config({ path: envPath });

// Configuration
const OUTPUT_DIR = resolve(homeDir, ".claude", "output");

// Ensure output directory exists
if (!existsSync(OUTPUT_DIR)) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Parse CLI arguments
function parseArgs(): { prompt: string; model: string; aspect: string } {
  const args = process.argv.slice(2);
  let prompt = "";
  let model = "google";
  let aspect = "16:9";

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--model" && args[i + 1]) {
      model = args[i + 1].toLowerCase();
      i++;
    } else if (args[i] === "--aspect" && args[i + 1]) {
      aspect = args[i + 1];
      i++;
    } else if (!args[i].startsWith("--")) {
      prompt = args[i];
    }
  }

  if (!prompt) {
    console.error("Usage: npx tsx generate-ulart-image.ts \"your prompt\" [--model google|openai|flux] [--aspect 16:9]");
    process.exit(1);
  }

  return { prompt, model, aspect };
}

// Generate timestamp filename
function generateFilename(prefix: string = "palindrom"): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  return `${prefix}_${timestamp}.png`;
}

// Save base64 image to file
function saveImage(base64Data: string, filename: string): string {
  const filepath = join(OUTPUT_DIR, filename);
  const buffer = Buffer.from(base64Data, "base64");
  writeFileSync(filepath, buffer);
  return filepath;
}

// Save image from URL
async function saveImageFromUrl(url: string, filename: string): Promise<string> {
  const response = await fetch(url);
  const buffer = Buffer.from(await response.arrayBuffer());
  const filepath = join(OUTPUT_DIR, filename);
  writeFileSync(filepath, buffer);
  return filepath;
}

// Google Gemini native image generation (Nano Banana)
async function generateWithGoogle(prompt: string, aspect: string): Promise<string> {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_AI_API_KEY not found in ~/.claude/.env");
  }

  console.log("🎨 Generating with Nano Banana Pro (Gemini 3 Pro Image)...");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-3-pro-image-preview",
    // @ts-ignore - Gemini image generation config
    generationConfig: {
      responseModalities: ["image", "text"],
    },
  });

  // Include aspect ratio in the prompt
  const enhancedPrompt = `Generate an image with ${aspect} aspect ratio: ${prompt}`;

  try {
    const result = await model.generateContent(enhancedPrompt);
    const response = result.response;
    const candidate = response.candidates?.[0];

    if (!candidate?.content?.parts) {
      throw new Error("No image generated");
    }

    // Find the image part in the response
    for (const part of candidate.content.parts) {
      // @ts-ignore - Image response type
      if (part.inlineData?.mimeType?.startsWith("image/")) {
        // @ts-ignore
        const base64 = part.inlineData.data;
        const filename = generateFilename("gemini");
        return saveImage(base64, filename);
      }
    }

    throw new Error("No image found in response");
  } catch (error: any) {
    console.error("Google Gemini error:", error.message);
    throw error;
  }
}

// OpenAI image generation
async function generateWithOpenAI(prompt: string, aspect: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY not found in ~/.claude/.env");
  }

  console.log("🎨 Generating with OpenAI...");

  const openai = new OpenAI({ apiKey });

  const sizeMap: Record<string, "1024x1024" | "1792x1024" | "1024x1792"> = {
    "16:9": "1792x1024",
    "9:16": "1024x1792",
    "1:1": "1024x1024",
  };
  const size = sizeMap[aspect] || "1792x1024";

  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: size,
      response_format: "b64_json",
    });

    const imageData = response.data[0]?.b64_json;
    if (!imageData) {
      throw new Error("No image data in response");
    }

    const filename = generateFilename("openai");
    return saveImage(imageData, filename);
  } catch (error: any) {
    console.error("OpenAI error:", error.message);
    throw error;
  }
}

// Replicate Flux generation
async function generateWithFlux(prompt: string, aspect: string): Promise<string> {
  const apiToken = process.env.REPLICATE_API_TOKEN;
  if (!apiToken) {
    throw new Error("REPLICATE_API_TOKEN not found in ~/.claude/.env");
  }

  console.log("🎨 Generating with Replicate Flux...");

  const replicate = new Replicate({ auth: apiToken });

  try {
    const output = await replicate.run("black-forest-labs/flux-1.1-pro", {
      input: {
        prompt: prompt,
        aspect_ratio: aspect,
        output_format: "png",
      },
    });

    const imageUrl = Array.isArray(output) ? output[0] : output;

    if (typeof imageUrl !== "string") {
      throw new Error("Unexpected response format from Flux");
    }

    const filename = generateFilename("flux");
    return saveImageFromUrl(imageUrl, filename);
  } catch (error: any) {
    console.error("Replicate Flux error:", error.message);
    throw error;
  }
}

// Main generation function with fallback
async function generate(prompt: string, preferredModel: string, aspect: string): Promise<string> {
  const models = [preferredModel];

  if (preferredModel !== "google") models.push("google");
  if (preferredModel !== "openai") models.push("openai");
  if (preferredModel !== "flux") models.push("flux");

  let lastError: Error | null = null;

  for (const model of models) {
    try {
      console.log(`\n📍 Trying model: ${model}`);

      let filepath: string;
      switch (model) {
        case "google":
          filepath = await generateWithGoogle(prompt, aspect);
          break;
        case "openai":
          filepath = await generateWithOpenAI(prompt, aspect);
          break;
        case "flux":
          filepath = await generateWithFlux(prompt, aspect);
          break;
        default:
          filepath = await generateWithGoogle(prompt, aspect);
      }

      console.log(`\n✅ Success! Image saved to: ${filepath}`);
      return filepath;
    } catch (error: any) {
      console.log(`❌ ${model} failed: ${error.message}`);
      lastError = error;
      continue;
    }
  }

  throw lastError || new Error("All models failed");
}

// Main execution
async function main() {
  const { prompt, model, aspect } = parseArgs();

  console.log("═".repeat(60));
  console.log("🖼️  Palindrom Image Generator");
  console.log("═".repeat(60));
  console.log(`📝 Prompt: ${prompt.slice(0, 100)}${prompt.length > 100 ? "..." : ""}`);
  console.log(`🎯 Model: ${model}`);
  console.log(`📐 Aspect: ${aspect}`);
  console.log(`📁 Output: ${OUTPUT_DIR}`);
  console.log("═".repeat(60));

  try {
    const filepath = await generate(prompt, model, aspect);
    console.log("\n" + "═".repeat(60));
    console.log("OUTPUT_PATH:" + filepath);
    console.log("═".repeat(60));
    return filepath;
  } catch (error: any) {
    console.error("\n❌ Generation failed:", error.message);
    process.exit(1);
  }
}

main();
