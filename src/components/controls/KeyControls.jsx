import { useState } from 'react';
import { Key, Shuffle, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { generatePrivateKey } from '../../utils/dh';

export default function KeyControls({ onKeysGenerated, disabled }) {
  const [useRandom, setUseRandom] = useState(true);
  const [alicePrivate, setAlicePrivate] = useState('');
  const [bobPrivate, setBobPrivate] = useState('');
  const [showPrivateKeys, setShowPrivateKeys] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  const handleGenerate = () => {
    if (useRandom) {
      const aliceKey = generatePrivateKey(32);
      const bobKey = generatePrivateKey(32);
      onKeysGenerated(aliceKey, bobKey);
    } else {
      try {
        const aliceKey = BigInt(alicePrivate || '6');
        const bobKey = BigInt(bobPrivate || '15');
        onKeysGenerated(aliceKey, bobKey);
      } catch (err) {
        alert('Invalid private key format');
      }
    }
  };

  const handleToggleShowKeys = () => {
    if (!showPrivateKeys) {
      setShowWarning(true);
    }
    setShowPrivateKeys(!showPrivateKeys);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Key className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Private Keys
        </h2>
      </div>

      {showWarning && (
        <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
              Security Warning
            </p>
            <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
              Private keys should never be revealed in real applications. This is for educational purposes only.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex gap-4">
          <button
            onClick={() => setUseRandom(true)}
            disabled={disabled}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              useRandom
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}`}
            aria-label="Generate random private keys"
          >
            Random
          </button>
          <button
            onClick={() => setUseRandom(false)}
            disabled={disabled}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              !useRandom
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}`}
            aria-label="Enter custom private keys"
          >
            Custom
          </button>
        </div>

        {!useRandom && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Alice's Private Key
              </label>
              <input
                type={showPrivateKeys ? 'text' : 'password'}
                value={alicePrivate}
                onChange={(e) => setAlicePrivate(e.target.value)}
                disabled={disabled}
                placeholder="Enter Alice's private key"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Alice's private key input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Bob's Private Key
              </label>
              <input
                type={showPrivateKeys ? 'text' : 'password'}
                value={bobPrivate}
                onChange={(e) => setBobPrivate(e.target.value)}
                disabled={disabled}
                placeholder="Enter Bob's private key"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Bob's private key input"
              />
            </div>
            <button
              onClick={handleToggleShowKeys}
              className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              aria-label={showPrivateKeys ? 'Hide private keys' : 'Show private keys'}
            >
              {showPrivateKeys ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  Hide Keys
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Show Keys
                </>
              )}
            </button>
          </div>
        )}

        <button
          onClick={handleGenerate}
          disabled={disabled}
          className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Generate keys"
        >
          <Shuffle className="w-4 h-4" />
          Generate Keys
        </button>
      </div>
    </div>
  );
}
