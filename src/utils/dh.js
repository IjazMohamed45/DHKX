export function modPow(base, exponent, modulus) {
  if (modulus === 1n) return 0n;

  let result = 1n;
  base = base % modulus;

  while (exponent > 0n) {
    if (exponent % 2n === 1n) {
      result = (result * base) % modulus;
    }
    exponent = exponent >> 1n;
    base = (base * base) % modulus;
  }

  return result;
}

export function generatePrivateKey(bitLength = 256) {
  const bytes = new Uint8Array(Math.ceil(bitLength / 8));
  crypto.getRandomValues(bytes);

  let result = 0n;
  for (let i = 0; i < bytes.length; i++) {
    result = (result << 8n) | BigInt(bytes[i]);
  }

  return result;
}

export function generatePublicKey(g, privateKey, p) {
  return modPow(BigInt(g), BigInt(privateKey), BigInt(p));
}

export function computeSharedSecret(publicKey, privateKey, p) {
  return modPow(BigInt(publicKey), BigInt(privateKey), BigInt(p));
}

export function isPrime(n) {
  if (n <= 1n) return false;
  if (n <= 3n) return true;
  if (n % 2n === 0n || n % 3n === 0n) return false;

  let i = 5n;
  while (i * i <= n) {
    if (n % i === 0n || n % (i + 2n) === 0n) return false;
    i += 6n;
  }
  return true;
}

export function toHex(value) {
  return BigInt(value).toString(16).toUpperCase();
}

export function toBase64(value) {
  const hex = toHex(value);
  const paddedHex = hex.length % 2 ? "0" + hex : hex;
  const bytes = [];
  for (let i = 0; i < paddedHex.length; i += 2) {
    bytes.push(parseInt(paddedHex.substr(i, 2), 16));
  }
  return btoa(String.fromCharCode.apply(null, bytes));
}

export function fromHex(hexString) {
  return BigInt("0x" + hexString);
}

export const PRESET_PRIMES = [
  { label: "Small (23)", value: 23n, g: 5n },
  { label: "Medium (997)", value: 997n, g: 7n },
  { label: "Large (7919)", value: 7919n, g: 3n },
  { label: "Very Large (65537)", value: 65537n, g: 3n },
];

// return array of unique prime factors of n (n should be >= 2)
function primeFactors(n) {
  const factors = new Set();
  let num = n;

  // remove factors of 2
  while (num % 2n === 0n) {
    factors.add(2n);
    num /= 2n;
  }

  let f = 3n;
  while (f * f <= num) {
    while (num % f === 0n) {
      factors.add(f);
      num /= f;
    }
    f += 2n;
  }

  if (num > 1n) {
    factors.add(num);
  }

  return Array.from(factors);
}

export function validateParameters(p, g) {
  const pBig = BigInt(p);
  const gBig = BigInt(g);

  if (pBig <= 1n) return { valid: false, message: "p must be greater than 1" };

  // p must be prime
  if (!isPrime(pBig))
    return { valid: false, message: "p must be a prime number" };

  if (gBig <= 1n || gBig >= pBig)
    return { valid: false, message: "g must be between 2 and p-1" };

  // Check whether g is a primitive root modulo p
  // For each prime factor r of p-1, g^((p-1)/r) mod p should NOT be 1
  const phi = pBig - 1n;
  const factors = primeFactors(phi);

  for (const r of factors) {
    const exp = phi / r;
    if (modPow(gBig, exp, pBig) === 1n) {
      return {
        valid: false,
        message:
          "g is not a primitive root modulo p. Please choose a different g.",
      };
    }
  }

  return { valid: true };
}
