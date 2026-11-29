import { NextRequest, NextResponse } from 'next/server';
import { AIReviewResult, CompileExecutionResult } from '@/types/game';
import { callGemini } from '@/utils/geminiClient';

interface EvaluationPayload {
  code: string;
  questionTitle: string;
  problemDescription: string;
  rubric?: string;
  apiKey?: string;
  compileResult?: CompileExecutionResult;
}

function evaluateHeuristically(
  code: string,
  compileResult?: CompileExecutionResult
): AIReviewResult {
  let accuracyScore = 0;
  const strengths: string[] = [];
  const improvements: string[] = [];

  const compiled = compileResult ? compileResult.compiled : false;
  const passedTests = compileResult ? compileResult.passedTests : 0;
  const totalTests = compileResult ? compileResult.totalTests : 1;

  if (compiled) {
    accuracyScore += 25;
    strengths.push('Code successfully compiles with standard GCC.');

    const testFraction = totalTests > 0 ? passedTests / totalTests : 0;
    accuracyScore += Math.round(testFraction * 55);

    if (passedTests === totalTests && totalTests > 0) {
      strengths.push('Passed 100% of the automated input/output test suites.');
    } else {
      improvements.push(`Passed ${passedTests} out of ${totalTests} test cases. Check edge cases and output formatting.`);
    }
  } else {
    improvements.push('Code failed to compile. Check syntax, missing semicolons, or header declarations.');
  }

  // Static checks
  if (code.includes('#include <stdio.h>')) {
    accuracyScore += 5;
    strengths.push('Properly included standard I/O library (`<stdio.h>`).');
  } else {
    improvements.push('Missing `<stdio.h>` header for input/output functions.');
  }

  if (code.includes('return 0;')) {
    accuracyScore += 5;
    strengths.push('Clean standard program termination (`return 0`).');
  }

  if (code.includes('malloc') && !code.includes('free')) {
    improvements.push('Detected dynamic memory allocation with `malloc()` without corresponding `free()`, risking memory leaks.');
  } else if (code.includes('malloc') && code.includes('free')) {
    accuracyScore += 10;
    strengths.push('Proper heap memory lifecycle with paired `free()` call.');
  } else {
    accuracyScore += 10;
  }

  accuracyScore = Math.min(100, Math.max(0, accuracyScore));

  const summary = compiled && passedTests === totalTests
    ? 'Excellent implementation! The program compiles cleanly, satisfies all test criteria, and follows solid C practices.'
    : compiled
    ? 'Good effort! The code compiles but requires adjustments to pass all edge cases or formatting specifications.'
    : 'Compilation errors detected. Review the compiler log and correct syntax errors before testing.';

  return {
    accuracyScore,
    compilationSuccess: compiled,
    testCasesPassed: passedTests,
    totalTestCases: totalTests,
    testCaseResults: compileResult ? compileResult.testCaseResults : [],
    summary,
    strengths,
    improvements,
    codeCritique: 'Evaluated with the built-in C static & runtime test engine. For full deep semantic reasoning and AI code review, enter a Gemini API Key in the Settings menu.',
    compilerOutput: compileResult ? compileResult.compilerOutput : '',
    isAiGenerated: false,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: EvaluationPayload = await req.json();
    const { code, questionTitle, problemDescription, rubric, apiKey, compileResult } = body;

    const activeApiKey = apiKey || process.env.GEMINI_API_KEY;

    // If no API key provided, return heuristic evaluation
    if (!activeApiKey) {
      const heuristicResult = evaluateHeuristically(code, compileResult);
      return NextResponse.json(heuristicResult);
    }

    // Call Gemini API
    const prompt = `You are a strict, world-class C programming judge on the game show "Who Wants to Be a Codrillionaire".
Analyze the user's submitted C code for the challenge: "${questionTitle}".

Problem Description:
${problemDescription}

Rubric / Expectations:
${rubric || 'Accuracy, memory safety, boundary conditions, clean C idioms.'}

GCC Compilation Output:
${compileResult ? compileResult.compilerOutput : 'N/A'}
Automated Tests Passed: ${compileResult ? compileResult.passedTests : 0} of ${compileResult ? compileResult.totalTests : 0}

User Submitted Code:
\`\`\`c
${code}
\`\`\`

Evaluate the code and respond strictly with a valid JSON object matching this schema:
{
  "accuracyScore": <integer between 0 and 100 representing correctness and quality>,
  "summary": "<1-2 sentence overall verdict in game-show tone>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<improvement 1>", "<improvement 2>"],
  "codeCritique": "<concise paragraph critiquing time/space complexity, memory management, and edge cases>"
}

Do not include any markdown fences or formatting outside the JSON object.`;

    try {
      const result = await callGemini({
        apiKey: activeApiKey,
        prompt,
        temperature: 0.2,
        responseMimeType: 'application/json',
      });

      if (!result.ok) {
        console.warn('Gemini API returned error status:', result.status);
        const fallback = evaluateHeuristically(code, compileResult);
        fallback.codeCritique += ` (Note: Gemini API returned status ${result.status}. Reverted to static analyzer.)`;
        return NextResponse.json(fallback);
      }

      if (!result.text) {
        return NextResponse.json(evaluateHeuristically(code, compileResult));
      }

      const parsed = JSON.parse(result.text);

      const aiResult: AIReviewResult = {
        accuracyScore: typeof parsed.accuracyScore === 'number' ? parsed.accuracyScore : 75,
        compilationSuccess: compileResult ? compileResult.compiled : false,
        testCasesPassed: compileResult ? compileResult.passedTests : 0,
        totalTestCases: compileResult ? compileResult.totalTests : 0,
        testCaseResults: compileResult ? compileResult.testCaseResults : [],
        summary: parsed.summary || 'AI evaluated your code.',
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
        codeCritique: parsed.codeCritique || '',
        compilerOutput: compileResult ? compileResult.compilerOutput : '',
        isAiGenerated: true,
      };

      return NextResponse.json(aiResult);
    } catch (apiErr: any) {
      console.error('Error invoking Gemini:', apiErr);
      const fallback = evaluateHeuristically(code, compileResult);
      fallback.codeCritique += ` (Note: Gemini request failed: ${apiErr.message}. Reverted to static analyzer.)`;
      return NextResponse.json(fallback);
    }
  } catch (err: any) {
    console.error('AI evaluation endpoint error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
