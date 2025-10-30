import { useState, useEffect, useRef } from "react";
import { BookOpen, CheckCircle, XCircle, Lightbulb } from "lucide-react";

const EXERCISES = [
  {
    id: 1,
    question:
      "Given p=23, g=5, Alice private key=6. What is Alice's public key?",
    hint: "Calculate g^a mod p = 5^6 mod 23",
    answer: "8",
    explanation: "5^6 mod 23 = 15625 mod 23 = 8",
  },
  {
    id: 2,
    question: "If p=23, g=5, Bob private key=15, what is Bob's public key?",
    hint: "Calculate g^b mod p = 5^15 mod 23",
    answer: "19",
    explanation: "5^15 mod 23 = 30517578125 mod 23 = 19",
  },
  {
    id: 3,
    question:
      "With p=23, Alice public=8, Bob private=15, what is the shared secret?",
    hint: "Calculate (Alice public)^(Bob private) mod p",
    answer: "2",
    explanation: "8^15 mod 23 = 35184372088832 mod 23 = 2",
  },
  {
    id: 4,
    question:
      "True or False: In DH, the private keys are transmitted over the network.",
    hint: "Think about what information is sent publicly",
    answer: "false",
    explanation:
      "False. Only public keys are transmitted. Private keys remain secret.",
  },
  {
    id: 5,
    question: "What prevents MITM attacks in real-world DH implementations?",
    hint: "Think about authentication mechanisms",
    answer: "authentication",
    explanation:
      "Authentication (digital signatures, certificates) prevents MITM attacks by verifying the identity of communicating parties.",
  },
];

// Four more predefined sets so we have at least 5 sets total (EXERCISES + 4)
const SET_2 = [
  {
    id: 21,
    question: "If p=101, g=2, a=5 what is g^a mod p?",
    hint: "Compute 2^5 mod 101",
    answer: "32",
    explanation: "2^5 = 32",
  },
  {
    id: 22,
    question: "If p=101, g=5, b=10 what is g^b mod p?",
    hint: "Compute 5^10 mod 101",
    answer: String(modPow(5, 10, 101)),
    explanation: `5^10 mod 101 = ${modPow(5, 10, 101)}`,
  },
  {
    id: 23,
    question: "True or False: Public keys can be shared openly.",
    hint: "Think about public vs private keys",
    answer: "true",
    explanation: "Public keys are shared",
  },
  {
    id: 24,
    question: "What is authentication used for in DH?",
    hint: "Prevents MITM",
    answer: "authentication",
    explanation: "Authentication verifies identity",
  },
  {
    id: 25,
    question: "Compute (3^7) mod 97",
    hint: "Modular exponentiation",
    answer: String(modPow(3, 7, 97)),
    explanation: `3^7 mod 97 = ${modPow(3, 7, 97)}`,
  },
];

const SET_3 = [
  {
    id: 31,
    question: "Given p=47 g=5 a=6 what is g^a mod p?",
    hint: "Compute 5^6 mod 47",
    answer: String(modPow(5, 6, 47)),
    explanation: `5^6 mod 47 = ${modPow(5, 6, 47)}`,
  },
  {
    id: 32,
    question: "If Alice public=10 and b=7, compute shared secret (10^7 mod 47)",
    hint: "Compute 10^7 mod 47",
    answer: String(modPow(10, 7, 47)),
    explanation: `10^7 mod 47 = ${modPow(10, 7, 47)}`,
  },
  {
    id: 33,
    question: "True or False: DH alone provides authentication",
    hint: "Think about what else is needed",
    answer: "false",
    explanation: "DH does not provide authentication by itself",
  },
  {
    id: 34,
    question: "What do digital signatures provide?",
    hint: "Non-repudiation and identity",
    answer: "authentication",
    explanation: "Signatures provide authentication",
  },
  {
    id: 35,
    question: "Compute (7^4) mod 97",
    hint: "Simple modular math",
    answer: String(modPow(7, 4, 97)),
    explanation: `7^4 mod 97 = ${modPow(7, 4, 97)}`,
  },
];

const SET_4 = [
  {
    id: 41,
    question: "If p=59 g=2 a=10 compute 2^10 mod 59",
    hint: "2^10 = 1024 then mod 59",
    answer: String(1024 % 59),
    explanation: "1024 mod 59",
  },
  {
    id: 43,
    question: "True or False: Smaller primes are secure for production use",
    hint: "Security implications",
    answer: "false",
    explanation: "Small primes are insecure",
  },
  {
    id: 44,
    question: "What prevents replay attacks?",
    hint: "Think nonces",
    answer: "nonces",
    explanation: "Nonces/timestamps prevent replay",
  },
  {
    id: 42,
    question:
      "If Bob private b=12 and Alice public=5, compute shared secret 5^12 mod 59",
    hint: "Modular exponentiation",
    answer: String(modPow(5, 12, 59)),
    explanation: `5^12 mod 59 = ${modPow(5, 12, 59)}`,
  },
  {
    id: 45,
    question: "Compute (11^3) mod 97",
    hint: "Quick computation",
    answer: String(modPow(11, 3, 97)),
    explanation: `11^3 mod 97 = ${modPow(11, 3, 97)}`,
  },
];

