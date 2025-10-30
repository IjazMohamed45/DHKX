import { useState } from 'react';
import { Network, ChevronDown, ChevronUp } from 'lucide-react';
import { toHex, toBase64 } from '../../utils/dh';

export default function PacketInspector({ packets }) {
  const [expanded, setExpanded] = useState(true);
  const [formatMode, setFormatMode] = useState('decimal');

  const formatValue = (value) => {
    switch (formatMode) {
      case 'hex':
        return toHex(value);
      case 'base64':
        return toBase64(value);
      default:
        return value.toString();
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <div
        className="flex items-center justify-between p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
        role="button"
        aria-expanded={expanded}
        aria-label="Toggle packet inspector"
      >
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Packet Inspector
          </h2>
          <span className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full">
            {packets.length} packets
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-500" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-500" />
        )}
      </div>

      {expanded && (
        <div className="p-4 pt-0">
          <div className="flex gap-2 mb-4">
            {['decimal', 'hex', 'base64'].map((mode) => (
              <button
                key={mode}
                onClick={() => setFormatMode(mode)}
                className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors ${
                  formatMode === mode
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
                aria-label={`Format as ${mode}`}
              >
                {mode.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto">
            {packets.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
                No packets transmitted yet
              </p>
            ) : (
              packets.map((packet, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          packet.intercepted ? 'bg-red-500' : 'bg-green-500'
                        }`}
                      />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {packet.from} → {packet.to}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(packet.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Public Key:
                    </p>
                    <p className="font-mono text-xs text-gray-900 dark:text-gray-100 break-all bg-white dark:bg-gray-800 p-2 rounded">
                      {formatValue(packet.value)}
                    </p>
                    {packet.intercepted && (
                      <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                        ⚠ Intercepted by attacker
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
