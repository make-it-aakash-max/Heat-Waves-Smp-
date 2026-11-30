
// HEAT WAVES SMP website interactions

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Theme
const themeToggle = document.getElementById("themeToggle");
const themeStorageKey = "heatwaves-theme";

function applyTheme(theme, animate = false) {
  const isLight = theme === "light";
  document.body.classList.toggle("light", isLight);
  const themeIcon = themeToggle.querySelector(".theme-toggle-icon");
  if (themeIcon) themeIcon.textContent = isLight ? "🌙" : "☀️";

  if (animate) {
    document.body.classList.add("theme-transition");
    themeToggle.classList.remove("is-animating");
    void themeToggle.offsetWidth;
    themeToggle.classList.add("is-animating");
    window.setTimeout(() => {
      themeToggle.classList.remove("is-animating");
      document.body.classList.remove("theme-transition");
    }, 800);
  }

  try {
    localStorage.setItem(themeStorageKey, isLight ? "light" : "dark");
  } catch {
    // The selected theme still works for this page when storage is unavailable.
  }
}

let savedTheme = "dark";
try {
  savedTheme = localStorage.getItem(themeStorageKey) || savedTheme;
} catch {
  // Use the default theme when storage is unavailable.
}
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("light") ? "dark" : "light", true);
});

// A short branded intro appears once per page visit.
const siteIntro = document.getElementById("siteIntro");
if (prefersReducedMotion.matches) {
  siteIntro.classList.add("is-hidden");
} else {
  window.setTimeout(() => siteIntro.classList.add("is-hidden"), 1250);
}


// Select one ambient particle style for this visit; the other styles stay off.
const ambientStyles = ["fire", "galaxy", "neon", "magic"];
const selectedAmbient = ambientStyles[Math.floor(Math.random() * ambientStyles.length)];
document.body.classList.add(`ambient-${selectedAmbient}`);

// Fade the page subtly when the browser is already navigating away.
window.addEventListener("pagehide", () => document.body.classList.add("is-exiting"));

// Follow the pointer with a subtle ambient glow on devices with a mouse.
const mouseGlow = document.getElementById("mouseGlow");
const mouseGlowToggle = document.getElementById("mouseGlowToggle");
const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
let mouseGlowEnabled = hasFinePointer;

function updateMouseGlowToggle() {
  mouseGlowToggle.setAttribute("aria-pressed", String(mouseGlowEnabled));
  mouseGlowToggle.title = mouseGlowEnabled ? "Turn mouse glow off" : "Turn mouse glow on";
  if (!mouseGlowEnabled) mouseGlow.classList.remove("is-visible");
}

mouseGlowToggle.addEventListener("click", () => {
  mouseGlowEnabled = !mouseGlowEnabled && hasFinePointer;
  updateMouseGlowToggle();
});
updateMouseGlowToggle();

if (hasFinePointer) {
  window.addEventListener("pointermove", event => {
    if (!mouseGlowEnabled) return;
    mouseGlow.style.left = `${event.clientX}px`;
    mouseGlow.style.top = `${event.clientY}px`;
    mouseGlow.classList.add("is-visible");
  }, { passive: true });
  document.addEventListener("pointerleave", () => mouseGlow.classList.remove("is-visible"));
}

const animationToggle = document.getElementById("animationToggle");
const animationControls = document.getElementById("animationControls");
animationToggle.addEventListener("click", () => {
  const isOpen = animationToggle.getAttribute("aria-expanded") === "true";
  animationToggle.setAttribute("aria-expanded", String(!isOpen));
  animationToggle.setAttribute("aria-label", isOpen ? "Open random animations" : "Close random animations");
  animationControls.hidden = isOpen;
});

// Each button triggers a randomly selected animation effect.
const effectButtons = document.querySelectorAll(".animation-controls button");
let activeEffectTimeout;
effectButtons.forEach(button => {
  button.addEventListener("click", () => {
    const effects = ["effect-1", "effect-2", "effect-3", "effect-4", "effect-5", "effect-6"];
    const selectedEffect = effects[Math.floor(Math.random() * effects.length)];
    document.body.classList.remove(...effects);
    void document.body.offsetWidth;
    document.body.classList.add(selectedEffect);
    clearTimeout(activeEffectTimeout);
    activeEffectTimeout = window.setTimeout(() => {
      document.body.classList.remove(selectedEffect);
    }, 1000);
  });
});

