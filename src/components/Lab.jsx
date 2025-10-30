import { useState, useEffect, useCallback } from "react";
import { Download, Info } from "lucide-react";
import ParameterControls from "./controls/ParameterControls";
import KeyControls from "./controls/KeyControls";
import PlaybackControls from "./controls/PlaybackControls";
import Visualizer from "./viz/Visualizer";
import PacketInspector from "./inspector/PacketInspector";
import QuizPanel from "./exercises/QuizPanel";
import {
  PRESET_PRIMES,
  generatePublicKey,
  computeSharedSecret,
  generatePrivateKey,
} from "../utils/dh";
import {
  exportSessionJSON,
  exportSessionPDF,
  serializeForExport,
} from "../utils/export";

export default function Lab() {
  const [mode, setMode] = useState("tutorial");
  const [p, setP] = useState(PRESET_PRIMES[0].value);
  const [g, setG] = useState(PRESET_PRIMES[0].g);
  const [alicePrivate, setAlicePrivate] = useState(null);
  const [bobPrivate, setBobPrivate] = useState(null);
  const [alicePublic, setAlicePublic] = useState(null);
  const [bobPublic, setBobPublic] = useState(null);
  const [attackerPrivate, setAttackerPrivate] = useState(null);
  const [attackerPublic, setAttackerPublic] = useState(null);
  const [sharedSecret, setSharedSecret] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mitmEnabled, setMitmEnabled] = useState(false);
  const [packets, setPackets] = useState([]);

  const totalSteps = 5;

  const handleParametersChange = (newP, newG) => {
    setP(newP);
    setG(newG);
    handleReset();
  };

  const handleKeysGenerated = (aliceKey, bobKey) => {
    setAlicePrivate(aliceKey);
    setBobPrivate(bobKey);

    const alicePub = generatePublicKey(g, aliceKey, p);
    const bobPub = generatePublicKey(g, bobKey, p);

    setAlicePublic(alicePub);
    setBobPublic(bobPub);

    if (mitmEnabled) {
      const attackerKey = generatePrivateKey(32);
      setAttackerPrivate(attackerKey);
      setAttackerPublic(generatePublicKey(g, attackerKey, p));
    }

    setCurrentStep(1);
    setPackets([]);
  };

  const executeStep = useCallback(() => {
    if (currentStep === 1) {
      setCurrentStep(2);
    } else if (currentStep === 2) {
      const newPackets = [...packets];
      if (mitmEnabled) {
        newPackets.push({
          from: "Alice",
          to: "Attacker",
          value: alicePublic,
          timestamp: Date.now(),
          intercepted: true,
        });
      } else {
        newPackets.push({
          from: "Alice",
          to: "Bob",
          value: alicePublic,
          timestamp: Date.now(),
          intercepted: false,
        });
      }
      setPackets(newPackets);
      setCurrentStep(3);
    } else if (currentStep === 3) {
      const newPackets = [...packets];
      if (mitmEnabled) {
        newPackets.push({
          from: "Bob",
          to: "Attacker",
          value: bobPublic,
          timestamp: Date.now(),
          intercepted: true,
        });
      } else {
        newPackets.push({
          from: "Bob",
          to: "Alice",
          value: bobPublic,
          timestamp: Date.now(),
          intercepted: false,
        });
      }
      setPackets(newPackets);
      setCurrentStep(4);
    } else if (currentStep === 4) {
      let secret;
      if (mitmEnabled) {
        secret = computeSharedSecret(attackerPublic, alicePrivate, p);
      } else {
        secret = computeSharedSecret(bobPublic, alicePrivate, p);
      }
      setSharedSecret(secret);
      setCurrentStep(5);
      setIsPlaying(false);
    }
  }, [
    currentStep,
    alicePublic,
    bobPublic,
    alicePrivate,
    bobPrivate,
    attackerPublic,
    p,
    mitmEnabled,
    packets,
  ]);

  useEffect(() => {
    if (isPlaying && currentStep < totalSteps) {
      const timer = setTimeout(() => {
        executeStep();
      }, 1500);
      return () => clearTimeout(timer);
    } else if (currentStep >= totalSteps) {
      setIsPlaying(false);
    }
  }, [isPlaying, currentStep, executeStep]);

  const handlePlay = () => {
    if (currentStep === 0 || !alicePrivate || !bobPrivate) {
      alert("Please generate keys first");
      return;
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleStep = () => {
    if (currentStep === 0 || !alicePrivate || !bobPrivate) {
      alert("Please generate keys first");
      return;
    }
    executeStep();
  };

  const handleReset = () => {
    setCurrentStep(0);
    setAlicePrivate(null);
    setBobPrivate(null);
    setAlicePublic(null);
    setBobPublic(null);
    setAttackerPrivate(null);
    setAttackerPublic(null);
    setSharedSecret(null);
    setIsPlaying(false);
    setPackets([]);
  };

  const handleToggleMitm = () => {
    setMitmEnabled(!mitmEnabled);
    handleReset();
  };

  const handleExport = (format) => {
    if (!sharedSecret) {
      alert("Complete the key exchange first");
      return;
    }

    const sessionData = {
      p,
      g,
      alicePublic,
      bobPublic,
      sharedSecret,
      packets,
      mitmEnabled,
    };

    try {
      if (format === "json") {
        const ok = exportSessionJSON(sessionData);
        if (ok === false) {
          // fallback: open raw JSON in new tab (supports BigInt)
          const raw = serializeForExport(sessionData);
          const dataUrl =
            "data:application/json;charset=utf-8," + encodeURIComponent(raw);
          window.open(dataUrl, "_blank");
          console.warn(
            "Automatic download blocked — opened JSON in a new tab as a fallback."
          );
        } else {
          // give user feedback
          try {
            console.info(
              "Export started — check your browser Downloads folder (or use Ctrl+J)."
            );
          } catch (_e) {
            console.debug("Non-fatal info log suppression", _e);
          }
        }
      } else {
        const ok = exportSessionPDF(sessionData);
        if (ok === false) {
          console.warn("Could not automatically generate report.");
        } else {
          try {
            console.info(
              "Report export started — check your browser Downloads folder."
            );
          } catch (_e) {
            console.debug("Non-fatal info log suppression", _e);
          }
        }
      }
    } catch (err) {
      console.error("Export failed", err);
      try {
        console.error("Export failed: " + (err?.message || String(err)));
      } catch (_e) {
        console.debug("Non-fatal fallback suppression", _e);
      }
      // Last resort: open the JSON in a new tab
      try {
        const raw = serializeForExport(sessionData);
        const dataUrl =
          "data:application/json;charset=utf-8," + encodeURIComponent(raw);
        window.open(dataUrl, "_blank");
      } catch (_e) {
        console.debug("Non-fatal fallback suppression", _e);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Diffie-Hellman Virtual Lab
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Interactive demonstration of the Diffie-Hellman key exchange
            protocol with step-by-step visualization
          </p>
        </header>

        <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setMode("tutorial")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                mode === "tutorial"
                  ? "bg-blue-600 text-white"
                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              }`}
              aria-label="Tutorial mode"
            >
              Tutorial Mode
            </button>
            <button
              onClick={() => setMode("mitm")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                mode === "mitm"
                  ? "bg-red-600 text-white"
                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
              }`}
              aria-label="MITM simulation mode"
            >
              MITM Simulation
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => handleExport("json")}
              disabled={!sharedSecret}
              className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Export session as JSON"
            >
              <Download className="w-4 h-4" />
              Export JSON
            </button>
            <button
              onClick={() => handleExport("pdf")}
              disabled={!sharedSecret}
              className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Export session as HTML report"
            >
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>

        {mode === "mitm" && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
            <Info className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800 dark:text-red-300">
                MITM Attack Simulation Mode
              </p>
              <p className="text-xs text-red-700 dark:text-red-400 mt-1">
                In this mode, an attacker intercepts and replaces public keys.
                This demonstrates why authentication is essential in real-world
                implementations.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="space-y-6">
            <ParameterControls
              onParametersChange={handleParametersChange}
              disabled={currentStep > 0}
            />
            <KeyControls
              onKeysGenerated={handleKeysGenerated}
              disabled={isPlaying}
            />
            <PlaybackControls
              isPlaying={isPlaying}
              currentStep={currentStep}
              totalSteps={totalSteps}
              mitmEnabled={mitmEnabled}
              onPlay={handlePlay}
              onPause={handlePause}
              onStep={handleStep}
              onReset={handleReset}
              onToggleMitm={handleToggleMitm}
              disabled={!alicePrivate || !bobPrivate}
            />
          </div>

          <div className="lg:col-span-2 space-y-6">
            <Visualizer
              step={currentStep}
              p={p}
              g={g}
              alicePublic={alicePublic}
              bobPublic={bobPublic}
              sharedSecret={sharedSecret}
              mitmEnabled={mitmEnabled}
              attackerPublic={attackerPublic}
            />
            <PacketInspector packets={packets} />
          </div>
        </div>

        <QuizPanel />

        <footer className="mt-8 p-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <h3 className="font-semibold text-yellow-900 dark:text-yellow-300 mb-2">
            Educational Use Only - Security Warning
          </h3>
          <p className="text-sm text-yellow-800 dark:text-yellow-400">
            This demonstration uses small prime numbers for educational clarity.
            Real-world implementations must use large primes (2048+ bits),
            authenticated key exchange, and proper cryptographic libraries.
            Never implement your own cryptography for production use.
          </p>
        </footer>
      </div>
    </div>
  );
}
