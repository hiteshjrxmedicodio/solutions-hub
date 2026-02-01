import { OpenAI } from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
    try {
        const { messages } = await req.json();

        const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
                {
                    role: "system",
                    content: "You are the Solution Hub Assistant. Help users find the right medical software and solutions. Be professional, concise, and helpful.",
                },
                ...messages,
            ],
            stream: false,
        });

        return NextResponse.json({
            success: true,
            message: response.choices[0].message.content
        });
    } catch (error) {
        console.error("Chat API Error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to fetch response from AI" },
            { status: 500 }
        );
    }
}
