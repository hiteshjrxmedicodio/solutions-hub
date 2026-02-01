import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import OpenAI from "openai";
import { readFileSync } from "fs";
import { join } from "path";
import { scrapeWebsite } from "../parse-website/route";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const SUPER_ADMIN_EMAIL = "hitesh.ms24@gmail.com";

async function loadPrompt(promptName: string): Promise<string> {
    try {
        const promptPath = join(process.cwd(), 'src', 'components', 'prompts', 'vendor-questionnaire', `${promptName}.txt`);
        const promptContent = readFileSync(promptPath, 'utf-8');
        return promptContent;
    } catch (error) {
        console.error(`Error loading prompt ${promptName}:`, error);
        throw new Error(`Failed to load prompt: ${promptName}`);
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await currentUser();
        if (!user?.id) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        const userEmail = user.emailAddresses[0]?.emailAddress;
        if (userEmail !== SUPER_ADMIN_EMAIL) {
            return NextResponse.json(
                { success: false, error: "Forbidden" },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { url } = body;

        if (!url || typeof url !== 'string') {
            return NextResponse.json(
                { success: false, error: "URL is required" },
                { status: 400 }
            );
        }

        // Validate URL format
        let validUrl: URL;
        try {
            validUrl = new URL(url);
            if (!['http:', 'https:'].includes(validUrl.protocol)) {
                throw new Error('Invalid protocol');
            }
        } catch (error) {
            return NextResponse.json(
                { success: false, error: "Invalid URL format" },
                { status: 400 }
            );
        }

        // Scrape website
        const websiteContent = await scrapeWebsite(validUrl.toString());

        // Load single product extraction prompt
        const promptTemplate = await loadPrompt('02b-single-product-extraction');
        const prompt = promptTemplate.replace('{{WEBSITE_CONTENT}}', websiteContent);

        console.log(`Extracting product info from ${url}...`);

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "You are a helpful assistant that extracts structured product data from website content. Always return valid JSON.",
                },
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0.3,
            response_format: { type: "json_object" },
        });

        const responseText = completion.choices[0]?.message?.content || "{}";
        const productData = JSON.parse(responseText);

        console.log(`Successfully extracted product info`);

        return NextResponse.json({
            success: true,
            data: {
                name: productData.name || "",
                overview: productData.overview || "",
                url: validUrl.toString()
            },
        });
    } catch (error: any) {
        console.error("Error parsing product page:", error);
        return NextResponse.json(
            {
                success: false,
                error: error.message || "Failed to parse product page",
            },
            { status: 500 }
        );
    }
}