// Reveal sections and cards as they scroll into view.
const revealItems = document.querySelectorAll(".section-heading, .status-card, .feature-card, .owner-card, .join-card, .discord-btn");
if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach(item => {
    item.classList.add("reveal-on-scroll");
    revealObserver.observe(item);
  });
}

// Particle background
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
let particles = [];
let animationFrame = 0;
let canvasWidth = 0;
let canvasHeight = 0;

function drawParticles(animate = true) {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  const light = document.body.classList.contains("light");
  ctx.shadowBlur = animate ? 8 : 0;
  ctx.shadowColor = "#ff7500";

  for (const particle of particles) {
    const particleColors = {
      fire: light ? [220, 90, 0] : [255, 95 + Math.floor(particle.opacity * 80), 25],
      galaxy: [115 + Math.floor(particle.opacity * 80), 90, 255],
      neon: [35, 220 + Math.floor(particle.opacity * 30), 255],
      magic: [190, 110 + Math.floor(particle.opacity * 90), 255]
    };
    const [red, green, blue] = particleColors[selectedAmbient];
    const alpha = light && selectedAmbient === "fire" ? particle.opacity * 0.5 : particle.opacity;
    ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();

    if (animate) {
      particle.y -= particle.speed;
      if (particle.y < -5) {
        particle.y = canvasHeight + 5;
        particle.x = Math.random() * canvasWidth;
      }
    }
  }

  ctx.shadowBlur = 0;
  if (animate && !document.hidden && !prefersReducedMotion.matches) {
    animationFrame = requestAnimationFrame(() => drawParticles());
  }
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;
  canvas.width = Math.round(canvasWidth * dpr);
  canvas.height = Math.round(canvasHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.min(55, Math.floor(canvasWidth / 7));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    size: selectedAmbient === "galaxy" ? Math.random() * 1.8 + 0.4 : Math.random() * 2.5 + 0.5,
    speed: Math.random() * 0.6 + 0.2,
    opacity: Math.random() * 0.6 + 0.2
  }));

  cancelAnimationFrame(animationFrame);
  drawParticles(!prefersReducedMotion.matches && !document.hidden);
}

window.addEventListener("resize", resizeCanvas, { passive: true });
document.addEventListener("visibilitychange", () => {
  cancelAnimationFrame(animationFrame);
  if (document.hidden) {
    drawParticles(false);
  } else if (!prefersReducedMotion.matches) {
    drawParticles();
  }
});
prefersReducedMotion.addEventListener("change", resizeCanvas);
resizeCanvas();

// Copy server addresses
const toast = document.getElementById("toast");
let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2200);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Continue to the fallback if clipboard permission is denied.
    }
  }

  const input = document.createElement("textarea");
  input.value = text;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.left = "-9999px";
  document.body.appendChild(input);
  input.focus();
  input.select();

  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    input.remove();
  }
}

document.querySelectorAll(".copy-btn").forEach(button => {
  button.addEventListener("click", async () => {
    try {
      const copied = await copyText(button.dataset.copy);
      showToast(copied ? "IP copied successfully!" : "Copy unavailable. Please copy manually.");
    } catch {
      showToast("Copy unavailable. Please copy manually.");
    }
  });
});

// Display India time alongside the visitor's device-local time in 12-hour format.
const indiaTimeElement = document.getElementById("indiaTime");
const localTimeElement = document.getElementById("localTime");
const localTimeZoneElement = document.getElementById("localTimeZone");
const indiaClockFormatter = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
  hour12: true
});
const localClockFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
  hour12: true
});
const localZoneFormatter = new Intl.DateTimeFormat(undefined, {
  timeZoneName: "short"
});

function updateClocks() {
  const now = new Date();
  indiaTimeElement.textContent = indiaClockFormatter.format(now);
  localTimeElement.textContent = localClockFormatter.format(now);
  const zonePart = localZoneFormatter.formatToParts(now)
    .find(part => part.type === "timeZoneName");
  localTimeZoneElement.textContent = zonePart ? `(${zonePart.value})` : "";
}

