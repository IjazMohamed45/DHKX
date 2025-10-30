import { describe, it, expect } from 'vitest';
import { modPow, generatePublicKey, computeSharedSecret, validateParameters, isPrime } from '../dh';

describe('Diffie-Hellman Utilities', () => {
  describe('modPow', () => {
    it('should correctly compute modular exponentiation', () => {
      expect(modPow(5n, 6n, 23n)).toBe(8n);
      expect(modPow(5n, 15n, 23n)).toBe(19n);
      expect(modPow(8n, 15n, 23n)).toBe(2n);
      expect(modPow(19n, 6n, 23n)).toBe(2n);
    });

    it('should handle edge cases', () => {
      expect(modPow(0n, 5n, 23n)).toBe(0n);
      expect(modPow(5n, 0n, 23n)).toBe(1n);
      expect(modPow(1n, 100n, 23n)).toBe(1n);
    });

    it('should work with large numbers', () => {
      const result = modPow(2n, 1000n, 997n);
      expect(result).toBeGreaterThan(0n);
      expect(result).toBeLessThan(997n);
    });
  });

  describe('generatePublicKey', () => {
    it('should generate correct public keys', () => {
      expect(generatePublicKey(5n, 6n, 23n)).toBe(8n);
      expect(generatePublicKey(5n, 15n, 23n)).toBe(19n);
    });
  });

  describe('computeSharedSecret', () => {
    it('should compute matching shared secrets', () => {
      const p = 23n;
      const g = 5n;
      const alicePrivate = 6n;
      const bobPrivate = 15n;

      const alicePublic = generatePublicKey(g, alicePrivate, p);
      const bobPublic = generatePublicKey(g, bobPrivate, p);

      const aliceSecret = computeSharedSecret(bobPublic, alicePrivate, p);
      const bobSecret = computeSharedSecret(alicePublic, bobPrivate, p);

      expect(aliceSecret).toBe(bobSecret);
      expect(aliceSecret).toBe(2n);
    });

    it('should work with different parameter sets', () => {
      const p = 997n;
      const g = 7n;
      const alicePrivate = 123n;
      const bobPrivate = 456n;

      const alicePublic = generatePublicKey(g, alicePrivate, p);
      const bobPublic = generatePublicKey(g, bobPrivate, p);

      const aliceSecret = computeSharedSecret(bobPublic, alicePrivate, p);
      const bobSecret = computeSharedSecret(alicePublic, bobPrivate, p);

      expect(aliceSecret).toBe(bobSecret);
    });
  });

  describe('validateParameters', () => {
    it('should accept valid parameters', () => {
      const result = validateParameters(23n, 5n);
      expect(result.valid).toBe(true);
    });

    it('should reject p <= 1', () => {
      const result = validateParameters(1n, 5n);
      expect(result.valid).toBe(false);
      expect(result.message).toContain('p must be greater than 1');
    });

    it('should reject invalid g', () => {
      let result = validateParameters(23n, 1n);
      expect(result.valid).toBe(false);

      result = validateParameters(23n, 23n);
      expect(result.valid).toBe(false);

      result = validateParameters(23n, 24n);
      expect(result.valid).toBe(false);
    });
  });

  describe('isPrime', () => {
    it('should correctly identify primes', () => {
      expect(isPrime(2n)).toBe(true);
      expect(isPrime(3n)).toBe(true);
      expect(isPrime(5n)).toBe(true);
      expect(isPrime(7n)).toBe(true);
      expect(isPrime(23n)).toBe(true);
      expect(isPrime(997n)).toBe(true);
    });

    it('should correctly identify non-primes', () => {
      expect(isPrime(1n)).toBe(false);
      expect(isPrime(4n)).toBe(false);
      expect(isPrime(6n)).toBe(false);
      expect(isPrime(8n)).toBe(false);
      expect(isPrime(9n)).toBe(false);
      expect(isPrime(100n)).toBe(false);
    });
  });
});