const SET_5 = [
  {
    id: 51,
    question: "Given p=83 g=3 a=4 compute 3^4 mod 83",
    hint: "3^4 = 81",
    answer: "81",
    explanation: "3^4 = 81",
  },
  {
    id: 53,
    question: "True or False: DH exchanges the private keys",
    hint: "Private vs public",
    answer: "false",
    explanation: "Private keys are never exchanged",
  },
  {
    id: 54,
    question: "What can certificates provide?",
    hint: "Think TLS",
    answer: "authentication",
    explanation: "Certificates provide authentication",
  },
  {
    id: 52,
    question: "If Alice public=22 and b=5 compute 22^5 mod 83",
    hint: "Use modular exponentiation",
    answer: String(modPow(22, 5, 83)),
    explanation: `22^5 mod 83 = ${modPow(22, 5, 83)}`,
  },
  {
    id: 55,
    question: "Compute (4^6) mod 97",
    hint: "Use modular arithmetic",
    answer: String(modPow(4, 6, 97)),
    explanation: `4^6 mod 97 = ${modPow(4, 6, 97)}`,
  },
];

const PREDEFINED_SETS = [EXERCISES, SET_2, SET_3, SET_4, SET_5];

// top-level helper so PREDEFINED_SETS can use it during module evaluation
function modPow(base, exp, mod) {
  let result = 1;
  let b = base % mod;
  let e = exp;
  while (e > 0) {
    if (e & 1) result = (result * b) % mod;
    b = (b * b) % mod;
    e = e >> 1;
  }
  return result;
}

