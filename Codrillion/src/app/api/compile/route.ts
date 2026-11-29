import { NextRequest, NextResponse } from 'next/server';
import { exec, spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { promisify } from 'util';
import { TestCase, TestCaseResult, CompileExecutionResult } from '@/types/game';

const execPromise = promisify(exec);

function normalizeOutput(str: string): string {
  return str.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trimEnd();
}

async function runExecutableWithInput(
  exePath: string,
  input: string,
  timeoutMs = 4000
): Promise<{ stdout: string; stderr: string; timedOut: boolean; exitCode: number | null }> {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const child = spawn(exePath, [], {
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill();
      } catch {
        // ignore
      }
    }, timeoutMs);

    if (child.stdin) {
      child.stdin.write(input);
      child.stdin.end();
    }

    if (child.stdout) {
      child.stdout.on('data', (data) => {
        stdout += data.toString();
      });
    }

    if (child.stderr) {
      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });
    }

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, timedOut, exitCode: code });
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ stdout, stderr: err.message, timedOut: false, exitCode: -1 });
    });
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, testCases = [] }: { code: string; testCases: TestCase[] } = body;

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    }

    const uniqueId = `codrillion_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const tempDir = path.join(os.tmpdir(), uniqueId);
    await fs.mkdir(tempDir, { recursive: true });

    const sourcePath = path.join(tempDir, 'solution.c');
    const exePath = path.join(tempDir, process.platform === 'win32' ? 'solution.exe' : 'solution');

    await fs.writeFile(sourcePath, code, 'utf-8');

    let compilerOutput = '';
    let compiled = false;

    try {
      const compileCmd = `gcc -O2 -Wall "${sourcePath}" -o "${exePath}"`;
      const { stderr } = await execPromise(compileCmd, { timeout: 6000 });
      compilerOutput = stderr || 'Compilation successful.';
      compiled = true;
    } catch (compileErr: any) {
      compilerOutput = compileErr.stderr || compileErr.message || 'Compilation failed';
      compiled = false;
    }

    if (!compiled) {
      // Clean up temp dir
      try {
        await fs.rm(tempDir, { recursive: true, force: true });
      } catch {}

      const result: CompileExecutionResult = {
        success: false,
        compiled: false,
        compilerOutput,
        testCaseResults: [],
        passedTests: 0,
        totalTests: testCases.length,
      };
      return NextResponse.json(result);
    }

    // Run each testcase
    const testCaseResults: TestCaseResult[] = [];
    let passedTests = 0;

    for (const tc of testCases) {
      const runResult = await runExecutableWithInput(exePath, tc.input || '');
      const actualNormalized = normalizeOutput(runResult.stdout);
      const expectedNormalized = normalizeOutput(tc.expectedOutput || '');

      let passed = actualNormalized === expectedNormalized;
      let errorDesc: string | undefined = undefined;

      if (runResult.timedOut) {
        passed = false;
        errorDesc = 'Time Limit Exceeded (> 4 seconds)';
      } else if (runResult.exitCode !== 0) {
        passed = false;
        errorDesc = `Process exited with error code ${runResult.exitCode}${runResult.stderr ? ': ' + runResult.stderr : ''}`;
      }

      if (passed) passedTests++;

      testCaseResults.push({
        description: tc.description,
        passed,
        actualOutput: actualNormalized,
        expectedOutput: expectedNormalized,
        error: errorDesc,
      });
    }

    // Clean up
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch {}

    const result: CompileExecutionResult = {
      success: passedTests === testCases.length && testCases.length > 0,
      compiled: true,
      compilerOutput,
      testCaseResults,
      passedTests,
      totalTests: testCases.length,
    };

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Compilation endpoint error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
