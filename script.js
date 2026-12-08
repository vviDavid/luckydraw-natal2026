const drawButtons = Array.from(document.querySelectorAll("[data-draw-count]"));
const numberResults = document.querySelector("#number-results");
const drawHistory = document.querySelector("#draw-history");

const drawnNumbers = new Set();
const drawHistoryNumbers = [];
let drawInProgress = false;
let flickerIntervalId = null;
let drawTimeoutId = null;

function getAvailableNumbers() {
  const available = [];
  for (let number = 1; number <= 250; number += 1) {
    if (!drawnNumbers.has(number)) available.push(number);
  }
  return available;
}

function pickNumbers(count, availableNumbers) {
  const pool = availableNumbers.slice();
  const selected = [];

  for (let index = 0; index < count; index += 1) {
    const swapIndex = index + Math.floor(Math.random() * (pool.length - index));
    [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
    selected.push(pool[index]);
  }

  return selected.sort((left, right) => left - right);
}

function formatNumber(number) {
  return String(number).padStart(3, "0");
}

function showNumbers(numbers, flickering) {
  numberResults.replaceChildren();
  numbers.forEach((number) => {
    const ball = document.createElement("span");
    ball.className = flickering ? "number-ball is-flickering" : "number-ball";
    ball.textContent = formatNumber(number);
    numberResults.append(ball);
  });
}

function updateFlickeringNumbers(availableNumbers, count) {
  const previewNumbers = pickNumbers(count, availableNumbers);
  const balls = numberResults.querySelectorAll(".number-ball");
  previewNumbers.forEach((number, index) => {
    balls[index].textContent = formatNumber(number);
  });
}

function updateDrawButtons() {
  const availableCount = 250 - drawnNumbers.size;
  drawButtons.forEach((button) => {
    const requestedCount = Number(button.dataset.drawCount);
    button.disabled = drawInProgress || requestedCount > availableCount;
  });
}

function renderHistory() {
  drawHistory.replaceChildren();

  drawHistoryNumbers.forEach((number) => {
    const numberLabel = document.createElement("span");
    numberLabel.className = "history-number";
    numberLabel.textContent = formatNumber(number);
    drawHistory.append(numberLabel);
  });
}

function draw(count) {
  const availableNumbers = getAvailableNumbers();
  if (drawInProgress || count > availableNumbers.length) return;

  const selectedNumbers = pickNumbers(count, availableNumbers);
  drawInProgress = true;
  numberResults.setAttribute("aria-live", "off");
  showNumbers(pickNumbers(count, availableNumbers), true);
  updateDrawButtons();

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReducedMotion) {
    flickerIntervalId = window.setInterval(() => {
      updateFlickeringNumbers(availableNumbers, count);
    }, 75);
  }

  drawTimeoutId = window.setTimeout(() => {
    if (flickerIntervalId !== null) {
      window.clearInterval(flickerIntervalId);
      flickerIntervalId = null;
    }
    drawTimeoutId = null;
    selectedNumbers.forEach((number) => {
      drawnNumbers.add(number);
      drawHistoryNumbers.push(number);
    });
    showNumbers(selectedNumbers, false);
    numberResults.setAttribute("aria-live", "polite");
    drawInProgress = false;
    updateDrawButtons();
    renderHistory();
  }, prefersReducedMotion ? 250 : 5000);
}

drawButtons.forEach((button) => {
  button.addEventListener("click", () => {
    draw(Number(button.dataset.drawCount));
  });
});