export default function QuizPanel() {
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  // Keep an in-component, possibly shuffled copy of the exercises so we can
  // present them in a random order and pick new random questions after submit.
  const [exercises, setExercises] = useState(() =>
    shuffleArray(PREDEFINED_SETS[0] || EXERCISES)
  );
  const [currentExercise, setCurrentExercise] = useState(0);
  const [order, setOrder] = useState([]);
  const [userAnswer, setUserAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [score, setScore] = useState(0);
  const [lastResult, setLastResult] = useState(null);
  const timerRef = useRef(null);
  const [attempted, setAttempted] = useState(0);
  const [sessionAttempts, setSessionAttempts] = useState([]);
  const [isSetFinished, setIsSetFinished] = useState(false);

  // Map current position in order to actual exercise index
  const currentIdx = order.length ? order[currentExercise] ?? 0 : 0;
  const exercise = exercises[currentIdx];

  // initialize order when exercises change
  useEffect(() => {
    const idxs = exercises.map((_, i) => i);
    setOrder(shuffleArray(idxs));
    setCurrentExercise(0);
    setSessionAttempts([]);
    setIsSetFinished(false);
  }, [exercises]);

  const handleSubmit = () => {
    const normalizedAnswer = userAnswer.toLowerCase().trim();
    const correctAnswer = exercise.answer.toLowerCase().trim();
    const isCorrect = normalizedAnswer === correctAnswer;

    setFeedback({
      correct: isCorrect,
      explanation: exercise.explanation,
    });

    // capture the attempt so the user can export it and build a session report
    const attemptRecord = {
      id: exercise.id,
      question: exercise.question,
      correctAnswer: exercise.answer,
      userAnswer: userAnswer,
      correct: isCorrect,
      explanation: exercise.explanation,
      timestamp: new Date().toISOString(),
    };
    setLastResult(attemptRecord);
    setSessionAttempts((prev) => {
      const next = [...prev, attemptRecord];
      if (next.length >= (order.length || exercises.length))
        setIsSetFinished(true);
      return next;
    });

    // use functional updates to avoid stale closures if user submits quickly
    setAttempted((s) => s + 1);
    if (isCorrect) {
      setScore((s) => s + 1);
    }

    // After showing feedback, automatically load a different random question
    // so the quiz feels fresh. Preserve score/attempted. Clear feedback after
    // a short delay and reset the input, hint and pick a random next index.
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (!isSetFinished) {
        // if there is another question in the order, advance and clear
        if (currentExercise < order.length - 1) {
          setCurrentExercise((pos) => pos + 1);
          setUserAnswer("");
          setShowHint(false);
          setFeedback(null);
        } else {
          // last question — mark set finished and keep feedback visible
          setIsSetFinished(true);
        }
      }
    }, 1400);
  };

  const handleNext = () => {
    // Manual next will also pick a different random question (if available).
    // clear any pending auto-advance so it doesn't fire after manual next
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (currentExercise < order.length - 1) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setCurrentExercise((pos) => pos + 1);
      setUserAnswer("");
      setShowHint(false);
      setFeedback(null);
    } else {
      // last question — mark finished and keep feedback
      setIsSetFinished(true);
    }
  };

  const handleReset = () => {
    // Reshuffle exercises so the quiz order changes on reset.
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setExercises(shuffleArray(EXERCISES));
    setCurrentExercise(0);
    setUserAnswer("");
    setShowHint(false);
    setFeedback(null);
    setScore(0);
    setAttempted(0);
  };

  // cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Helper: Fisher-Yates shuffle
  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function switchToSet(index) {
    const idx = Math.max(0, Math.min(index, PREDEFINED_SETS.length - 1));
    setCurrentSetIndex(idx);
    setExercises(shuffleArray(PREDEFINED_SETS[idx]));
    // reset session state
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCurrentExercise(0);
    setUserAnswer("");
    setShowHint(false);
    setFeedback(null);
    setScore(0);
    setAttempted(0);
    setLastResult(null);
    setSessionAttempts([]);
    setIsSetFinished(false);
  }

  function dotClass(idx) {
    if (idx === currentExercise) return "bg-blue-600";
    if (idx < currentExercise) return "bg-green-600";
    return "bg-gray-300 dark:bg-gray-600";
  }

  // an array of exercise indexes for rendering (uses shuffled order when available)
  const visualIndexes = order.length ? order : exercises.map((_, i) => i);

  function downloadJSON(data, filename = "quiz-result.json") {
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      // fallback for environments without DOM (unlikely in browser)
      console.error("Failed to export quiz result", e);
    }
  }

  // Generate a new set of exercises programmatically (simple template + random numbers)
  function generateRandomExercises(count = 5) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const id = Date.now() + i;
      const a = Math.floor(Math.random() * 20) + 2;
      const b = Math.floor(Math.random() * 20) + 2;
      out.push({
        id,
        question: `Compute (${a}^${b}) mod 97 (simple practice)`,
        hint: `Calculate ${a} raised to ${b}, then mod 97`,
        answer: String(modPow(a, b, 97)),
        explanation: `${a}^${b} mod 97 = ${modPow(a, b, 97)}`,
      });
    }
    return out;
  }

  // use top-level modPow helper

  // Export the sessionAttempts as a nicely formatted HTML report, similar style to exportSessionPDF
  function exportSessionHTML(session) {
    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Quiz Session Report</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; max-width: 900px; margin: 0 auto; }
    h1 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px; }
    .section { margin: 20px 0; padding: 15px; background: #f3f4f6; border-radius: 8px; }
    .q { margin: 10px 0; }
    .label { font-weight: bold; color: #374151; }
    .correct { color: #059669; }
    .incorrect { color: #dc2626; }
  </style>
</head>
<body>
  <h1>Quiz Session Report</h1>
  <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
  <div class="section">
    <h2>Summary</h2>
    <p><span class="label">Total Questions:</span> ${session.length}</p>
    <p><span class="label">Correct:</span> ${
      session.filter((s) => s.correct).length
    }</p>
    <p><span class="label">Attempted:</span> ${session.length}</p>
  </div>
  <div class="section">
    <h2>Details</h2>
    ${session
      .map(
        (s, idx) => `
      <div class="q">
        <p><span class="label">Q${idx + 1}:</span> ${escapeHtml(s.question)}</p>
        <p><span class="label">Your answer:</span> <span class="${
          s.correct ? "correct" : "incorrect"
        }">${escapeHtml(String(s.userAnswer))}</span></p>
        <p><span class="label">Correct answer:</span> ${escapeHtml(
          String(s.correctAnswer)
        )}</p>
        <p><span class="label">Explanation:</span> ${escapeHtml(
          String(s.explanation)
        )}</p>
        <p><span class="label">Time:</span> ${escapeHtml(
          String(s.timestamp)
        )}</p>
      </div>`
      )
      .join("\n")}
  </div>
</body>
</html>`;

    try {
      const blob = new Blob([htmlContent], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `quiz-session-${Date.now()}.html`;
      a.style.display = "none";
      document.body.appendChild(a);
      try {
        a.click();
      } catch (err) {
        console.warn(
          "Could not programmatically click anchor, opening in new tab",
          err
        );
        try {
          window.open(url, "_blank");
        } catch (err2) {
          console.warn("Could not open new tab for HTML export", err2);
        }
      }
      setTimeout(() => {
        try {
          document.body.removeChild(a);
        } catch (e) {
          console.warn("removeChild failed", e);
        }
        try {
          URL.revokeObjectURL(url);
        } catch (e) {
          console.warn("revokeObjectURL failed", e);
        }
      }, 150);
      return true;
    } catch (err) {
      console.error("exportSessionHTML failed", err);
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function loadNewSet(count = exercises.length) {
    // clear timers
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const newSet = generateRandomExercises(count);
    setExercises(newSet);
    setCurrentExercise(0);
    setUserAnswer("");
    setShowHint(false);
    setFeedback(null);
    setScore(0);
    setAttempted(0);
    setLastResult(null);
    setSessionAttempts([]);
    setIsSetFinished(false);
  }

  function handleExportHTML() {
    const sessionData = sessionAttempts.length
      ? sessionAttempts
      : [lastResult].filter(Boolean);
    exportSessionHTML(sessionData);
    advanceAfterExport();
    function advanceAfterExport() {
      if (currentSetIndex < PREDEFINED_SETS.length - 1) {
        switchToSet(currentSetIndex + 1);
      } else {
        loadNewSet(exercises.length || 5);
      }
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Practice Exercises
          </h2>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Score: {score}/{attempted}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Question {currentExercise + 1} of {visualIndexes.length}
          </span>
          <div className="flex gap-1">
            {visualIndexes.map((vIdx, idx) => {
              const ex = exercises[vIdx];
              return (
                <div
                  key={ex.id}
                  className={`w-2 h-2 rounded-full ${dotClass(idx)}`}
                />
              );
            })}
          </div>
        </div>

        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-gray-900 dark:text-white">
            {exercise.question}
          </p>
        </div>

        {showHint && (
          <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800 flex items-start gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-yellow-800 dark:text-yellow-300">
              {exercise.hint}
            </p>
          </div>
        )}

        <div>
          <input
            type="text"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Enter your answer"
            disabled={feedback !== null}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Answer input"
            onKeyPress={(e) => {
              if (e.key === "Enter" && !feedback) {
                handleSubmit();
              }
            }}
          />
        </div>

        {feedback && (
          <div
            className={`p-4 rounded-lg border ${
              feedback.correct
                ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
            }`}
          >
            <div className="flex items-start gap-2 mb-2">
              {feedback.correct ? (
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
              )}
              <p
                className={`text-sm font-medium ${
                  feedback.correct
                    ? "text-green-800 dark:text-green-300"
                    : "text-red-800 dark:text-red-300"
                }`}
              >
                {feedback.correct ? "Correct!" : "Incorrect"}
              </p>
            </div>
            <p
              className={`text-sm ${
                feedback.correct
                  ? "text-green-700 dark:text-green-400"
                  : "text-red-700 dark:text-red-400"
              }`}
            >
              {feedback.explanation}
            </p>
          </div>
        )}

        <div className="flex gap-2">
          {!feedback ? (
            <>
              <button
                onClick={handleSubmit}
                disabled={!userAnswer.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Submit answer"
              >
                Submit
              </button>
              <button
                onClick={() => setShowHint(!showHint)}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                aria-label={showHint ? "Hide hint" : "Show hint"}
              >
                {showHint ? "Hide" : "Hint"}
              </button>
            </>
          ) : (
            <div className="flex gap-2 w-full">
              {currentExercise < visualIndexes.length - 1 ? (
                <button
                  onClick={handleNext}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  aria-label="Next question"
                >
                  Next Question
                </button>
              ) : (
                <button
                  onClick={handleReset}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  aria-label="Reset quiz"
                >
                  Reset Quiz
                </button>
              )}

              <button
                onClick={() => {
                  const report = lastResult || {
                    id: exercise.id,
                    question: exercise.question,
                    userAnswer,
                    correctAnswer: exercise.answer,
                    correct: feedback?.correct,
                    explanation: feedback?.explanation,
                    timestamp: new Date().toISOString(),
                    score,
                    attempted,
                  };
                  downloadJSON(report, `quiz-result-${report.id}.json`);
                }}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                aria-label="Export result"
              >
                Export Result
              </button>
              {isSetFinished && (
                <button
                  onClick={handleExportHTML}
                  className="px-4 py-2 bg-yellow-400 dark:bg-yellow-600 text-white rounded-lg hover:bg-yellow-500 transition-colors"
                >
                  Export Session (HTML)
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
