/* eslint-disable react/prop-types */
import { useState } from "react";
// Prop types removed to avoid requiring the `prop-types` package in this project.
import { Settings, AlertCircle } from "lucide-react";
import { PRESET_PRIMES, validateParameters } from "../../utils/dh";

export default function ParameterControls({ onParametersChange, disabled }) {
  const [usePreset, setUsePreset] = useState(true);
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [customP, setCustomP] = useState("23");
  const [customG, setCustomG] = useState("5");
  const [error, setError] = useState("");
  const [clicked, setClicked] = useState(false);

  const handlePresetChange = (index) => {
    setSelectedPreset(index);
    const preset = PRESET_PRIMES[index];
    onParametersChange(preset.value, preset.g);
    setError("");
  };

  const handleCustomSubmit = () => {
    // basic sanitization
    const pStr = String(customP).trim();
    const gStr = String(customG).trim();

    if (!pStr || !gStr) {
      setError("Prime and generator are required");
      return;
    }

    // only allow decimal integer input (no decimals, no extra chars)
    const intRE = /^\d+$/;
    if (!intRE.test(pStr) || !intRE.test(gStr)) {
      setError("Please enter whole numbers only");
      return;
    }

    try {
      const p = BigInt(pStr);
      const g = BigInt(gStr);
      const validation = validateParameters(p, g);

      if (!validation.valid) {
        setError(validation.message);
        return;
      }

      // visual feedback: briefly blur the Apply button so users know it was clicked
      setClicked(true);
      setTimeout(() => setClicked(false), 300);

      onParametersChange(p, g);
      setError("");
    } catch (err) {
      console.error(err);
      setError(
        "Invalid number format or unsupported number size in this browser"
      );
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Parameters
        </h2>
      </div>

      <div className="space-y-4">
        <div className="flex gap-4">
          <button
            onClick={() => setUsePreset(true)}
            disabled={disabled}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              usePreset
                ? "bg-blue-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            } ${
              disabled ? "opacity-50 cursor-not-allowed" : "hover:opacity-90"
            }`}
            aria-label="Use preset parameters"
          >
            Presets
          </button>
          <button
            onClick={() => setUsePreset(false)}
            disabled={disabled}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              !usePreset
                ? "bg-blue-600 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            } ${
              disabled ? "opacity-50 cursor-not-allowed" : "hover:opacity-90"
            }`}
            aria-label="Use custom parameters"
          >
            Custom
          </button>
        </div>

        {usePreset ? (
          <div className="space-y-2">
            <label
              htmlFor="preset-select"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Select Prime
            </label>
            <select
              id="preset-select"
              value={selectedPreset}
              onChange={(e) => handlePresetChange(Number(e.target.value))}
              disabled={disabled}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Select preset prime number"
            >
              {PRESET_PRIMES.map((preset, idx) => (
                <option key={preset.value.toString()} value={idx}>
                  {preset.label} (p={preset.value.toString()}, g=
                  {preset.g.toString()})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label
                htmlFor="custom-p"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Prime (p)
              </label>
              <input
                id="custom-p"
                type="text"
                value={customP}
                onChange={(e) => setCustomP(e.target.value)}
                disabled={disabled}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter prime number"
                aria-label="Enter prime number p"
              />
            </div>
            <div>
              <label
                htmlFor="custom-g"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Generator (g)
              </label>
              <input
                id="custom-g"
                type="text"
                value={customG}
                onChange={(e) => setCustomG(e.target.value)}
                disabled={disabled}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder="Enter generator"
                aria-label="Enter generator g"
              />
            </div>
            <button
              onClick={handleCustomSubmit}
              disabled={disabled}
              className={`w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-150 ${
                clicked ? "blur-sm scale-95" : ""
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              aria-label="Apply custom parameters"
            >
              Apply
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Prop types removed to avoid requiring the `prop-types` package in this project.
