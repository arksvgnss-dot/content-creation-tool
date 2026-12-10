import { describe, it, expect } from 'vitest';
import { encryptApiKey, decryptApiKey } from '../utils/crypto';

describe('Crypto Utility', () => {
  it('encrypts and decrypts sensitive string successfully', async () => {
    const rawKey = 'sk-ant-api03-test-secret-key-12345';
    const encrypted = await encryptApiKey(rawKey);

    expect(encrypted).not.toBe(rawKey);
    expect(encrypted.startsWith('cct_enc_v1:')).toBe(true);

    const decrypted = await decryptApiKey(encrypted);
    expect(decrypted).toBe(rawKey);
  });

  it('handles empty strings gracefully', async () => {
    const encrypted = await encryptApiKey('');
    expect(encrypted).toBe('');

    const decrypted = await decryptApiKey('');
    expect(decrypted).toBe('');
  });

  it('returns plaintext if previously unencrypted', async () => {
    const plaintext = 'sk-legacy-unencrypted-key';
    const decrypted = await decryptApiKey(plaintext);
    expect(decrypted).toBe(plaintext);
  });
});
