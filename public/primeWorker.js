self.onmessage = function(e) {
  const { type, data } = e.data;

  if (type === 'isPrime') {
    const result = isPrime(BigInt(data.n));
    self.postMessage({ type: 'isPrimeResult', result });
  } else if (type === 'generatePrime') {
    const prime = generatePrime(data.bitLength);
    self.postMessage({ type: 'generatePrimeResult', result: prime.toString() });
  }
};

function isPrime(n) {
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

function generatePrime(bitLength) {
  const maxAttempts = 10000;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const bytes = new Uint8Array(Math.ceil(bitLength / 8));
    crypto.getRandomValues(bytes);

    bytes[0] |= 0x80;
    bytes[bytes.length - 1] |= 0x01;

    let candidate = 0n;
    for (let i = 0; i < bytes.length; i++) {
      candidate = (candidate << 8n) | BigInt(bytes[i]);
    }

    if (isPrime(candidate)) {
      return candidate;
    }
  }

  return 2n;
}
