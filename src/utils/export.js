// replacer to convert BigInt values to strings for JSON serialization
function bigintReplacer(_key, value) {
  return typeof value === "bigint" ? value.toString() : value;
}

// helper to serialize with bigint support
export function serializeForExport(obj) {
  return JSON.stringify(obj, bigintReplacer, 2);
}

export function exportSessionJSON(sessionData) {
  try {
    const data = {
      timestamp: new Date().toISOString(),
      parameters: {
        p: sessionData?.p != null ? String(sessionData.p) : "",
        g: sessionData?.g != null ? String(sessionData.g) : "",
      },
      alice: {
        publicKey:
          sessionData?.alicePublic != null
            ? String(sessionData.alicePublic)
            : "",
      },
      bob: {
        publicKey:
          sessionData?.bobPublic != null ? String(sessionData.bobPublic) : "",
      },
      sharedSecret:
        sessionData?.sharedSecret != null
          ? String(sessionData.sharedSecret)
          : "",
      packets: sessionData?.packets || [],
      mitmEnabled: sessionData?.mitmEnabled || false,
    };

    const blob = new Blob([JSON.stringify(data, bigintReplacer, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dh-session-${Date.now()}.json`;
    // Append to DOM to improve reliability across browsers and popup blockers
    a.style.display = "none";
    document.body.appendChild(a);
    try {
      a.click();
    } catch (_err) {
      // Fallback: open in new tab/window so user can save manually
      try {
        window.open(url, "_blank");
      } catch (_err2) {
        // Last resort: open JSON in a new tab via data URL
        const dataUrl =
          "data:application/json;charset=utf-8," +
          encodeURIComponent(serializeForExport(data));
        window.open(dataUrl, "_blank");
      }
    }
    // Remove anchor and revoke URL after a short delay to ensure download started
    setTimeout(() => {
      try {
        document.body.removeChild(a);
      } catch (_e) {}
      try {
        URL.revokeObjectURL(url);
      } catch (_e) {}
    }, 150);
    return true;
  } catch (err) {
    console.error("exportSessionJSON failed", err);
    try {
      alert(
        "Export failed: " +
          (err?.message || String(err)) +
          "\nOpening JSON in a new tab as fallback."
      );
    } catch (_e) {}
    // Fallback: open raw JSON in new tab
    try {
      const raw = sessionData ? serializeForExport(sessionData) : "{}";
      const dataUrl =
        "data:application/json;charset=utf-8," + encodeURIComponent(raw);
      window.open(dataUrl, "_blank");
    } catch (_e) {
      /* nothing else we can do */
    }
    return false;
  }
}

export function exportSessionPDF(sessionData) {
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Diffie-Hellman Session Report</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto; }
    h1 { color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px; }
    .section { margin: 20px 0; padding: 15px; background: #f3f4f6; border-radius: 8px; }
    .label { font-weight: bold; color: #374151; }
    .value { font-family: 'Courier New', monospace; color: #1f2937; word-break: break-all; }
    .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 10px; margin: 10px 0; }
  </style>
</head>
<body>
  <h1>Diffie-Hellman Key Exchange Session Report</h1>
  <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>

  <div class="section">
    <h2>Parameters</h2>
    <p><span class="label">Prime (p):</span> <span class="value">${sessionData.p.toString()}</span></p>
    <p><span class="label">Generator (g):</span> <span class="value">${sessionData.g.toString()}</span></p>
  </div>

  <div class="section">
    <h2>Public Keys</h2>
    <p><span class="label">Alice's Public Key:</span> <span class="value">${sessionData.alicePublic.toString()}</span></p>
    <p><span class="label">Bob's Public Key:</span> <span class="value">${sessionData.bobPublic.toString()}</span></p>
  </div>

  <div class="section">
    <h2>Shared Secret</h2>
    <p><span class="value">${sessionData.sharedSecret.toString()}</span></p>
  </div>

  ${
    sessionData.mitmEnabled
      ? '<div class="warning"><strong>Warning:</strong> MITM attack simulation was enabled during this session.</div>'
      : ""
  }

  <div class="section">
    <h2>Security Notice</h2>
    <p><strong>FOR EDUCATIONAL USE ONLY.</strong> This demonstration uses small prime numbers that are insecure for real-world cryptography. Never use this implementation in production systems.</p>
  </div>
</body>
</html>
  `;

  const blob = new Blob([htmlContent], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `dh-session-${Date.now()}.html`;
  a.style.display = "none";
  document.body.appendChild(a);
  try {
    a.click();
  } catch (_err) {
    try {
      window.open(url, "_blank");
    } catch (_e) {
      const dataUrl =
        "data:text/html;charset=utf-8," +
        encodeURIComponent(String(htmlContent));
      window.open(dataUrl, "_blank");
    }
  }
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
  return true;
}
