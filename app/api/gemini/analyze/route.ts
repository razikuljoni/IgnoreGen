import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";
import { TEMPLATES } from "@/data/templates";

export const maxDuration = 30;

const ipRateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000;
const RATE_LIMIT_MAX = 20;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = ipRateLimitMap.get(ip);
  if (!record || now > record.resetTime) {
    ipRateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  if (record.count >= RATE_LIMIT_MAX) {
    return false;
  }
  record.count++;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "127.0.0.1";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }

    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 100 * 1024) {
      return NextResponse.json(
        { error: "Payload too large (max 100KB)." },
        { status: 413 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { prompt, repoTree } = body;

    if (!prompt && !repoTree) {
      return NextResponse.json(
        { error: "Please provide a description of your stack or repository file structure." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    const systemPrompt = `You are a Principal DevOps and Git Architect.
Analyze the user's technology stack description or repository tree and recommend:
1. Matching template IDs from our standard catalog if applicable (choose from: ${TEMPLATES.map(t => t.id).join(', ')}).
2. Custom .gitignore rules specifically tailored to any bespoke, custom, or unique tools mentioned in their stack that standard templates might miss.
3. A brief explanation of potential pitfalls or security vulnerabilities to watch out for with their stack.`;

    const userContent = `Stack description:
${prompt || "N/A"}

Repository tree / files:
${repoTree || "N/A"}`;

    const configuredModel = process.env.GEMINI_MODEL?.trim();
    const candidateModels = [
      ...(configuredModel ? [configuredModel] : []),
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-2.5-pro",
      "gemini-2.0-flash-lite",
    ];
    const models = Array.from(new Set(candidateModels));
    let response;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    for (const modelName of models) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: systemPrompt,
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: SchemaType.OBJECT,
              properties: {
                detectedStackSummary: {
                  type: SchemaType.STRING,
                  description: "A concise 1-sentence summary of the detected stack",
                },
                recommendedTemplateIds: {
                  type: SchemaType.ARRAY,
                  items: { type: SchemaType.STRING },
                  description: "List of valid template IDs from the catalog",
                },
                customRules: {
                  type: SchemaType.STRING,
                  description: "Custom tailored .gitignore rules (raw string format with comments)",
                },
                securityInsights: {
                  type: SchemaType.ARRAY,
                  items: { type: SchemaType.STRING },
                  description: "2-4 actionable security & git best practices for this stack",
                },
              },
              required: ["detectedStackSummary", "recommendedTemplateIds", "customRules", "securityInsights"],
            },
          },
        });

        const result = await model.generateContent(userContent);
        response = result.response;
        break;
      } catch (e) {
        console.warn(`Model ${modelName} failed, trying next...`, e);
      }
    }

    clearTimeout(timeoutId);

    if (!response) {
      const detected: string[] = [];
      const lowerRepo = repoTree?.toLowerCase() || "";
      const lowerPrompt = prompt?.toLowerCase() || "";

      if (lowerRepo.includes('package.json') || lowerPrompt.includes('node') || lowerPrompt.includes('javascript')) detected.push('node-js');
      if (lowerRepo.includes('tsconfig.json') || lowerPrompt.includes('typescript')) detected.push('typescript');
      if (lowerRepo.includes('requirements.txt') || lowerRepo.includes('pipfile') || lowerPrompt.includes('python')) detected.push('python');
      if (lowerRepo.includes('cargo.toml') || lowerPrompt.includes('rust')) detected.push('rust');
      if (lowerRepo.includes('go.mod') || lowerPrompt.includes('golang')) detected.push('go');
      if (lowerRepo.includes('composer.json') || lowerPrompt.includes('php')) detected.push('php');
      if (lowerRepo.includes('gemfile') || lowerPrompt.includes('ruby')) detected.push('ruby');
      if (lowerRepo.includes('dockerfile') || lowerPrompt.includes('docker')) detected.push('docker');
      if (lowerRepo.includes('.env') || lowerPrompt.includes('env')) detected.push('env-files');

      return NextResponse.json({
        detectedStackSummary: "Detected via pattern matching (AI Analysis Offline)",
        recommendedTemplateIds: detected.length > 0 ? detected : [],
        customRules: "",
        securityInsights: [
          "Check for sensitive files like .env or keys manually.",
          "Ensure build artifacts and dependencies are ignored."
        ],
      });
    }

    const text = response.text();
    const parsed = JSON.parse(text || "{}");

    // Validate recommendedTemplateIds against catalog
    const validTemplateIds = new Set(TEMPLATES.map(t => t.id));
    if (parsed.recommendedTemplateIds && Array.isArray(parsed.recommendedTemplateIds)) {
      parsed.recommendedTemplateIds = parsed.recommendedTemplateIds.filter((id: string) => validTemplateIds.has(id));
    }

    return NextResponse.json(parsed);
  } catch (error: unknown) {
    console.error("Error analyzing stack with Gemini:", error);
    return NextResponse.json({ error: "Failed to analyze stack with AI." }, { status: 500 });
  }
}