updateClocks();
window.setInterval(updateClocks, 30_000);

// Fetch Java server status from a public Minecraft status API.
const serverAddress = "in-1.areexcloud.site:25590";
const serverStatus = document.getElementById("serverStatus");
const totalOnlinePlayers = document.getElementById("totalOnline");
const bedrockAddress = "peacefulmint.wdn.gg:443";
const headerPlayerCount = document.getElementById("headerPlayerCount");
const headerPlayerNumber = document.getElementById("headerPlayerNumber");
const headerPlayerDot = document.getElementById("headerPlayerDot");
let javaPlayerCount = null;
let bedrockPlayerCount = null;
let headerCountAnimation = 0;
let displayedHeaderPlayerCount = null;

function animateHeaderPlayerCount(target) {
  cancelAnimationFrame(headerCountAnimation);
  const start = displayedHeaderPlayerCount ?? target;
  const startedAt = performance.now();
  const duration = prefersReducedMotion.matches ? 0 : 550;

  function step(now) {
    const progress = duration ? Math.min((now - startedAt) / duration, 1) : 1;
    const eased = 1 - Math.pow(1 - progress, 3);
    const count = Math.round(start + (target - start) * eased);
    headerPlayerNumber.textContent = String(count);
    displayedHeaderPlayerCount = count;

    if (progress < 1) {
      headerCountAnimation = requestAnimationFrame(step);
    } else {
      displayedHeaderPlayerCount = target;
    }
  }

  headerCountAnimation = requestAnimationFrame(step);
}

function renderTotalPlayerCount() {
  const isOnline = javaPlayerCount !== null && javaPlayerCount > 0 ||
    bedrockPlayerCount !== null && bedrockPlayerCount > 0;
  const count = javaPlayerCount === null || bedrockPlayerCount === null
    ? null
    : javaPlayerCount + bedrockPlayerCount;

  totalOnlinePlayers.textContent = count === null ? "--" : String(count);
  headerPlayerCount.classList.toggle("is-online", isOnline);
  headerPlayerCount.classList.toggle("is-offline", !isOnline && count !== null);
  headerPlayerDot.setAttribute("aria-label", isOnline ? "Server online" : "Server offline");
  if (count !== null) animateHeaderPlayerCount(count);
  else headerPlayerNumber.textContent = "--";
}
const playerNames = document.getElementById("playerNames");
const statusDot = document.querySelector(".status-dot");
const refreshStatusButton = document.getElementById("refreshStatus");
const lastRefresh = document.getElementById("lastRefresh");
const playerPagination = document.getElementById("playerPagination");
const previousPlayersButton = document.getElementById("previousPlayers");
const nextPlayersButton = document.getElementById("nextPlayers");
const playerPageInfo = document.getElementById("playerPageInfo");
const playersPerPage = 10;
let availablePlayerNames = [];
let currentPlayerPage = 0;
let statusRefreshInProgress = false;
let bedrockRefreshInProgress = false;

function renderPlayerPage(emptyMessage = "Player names are not available right now.") {
  playerNames.replaceChildren();
  const pageCount = Math.ceil(availablePlayerNames.length / playersPerPage);
  playerPagination.hidden = false;

  if (!availablePlayerNames.length) {
    playerNames.textContent = emptyMessage;
    playerPageInfo.textContent = "No pages";
    previousPlayersButton.disabled = true;
    nextPlayersButton.disabled = true;
    return;
  }

  currentPlayerPage = Math.min(currentPlayerPage, pageCount - 1);
  const start = currentPlayerPage * playersPerPage;
  availablePlayerNames.slice(start, start + playersPerPage).forEach(name => {
    const entry = document.createElement("span");
    entry.className = "player-entry";
    const skin = document.createElement("img");
    skin.src = `https://mc-heads.net/avatar/${encodeURIComponent(name)}/48`;
    skin.alt = "";
    skin.loading = "lazy";
    const label = document.createElement("span");
    label.textContent = name;
    entry.append(skin, label);
    playerNames.appendChild(entry);
  });

  playerPageInfo.textContent = `Page ${currentPlayerPage + 1} of ${pageCount}`;
  previousPlayersButton.disabled = currentPlayerPage === 0;
  nextPlayersButton.disabled = currentPlayerPage >= pageCount - 1;
}

