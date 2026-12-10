import { ZodSchema } from 'zod';

/**
 * Strips markdown code blocks and surrounding whitespace/chatter
 */
export function cleanJsonString(raw: string): string {
  if (!raw) return '';
  let str = raw.trim();

  // Strip markdown code fences ```json ... ``` or ``` ... ```
  str = str.replace(/^```(?:json)?\s*/i, '');
  str = str.replace(/\s*```$/i, '');
  str = str.trim();

  // Find the first '{' or '['
  const firstCurly = str.indexOf('{');
  const firstBracket = str.indexOf('[');
  let startIndex = -1;

  if (firstCurly !== -1 && firstBracket !== -1) {
    startIndex = Math.min(firstCurly, firstBracket);
  } else if (firstCurly !== -1) {
    startIndex = firstCurly;
  } else if (firstBracket !== -1) {
    startIndex = firstBracket;
  }

  if (startIndex === -1) return str;

  // Check if string contains trailing non-JSON chatter after the last brace
  const lastCurly = str.lastIndexOf('}');
  const lastBracket = str.lastIndexOf(']');
  const lastDelim = Math.max(lastCurly, lastBracket);

  if (lastDelim !== -1 && lastDelim >= startIndex) {
    const after = str.substring(lastDelim + 1).trim();
    // If the substring after lastDelim has unclosed JSON tokens (like { or [ or key: or quotes),
    // it indicates a truncated JSON payload, so keep it for repair
    if (after.includes('{') || after.includes('[') || after.includes(':') || after.includes('"')) {
      return str.substring(startIndex);
    }
    return str.substring(startIndex, lastDelim + 1);
  }

  return str.substring(startIndex);
}

/**
 * Performs heuristic repairs on common LLM JSON syntax errors:
 * - Trailing commas before } or ]
 * - Missing quotes around keys
 * - Broken or unclosed braces/brackets (via LIFO token stack)
 */
export function repairJson(raw: string): string {
  let cleaned = cleanJsonString(raw);

  // 1. Remove trailing commas before closing braces/brackets
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');

  // 2. Try parsing directly
  try {
    JSON.parse(cleaned);
    return cleaned;
  } catch {
    // Continue repairing
  }

  // 3. Fix unquoted keys if any (e.g. { title: "foo" } -> { "title": "foo" })
  cleaned = cleaned.replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":');

  // 4. Balance braces and brackets using a LIFO stack
  const stack: ('{' | '[')[] = [];
  let inString = false;
  let escape = false;

  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    if (char === '\\' && inString) {
      escape = !escape;
      continue;
    }
    if (char === '"' && !escape) {
      inString = !inString;
    }
    if (!inString) {
      if (char === '{') {
        stack.push('{');
      } else if (char === '}') {
        if (stack.length > 0 && stack[stack.length - 1] === '{') {
          stack.pop();
        }
      } else if (char === '[') {
        stack.push('[');
      } else if (char === ']') {
        if (stack.length > 0 && stack[stack.length - 1] === '[') {
          stack.pop();
        }
      }
    }
    escape = false;
  }

  // If we ended inside a string literal, close it
  if (inString) {
    cleaned += '"';
  }

  // Close open brackets and braces in proper reverse order (LIFO)
  while (stack.length > 0) {
    const token = stack.pop();
    if (token === '{') {
      cleaned += '}';
    } else if (token === '[') {
      cleaned += ']';
    }
  }

  // Re-clean any trailing commas that might have been adjacent to newly closed tokens
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');

  return cleaned;
}

/**
 * Parses and validates JSON string with schema, attempting repair if initial parse fails.
 */
export function parseAndValidateJson<T>(raw: string, schema: ZodSchema<T>): {
  success: boolean;
  data?: T;
  error?: string;
  cleanedText?: string;
} {
  const cleaned = cleanJsonString(raw);
  let parsedObject: any;

  // Attempt 1: Direct parse
  try {
    parsedObject = JSON.parse(cleaned);
  } catch (err1) {
    // Attempt 2: Repaired parse
    try {
      const repaired = repairJson(cleaned);
      parsedObject = JSON.parse(repaired);
    } catch (err2: any) {
      return {
        success: false,
        error: `JSON parse failed: ${err2.message || 'Invalid syntax'}`,
        cleanedText: cleaned,
      };
    }
  }

  // Attempt 3: Schema validation
  const validationResult = schema.safeParse(parsedObject);
  if (validationResult.success) {
    return {
      success: true,
      data: validationResult.data,
      cleanedText: cleaned,
    };
  } else {
    const issueSummary = validationResult.error.issues
      .map((i) => `${i.path.join('.') || 'root'}: ${i.message}`)
      .slice(0, 3)
      .join('; ');
    return {
      success: false,
      error: `Schema validation failed: ${issueSummary}`,
      cleanedText: cleaned,
    };
  }
}
