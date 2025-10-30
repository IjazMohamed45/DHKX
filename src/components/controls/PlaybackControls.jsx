import { Play, Pause, SkipForward, RotateCcw, Shield, ShieldOff } from 'lucide-react';

export default function PlaybackControls({
  isPlaying,
  currentStep,
  totalSteps,
  mitmEnabled,
  onPlay,
  onPause,
  onStep,
  onReset,
  onToggleMitm,
  disabled,
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Playback
        </h2>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          Step {currentStep} / {totalSteps}
        </span>
      </div>

      <div className="space-y-4">
        <div className="flex gap-2">
          {!isPlaying ? (
            <button
              onClick={onPlay}
              disabled={disabled || currentStep >= totalSteps}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Play animation"
            >
              <Play className="w-4 h-4" />
              Play
            </button>
          ) : (
            <button
              onClick={onPause}
              className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
              aria-label="Pause animation"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
          )}

          <button
            onClick={onStep}
            disabled={disabled || currentStep >= totalSteps || isPlaying}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Step forward"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            onClick={onReset}
            disabled={disabled || (currentStep === 0 && !isPlaying)}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Reset animation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            role="progressbar"
            aria-valuenow={currentStep}
            aria-valuemin={0}
            aria-valuemax={totalSteps}
          />
        </div>

        <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onToggleMitm}
            disabled={disabled}
            className={`w-full px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
              mitmEnabled
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            aria-label={mitmEnabled ? 'Disable MITM attack simulation' : 'Enable MITM attack simulation'}
          >
            {mitmEnabled ? (
              <>
                <ShieldOff className="w-4 h-4" />
                MITM Attack Active
              </>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                Enable MITM Attack
              </>
            )}
          </button>
          {mitmEnabled && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-2 text-center">
              Attacker will intercept and modify public keys
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
