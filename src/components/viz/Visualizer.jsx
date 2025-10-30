import { useState, useEffect } from 'react';
import { User, CircleUser as UserCircle, Shield } from 'lucide-react';

export default function Visualizer({ step, p, g, alicePublic, bobPublic, sharedSecret, mitmEnabled, attackerPublic }) {
  const [animatingPacket, setAnimatingPacket] = useState(null);

  useEffect(() => {
    if (step === 2) {
      setAnimatingPacket('alice-to-bob');
      const timer = setTimeout(() => setAnimatingPacket(null), 1000);
      return () => clearTimeout(timer);
    } else if (step === 3) {
      setAnimatingPacket('bob-to-alice');
      const timer = setTimeout(() => setAnimatingPacket(null), 1000);
      return () => clearTimeout(timer);
    }
  }, [step]);

  const getStepDescription = () => {
    switch (step) {
      case 0:
        return 'Initialize parameters: p and g are public';
      case 1:
        return 'Alice and Bob generate private keys';
      case 2:
        return mitmEnabled
          ? 'Alice sends public key → Attacker intercepts'
          : 'Alice sends her public key to Bob';
      case 3:
        return mitmEnabled
          ? 'Bob sends public key → Attacker intercepts'
          : 'Bob sends his public key to Alice';
      case 4:
        return mitmEnabled
          ? 'Both compute shared secrets (different values!)'
          : 'Both compute the same shared secret';
      default:
        return '';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Key Exchange Visualization
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">{getStepDescription()}</p>
      </div>

      <svg
        viewBox="0 0 800 400"
        className="w-full h-auto"
        role="img"
        aria-label="Diffie-Hellman key exchange visualization"
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
          </marker>
          <marker
            id="arrowhead-red"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 10 3, 0 6" fill="#ef4444" />
          </marker>
        </defs>

        <g id="alice">
          <circle
            cx="150"
            cy="200"
            r="60"
            fill="#3b82f6"
            opacity="0.2"
            className="transition-all duration-300"
          />
          <circle cx="150" cy="200" r="50" fill="#3b82f6" />
          <text
            x="150"
            y="210"
            textAnchor="middle"
            fill="white"
            fontSize="20"
            fontWeight="bold"
          >
            Alice
          </text>
          {step >= 1 && (
            <text
              x="150"
              y="290"
              textAnchor="middle"
              fill="#1f2937"
              fontSize="14"
              className="dark:fill-gray-300"
            >
              Private: {step >= 1 ? '●●●●' : ''}
            </text>
          )}
          {step >= 2 && (
            <text
              x="150"
              y="310"
              textAnchor="middle"
              fill="#1f2937"
              fontSize="12"
              className="dark:fill-gray-400"
            >
              Public: {alicePublic?.toString().substring(0, 8)}...
            </text>
          )}
        </g>

        {mitmEnabled && (
          <g id="attacker">
            <circle
              cx="400"
              cy="200"
              r="60"
              fill="#ef4444"
              opacity="0.2"
              className="transition-all duration-300"
            />
            <circle cx="400" cy="200" r="50" fill="#ef4444" />
            <text
              x="400"
              y="210"
              textAnchor="middle"
              fill="white"
              fontSize="18"
              fontWeight="bold"
            >
              Attacker
            </text>
            {step >= 2 && (
              <text
                x="400"
                y="290"
                textAnchor="middle"
                fill="#1f2937"
                fontSize="12"
                className="dark:fill-gray-400"
              >
                Public: {attackerPublic?.toString().substring(0, 8)}...
              </text>
            )}
          </g>
        )}

        <g id="bob">
          <circle
            cx="650"
            cy="200"
            r="60"
            fill="#10b981"
            opacity="0.2"
            className="transition-all duration-300"
          />
          <circle cx="650" cy="200" r="50" fill="#10b981" />
          <text
            x="650"
            y="210"
            textAnchor="middle"
            fill="white"
            fontSize="20"
            fontWeight="bold"
          >
            Bob
          </text>
          {step >= 1 && (
            <text
              x="650"
              y="290"
              textAnchor="middle"
              fill="#1f2937"
              fontSize="14"
              className="dark:fill-gray-300"
            >
              Private: {step >= 1 ? '●●●●' : ''}
            </text>
          )}
          {step >= 3 && (
            <text
              x="650"
              y="310"
              textAnchor="middle"
              fill="#1f2937"
              fontSize="12"
              className="dark:fill-gray-400"
            >
              Public: {bobPublic?.toString().substring(0, 8)}...
            </text>
          )}
        </g>

        {step >= 2 && (
          <g id="alice-to-bob-arrow">
            <line
              x1={mitmEnabled ? 210 : 210}
              y1="180"
              x2={mitmEnabled ? 340 : 590}
              y2="180"
              stroke={mitmEnabled ? '#ef4444' : '#3b82f6'}
              strokeWidth="3"
              markerEnd={mitmEnabled ? 'url(#arrowhead-red)' : 'url(#arrowhead)'}
              className={animatingPacket === 'alice-to-bob' ? 'animate-pulse' : ''}
            />
            <text
              x={mitmEnabled ? 275 : 400}
              y="170"
              textAnchor="middle"
              fill={mitmEnabled ? '#ef4444' : '#3b82f6'}
              fontSize="12"
            >
              A → {mitmEnabled ? 'Eve' : 'B'}
            </text>
          </g>
        )}

        {step >= 3 && mitmEnabled && (
          <g id="attacker-to-bob-arrow">
            <line
              x1="460"
              y1="180"
              x2="590"
              y2="180"
              stroke="#ef4444"
              strokeWidth="3"
              markerEnd="url(#arrowhead-red)"
            />
            <text x="525" y="170" textAnchor="middle" fill="#ef4444" fontSize="12">
              Eve → B
            </text>
          </g>
        )}

        {step >= 3 && (
          <g id="bob-to-alice-arrow">
            <line
              x1={mitmEnabled ? 590 : 590}
              y1="220"
              x2={mitmEnabled ? 460 : 210}
              y2="220"
              stroke={mitmEnabled ? '#ef4444' : '#10b981'}
              strokeWidth="3"
              markerEnd={mitmEnabled ? 'url(#arrowhead-red)' : 'url(#arrowhead)'}
              className={animatingPacket === 'bob-to-alice' ? 'animate-pulse' : ''}
            />
            <text
              x={mitmEnabled ? 525 : 400}
              y="240"
              textAnchor="middle"
              fill={mitmEnabled ? '#ef4444' : '#10b981'}
              fontSize="12"
            >
              B → {mitmEnabled ? 'Eve' : 'A'}
            </text>
          </g>
        )}

        {step >= 3 && mitmEnabled && (
          <g id="attacker-to-alice-arrow">
            <line
              x1="340"
              y1="220"
              x2="210"
              y2="220"
              stroke="#ef4444"
              strokeWidth="3"
              markerEnd="url(#arrowhead-red)"
            />
            <text x="275" y="240" textAnchor="middle" fill="#ef4444" fontSize="12">
              Eve → A
            </text>
          </g>
        )}

        {step >= 4 && (
          <>
            <rect
              x="100"
              y="340"
              width="100"
              height="40"
              rx="5"
              fill={mitmEnabled ? '#fbbf24' : '#22c55e'}
              opacity="0.8"
            />
            <text
              x="150"
              y="365"
              textAnchor="middle"
              fill="white"
              fontSize="12"
              fontWeight="bold"
            >
              Secret
            </text>

            <rect
              x="600"
              y="340"
              width="100"
              height="40"
              rx="5"
              fill={mitmEnabled ? '#fbbf24' : '#22c55e'}
              opacity="0.8"
            />
            <text
              x="650"
              y="365"
              textAnchor="middle"
              fill="white"
              fontSize="12"
              fontWeight="bold"
            >
              Secret
            </text>
          </>
        )}
      </svg>

      {step >= 4 && (
        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            Computed Shared Secret
          </h3>
          {mitmEnabled ? (
            <div className="space-y-2">
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                WARNING: Secrets do not match!
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                The attacker has intercepted the exchange. Alice and Bob have computed different secrets.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                Success! Both parties share the same secret.
              </p>
              <p className="font-mono text-xs text-gray-700 dark:text-gray-300 break-all">
                {sharedSecret?.toString()}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
