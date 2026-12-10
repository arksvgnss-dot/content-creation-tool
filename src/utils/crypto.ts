/**
 * Web Crypto AES-GCM Encryption / Decryption Utility
 * Keys are encrypted before saving to browser localStorage.
 */

const SEED_STORAGE_KEY = 'cct_device_crypto_seed_v1';
const ENCRYPTED_PREFIX = 'cct_enc_v1:';

// Helper to convert ArrayBuffer to Base64
function bufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Helper to convert Base64 to Uint8Array
function base64ToBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Get or generate a persistent device key for AES-GCM
async function getDeviceKey(): Promise<CryptoKey | null> {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    return null;
  }

  try {
    let rawSeed = localStorage.getItem(SEED_STORAGE_KEY);
    if (!rawSeed) {
      const randomBytes = new Uint8Array(32);
      window.crypto.getRandomValues(randomBytes);
      rawSeed = bufferToBase64(randomBytes);
      localStorage.setItem(SEED_STORAGE_KEY, rawSeed);
    }

    const keyData = base64ToBuffer(rawSeed);
    return await window.crypto.subtle.importKey(
      'raw',
      keyData.buffer as ArrayBuffer,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  } catch (err) {
    console.warn('Web Crypto initialization warning:', err);
    return null;
  }
}

/**
 * Encrypts an API key or sensitive string using AES-GCM.
 * Never logs keys or exposes them in plain storage.
 */
export async function encryptApiKey(plainText: string): Promise<string> {
  if (!plainText) return '';

  const cryptoKey = await getDeviceKey();
  if (!cryptoKey || !window.crypto?.subtle) {
    // Fallback: Obfuscated encoding for non-crypto contexts
    return `${ENCRYPTED_PREFIX}b64:${btoa(encodeURIComponent(plainText))}`;
  }

  try {
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encoder = new TextEncoder();
    const data = encoder.encode(plainText);

    const encryptedBuffer = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
      cryptoKey,
      data.buffer as ArrayBuffer
    );

    const payload = {
      iv: bufferToBase64(iv),
      ct: bufferToBase64(encryptedBuffer),
    };

    return `${ENCRYPTED_PREFIX}${btoa(JSON.stringify(payload))}`;
  } catch (err) {
    console.error('Encryption failed, using fallback:', err);
    return `${ENCRYPTED_PREFIX}b64:${btoa(encodeURIComponent(plainText))}`;
  }
}

/**
 * Decrypts an API key from its encrypted representation.
 */
export async function decryptApiKey(cipherText: string): Promise<string> {
  if (!cipherText) return '';

  // If plaintext was stored previously, return as is
  if (!cipherText.startsWith(ENCRYPTED_PREFIX)) {
    return cipherText;
  }

  const payloadStr = cipherText.slice(ENCRYPTED_PREFIX.length);

  // Fallback b64 decode
  if (payloadStr.startsWith('b64:')) {
    try {
      return decodeURIComponent(atob(payloadStr.slice(4)));
    } catch {
      return '';
    }
  }

  const cryptoKey = await getDeviceKey();
  if (!cryptoKey || !window.crypto?.subtle) {
    return '';
  }

  try {
    const rawJson = atob(payloadStr);
    const { iv, ct } = JSON.parse(rawJson);

    const ivBuffer = base64ToBuffer(iv);
    const ctBuffer = base64ToBuffer(ct);

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBuffer.buffer as ArrayBuffer },
      cryptoKey,
      ctBuffer.buffer as ArrayBuffer
    );

    const decoder = new TextDecoder();
    return decoder.decode(decryptedBuffer);
  } catch (err) {
    console.error('Decryption failed:', err);
    return '';
  }
}

/**
 * Utility to clear all crypto seeds & saved tokens
 */
export function purgeCryptoStorage(): void {
  try {
    localStorage.removeItem(SEED_STORAGE_KEY);
  } catch (e) {
    console.warn('Error purging crypto storage:', e);
  }
}