previousPlayersButton.addEventListener("click", () => {
  if (currentPlayerPage > 0) {
    currentPlayerPage--;
    renderPlayerPage();
  }
});

nextPlayersButton.addEventListener("click", () => {
  if (currentPlayerPage < Math.ceil(availablePlayerNames.length / playersPerPage) - 1) {
    currentPlayerPage++;
    renderPlayerPage();
  }
});

async function updateServerStatus() {
  if (statusRefreshInProgress) return;
  statusRefreshInProgress = true;
  updateBedrockPlayerCount();
  refreshStatusButton.disabled = true;
  refreshStatusButton.textContent = "Refreshing…";
  serverStatus.textContent = "Checking server status...";
  statusDot.classList.remove("online", "offline");

  try {
    const response = await fetch(
      `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(serverAddress)}`
    );
    if (!response.ok) throw new Error("Status request failed");

    const data = await response.json();
    const isOnline = data.online === true;
    serverStatus.textContent = isOnline ? "Server is online" : "Server is offline";
    statusDot.classList.add(isOnline ? "online" : "offline");
    javaPlayerCount = isOnline ? (data.players?.online ?? 0) : 0;
    if (!isOnline) bedrockPlayerCount = 0;
    renderTotalPlayerCount();

    const rawNames = Array.isArray(data.players?.list)
      ? data.players.list
      : Array.isArray(data.players?.sample)
        ? data.players.sample
        : [];
    const names = rawNames
      .map(player => typeof player === "string"
        ? player
        : player?.name_clean || player?.name_raw || player?.name || "")
      .filter(name => typeof name === "string" && name.trim())
      .map(name => name.trim());
    availablePlayerNames = isOnline ? names : [];
    currentPlayerPage = 0;
    renderPlayerPage(isOnline ? "Player names are not available right now." : "No players online.");
  } catch {
    serverStatus.textContent = "Unable to load server status";
    javaPlayerCount = null;
    renderTotalPlayerCount();
    availablePlayerNames = [];
    currentPlayerPage = 0;
    renderPlayerPage("Unable to load player names.");
    statusDot.classList.remove("online", "offline");
  } finally {
    lastRefresh.dateTime = new Date().toISOString();
    lastRefresh.textContent = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit"
    });
    refreshStatusButton.disabled = false;
    refreshStatusButton.textContent = "↻ Refresh";
    statusRefreshInProgress = false;
  }
}

async function updateBedrockPlayerCount() {
  if (bedrockRefreshInProgress) return;
  bedrockRefreshInProgress = true;

  try {
    const response = await fetch(
      `https://api.mcstatus.io/v2/status/bedrock/${encodeURIComponent(bedrockAddress)}`
    );
    if (!response.ok) throw new Error("Bedrock status request failed");

    const data = await response.json();
    bedrockPlayerCount = data.online === true ? (data.players?.online ?? 0) : 0;
    renderTotalPlayerCount();
  } catch {
    bedrockPlayerCount = null;
    renderTotalPlayerCount();
  } finally {
    bedrockRefreshInProgress = false;
  }
}

refreshStatusButton.addEventListener("click", updateServerStatus);
updateServerStatus();
window.setInterval(updateServerStatus, 10_000);

// Supabase setup: replace these values with your project's URL and publishable key.
const SUPABASE_URL = "https://zkfzavidyovkzcqfvmui.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Og0taU0VMdDwcp_WLnngFg_CAUtiysh";

let supabaseClient = null;
if (
  window.supabase &&
  SUPABASE_URL !== "https://zkfzavidyovkzcqfvmui.supabase.co" &&
  SUPABASE_PUBLISHABLE_KEY !== "sb_publishable_Og0taU0VMdDwcp_WLnngFg_CAUtiysh"
) {
  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );
  console.log("Heat Waves SMP: Supabase client initialized!");
} else {
  console.info("Add your Supabase project URL and publishable key to enable Supabase.");
}
