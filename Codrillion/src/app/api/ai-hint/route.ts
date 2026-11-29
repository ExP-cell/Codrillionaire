import { NextRequest, NextResponse } from 'next/server';
import { Question } from '@/types/game';
import { callGemini } from '@/utils/geminiClient';

export async function POST(req: NextRequest) {
  let questionTopic = 'C Programming';
  try {
    const { question, apiKey }: { question: Question; apiKey?: string } = await req.json();

    if (!question) {
      return NextResponse.json({ error: 'Question data is required' }, { status: 400 });
    }
    questionTopic = question.topic || 'C Programming';

    const activeApiKey = apiKey || process.env.GEMINI_API_KEY;

    if (!activeApiKey) {
      // Fallback built-in hint
      let fallbackHint = `💡 AI Host Hint: Focus on the rules of ${question.topic}. `;
      if (question.type === 'mcq') {
        fallbackHint += `Review the exact C operator precedence and standard definitions before locking in your answer.`;
      } else if (question.type === 'fill-blank') {
        fallbackHint += `Check syntax tokens, data types, and pointer references. Remember standard C is case-sensitive!`;
      } else {
        fallbackHint += `Structure your program with proper headers, check loop termination conditions, and verify boundary cases.`;
      }
      return NextResponse.json({ hint: fallbackHint, isAiGenerated: false });
    }

    const prompt = `You are the witty, helpful AI Lifeline Host on the game show "Who Wants to Be a Codrillionaire".
A contestant has activated the "Ask AI" lifeline for the following question:

Question Type: ${question.type}
Topic: ${question.topic}
Question Prompt: ${question.question}
${question.explanation ? `Context/Explanation: ${question.explanation}` : ''}

Provide a clever, helpful 1 to 2 sentence hint that guides the contestant toward the correct line of thinking WITHOUT outright blurt-spoiling the exact answer letter or direct code snippet. Sound like an encouraging game show assistant!`;

    const result = await callGemini({
      apiKey: activeApiKey,
      prompt,
      temperature: 0.7,
      maxOutputTokens: 150,
    });

    if (!result.ok) {
      return NextResponse.json({
        hint: `💡 AI Host Hint: Pay close attention to ${question.topic} fundamentals and edge cases!`,
        isAiGenerated: false,
      });
    }

    const hintText = result.text?.trim() ||
      `💡 AI Host Hint: Review the core concept of ${question.topic}!`;

    return NextResponse.json({ hint: hintText, isAiGenerated: true });
  } catch (err: any) {
    console.error('AI hint error:', err);
    return NextResponse.json({
      hint: `💡 AI Host Hint: Trust your instincts on ${questionTopic}!`,
      isAiGenerated: false,
    });
  }
}
