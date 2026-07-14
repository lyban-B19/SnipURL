/**
 * script.js — Frontend logic for the SnipURL shortener.
 *
 * Responsibilities:
 *   1. Configuration (base URL)
 *   2. DOM element references
 *   3. Client-side URL validation
 *   4. handleShorten() — POST /shorten, display result
 *   5. handleCopy()    — copy short URL to clipboard
 *   6. fetchStats()    — GET /stats/:code, populate stats panel
 *   7. Starfield canvas animation
 *   8. Event listeners (DOMContentLoaded)
 */


// ─── 1. CONFIGURATION ─────────────────────────────────────────────────────────

const BASE_URL = "http://localhost:5000";
let statsInterval = null;


// ─── 2. DOM REFERENCES ────────────────────────────────────────────────────────

const longUrlInput  = document.getElementById("long-url-input");
const shortenBtn    = document.getElementById("shorten-btn");
const errorMsg      = document.getElementById("error-msg");
const errorText     = document.getElementById("error-text");
const resultSection = document.getElementById("result-section");
const shortUrlLink  = document.getElementById("short-url-link");
const copyBtn       = document.getElementById("copy-btn");
const statsSection  = document.getElementById("stats-section");


// ─── 3. CLIENT-SIDE VALIDATION ────────────────────────────────────────────────

/**
 * isValidUrl(url)
 * Quick browser-side check — the URL constructor throws on malformed strings.
 * Only http:// and https:// are accepted.
 */
function isValidUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}


// ─── 4. SHORTEN HANDLER ───────────────────────────────────────────────────────

/**
 * handleShorten()
 * Triggered on button click or Enter key. Validates the URL, calls POST /shorten,
 * then displays the result or an error message.
 */
async function handleShorten() {
  const url = longUrlInput.value.trim();

  // Hide stale feedback from a previous attempt
  errorMsg.hidden      = true;
  resultSection.hidden = true;
  statsSection.hidden  = true;

  // Client-side validation — saves a round-trip for obvious bad input
  if (!url) {
    showError("Please paste a URL first.");
    return;
  }
  if (!isValidUrl(url)) {
    showError("That doesn't look like a valid http/https URL.");
    return;
  }

  // Show loading state on the button
  shortenBtn.disabled    = true;
  shortenBtn.innerHTML   = '<span class="spinner"></span>Shortening…';

  try {
    const response = await fetch(`${BASE_URL}/shorten`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ url }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Backend returned an error (e.g. 400 invalid URL, 500 server error)
      showError(data.error || "Something went wrong. Please try again.");
      return;
    }

    // Populate and reveal the result card
    shortUrlLink.href        = data.short_url;
    shortUrlLink.textContent = data.short_url;
    resultSection.hidden     = false;

    // Fetch and display initial stats (visit count will be 0 at this point)
    await fetchStats(data.short_code);

    // Auto-reload stats every 2 seconds
    if (statsInterval) clearInterval(statsInterval);
    statsInterval = setInterval(() => fetchStats(data.short_code), 2000);

  } catch (err) {
    // Network error — Flask server probably isn't running
    showError("Could not reach the server. Is Flask running on port 5000?");
  } finally {
    // Always restore the button, whether we succeeded or failed
    shortenBtn.disabled  = false;
    shortenBtn.innerHTML = "Shorten URL";
  }
}

/** Convenience helper — shows an error string in the #error-msg element. */
function showError(message) {
  errorText.textContent = message;
  errorMsg.hidden       = false;
}


// ─── 5. COPY TO CLIPBOARD ─────────────────────────────────────────────────────

/**
 * handleCopy()
 * Tries the modern Clipboard API first, falls back to execCommand for older browsers.
 */
async function handleCopy() {
  const textToCopy = shortUrlLink.href;

  try {
    await navigator.clipboard.writeText(textToCopy);
  } catch {
    // Fallback: select the link text and use the old execCommand
    const range = document.createRange();
    range.selectNode(shortUrlLink);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    document.execCommand("copy");
    window.getSelection().removeAllRanges();
  }

  // Visual feedback — briefly swap button text, then revert
  copyBtn.textContent = "Copied! ✓";
  copyBtn.classList.add("copied");
  setTimeout(() => {
    copyBtn.textContent = "Copy";
    copyBtn.classList.remove("copied");
  }, 2000);
}


// ─── 6. STATS FETCHER ─────────────────────────────────────────────────────────

/**
 * fetchStats(shortCode)
 * Calls GET /stats/:shortCode and populates the stats panel.
 */
async function fetchStats(shortCode) {
  try {
    const response = await fetch(`${BASE_URL}/stats/${shortCode}`);
    if (!response.ok) return; // silently skip if stats unavailable

    const data = await response.json();

    document.getElementById("stat-visits").textContent  = data.visit_count;
    document.getElementById("stat-code").textContent    = data.short_code;
    document.getElementById("stat-original").textContent = data.original_url;
    document.getElementById("stat-created").textContent = data.created_at;

    statsSection.hidden = false;
  } catch {
    // Stats are a bonus — don't block the main flow if this fails
  }
}


// ─── 7. STARFIELD CANVAS ──────────────────────────────────────────────────────

/**
 * Generates a canvas full of twinkling stars in the #433f8c colour family.
 * Stars are drawn as small circles whose opacity oscillates over time via a
 * sine wave, producing a natural twinkle effect without heavy libraries.
 */
(function initStarfield() {
  const canvas = document.getElementById("star-canvas");
  const ctx    = canvas.getContext("2d");
  let   stars  = [];

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createStars(count) {
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x:     Math.random() * canvas.width,
        y:     Math.random() * canvas.height,
        r:     Math.random() * 1.4 + 0.2,       // radius 0.2–1.6 px
        speed: Math.random() * 0.008 + 0.003,   // twinkle speed
        phase: Math.random() * Math.PI * 2,     // random phase offset
        hue:   Math.random() > 0.85 ? 260 : 240, // occasional warm-tinted star
      });
    }
  }

  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = time * 0.001;

    for (const s of stars) {
      // Sine wave alpha: oscillates between 0.35 and 1.0
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed * 60 + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${s.hue}, 60%, 85%, ${a})`;
      ctx.fill();
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", () => { resize(); createStars(220); });
  resize();
  createStars(220);
  requestAnimationFrame(draw);
})();


// ─── 8. EVENT LISTENERS ───────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  shortenBtn.addEventListener("click", handleShorten);

  // Allow pressing Enter inside the input to trigger shortening
  longUrlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleShorten();
  });

  copyBtn.addEventListener("click", handleCopy);
});
