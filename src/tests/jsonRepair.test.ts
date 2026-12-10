import { describe, it, expect } from 'vitest';
import { cleanJsonString, repairJson, parseAndValidateJson } from '../utils/jsonRepair';
import { z } from 'zod';

describe('JSON Repair Utility', () => {
  it('strips markdown code fences', () => {
    const raw = '```json\n{"hello": "world"}\n```';
    expect(cleanJsonString(raw)).toBe('{"hello": "world"}');

    const rawNoLang = '```\n{"foo": 123}\n```';
    expect(cleanJsonString(rawNoLang)).toBe('{"foo": 123}');
  });

  it('removes trailing commas before closing braces and brackets', () => {
    const badJson = '{"a": 1, "b": [1, 2, ], }';
    const fixed = repairJson(badJson);
    const parsed = JSON.parse(fixed);
    expect(parsed).toEqual({ a: 1, b: [1, 2] });
  });

  it('balances unclosed brackets and braces', () => {
    const truncated = '{"items": [{"name": "item1"}, {"name": "item2"';
    const fixed = repairJson(truncated);
    const parsed = JSON.parse(fixed);
    expect(parsed.items).toHaveLength(2);
    expect(parsed.items[0].name).toBe('item1');
  });

  it('validates against a zod schema successfully', () => {
    const schema = z.object({
      name: z.string(),
      score: z.number().min(0).max(100),
    });

    const validJson = '```json\n{"name": "Content Test", "score": 95}\n```';
    const result = parseAndValidateJson(validJson, schema);

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ name: 'Content Test', score: 95 });
  });

  it('returns descriptive error on schema validation failure', () => {
    const schema = z.object({
      name: z.string(),
      score: z.number().min(0).max(100),
    });

    const invalidScore = '{"name": "Bad Score", "score": 150}';
    const result = parseAndValidateJson(invalidScore, schema);

    expect(result.success).toBe(false);
    expect(result.error).toContain('score');
  });
});
