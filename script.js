const cube      = document.querySelector('.cube');
const gameFrame = document.getElementById('game-frame');
const timerEl   = document.getElementById('timer-display');
let matrix      = new DOMMatrix();

const TRANSITION_MS = 1000;
const TIME_LIMITS   = { easy: 10, medium: 20, hard: 30 };
let timerInterval   = null;


// ── Повороты ──────────────────────────────────────

function applyRotation(r) {
  matrix = new DOMMatrix(r).multiply(matrix);
  cube.style.transition = `transform ${TRANSITION_MS}ms`;
  cube.style.transform  = matrix.toString();
}

function rotateLeft()  { applyRotation('rotateY(-90deg)'); }  // Y-90
function rotateRight() { applyRotation('rotateY(90deg)');  }  // Y+90
function rotateDown()  { applyRotation('rotateX(90deg)');  }  // X+90
function rotateUp()    { applyRotation('rotateX(-90deg)'); }  // X-90


// ── Навигация ─────────────────────────────────────

document.getElementById('btn-start').addEventListener('click', rotateLeft);
document.getElementById('btn-ok').addEventListener('click', rotateDown);
document.getElementById('btn-back-bottom').addEventListener('click', rotateUp);

document.getElementById('btn-easy').addEventListener('click', () => {
  loadGame('easy');
  rotateLeft();
});
document.getElementById('btn-medium').addEventListener('click', () => {
  loadGame('medium');
  rotateLeft();
});
document.getElementById('btn-hard').addEventListener('click', () => {
  loadGame('hard');
  rotateLeft();
});

// Again? из поражения
document.getElementById('btn-retry-lose').addEventListener('click', () => {
  stopTimer();
  gameFrame.contentWindow.postMessage('deactivate', '*');
  applyRotation('rotateZ(90deg)');
  setTimeout(rotateUp, TRANSITION_MS);
});

// Again? из победы
document.getElementById('btn-retry-win').addEventListener('click', () => {
  stopTimer();
  gameFrame.contentWindow.postMessage('deactivate', '*');
  applyRotation('rotateZ(90deg)');
  setTimeout(rotateUp, TRANSITION_MS);
});


// ── Загрузка игры ─────────────────────────────────

function loadGame(difficulty) {
  stopTimer();
  timerEl.textContent = '';
  gameFrame.src = `maze.html?difficulty=${difficulty}`;

  setTimeout(() => {
    gameFrame.contentWindow.postMessage('activate', '*');
    startTimer(difficulty);
  }, TRANSITION_MS + 400);
}


// ── Таймер ────────────────────────────────────────

function startTimer(difficulty) {
  let timeLeft = TIME_LIMITS[difficulty];
  updateTimerEl(timeLeft);

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerEl(timeLeft);

    if (timeLeft <= 0) {
      stopTimer();
      timerEl.textContent = '';
      gameFrame.contentWindow.postMessage('deactivate', '*');
      showResultScreen('lose');
      rotateDown();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function updateTimerEl(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  timerEl.textContent = m > 0
    ? `${m}:${String(s).padStart(2, '0')}`
    : String(s);
}

// ── Переключение win/lose ───────────────────────────

function showResultScreen(result) {
  const winScreen  = document.getElementById('win-screen');
  const loseScreen = document.getElementById('lose-screen');

  winScreen.style.display  = 'none';
  loseScreen.style.display = 'none';

  const winVideo  = winScreen.querySelector('video');
  const loseVideo = loseScreen.querySelector('video');
  if (winVideo)  { winVideo.pause();  winVideo.currentTime = 0; }
  if (loseVideo) { loseVideo.pause(); loseVideo.currentTime = 0; }

  if (result === 'win') {
    winScreen.style.display = 'flex';
    if (winVideo) winVideo.play();
  } else {
    loseScreen.style.display = 'flex';
    if (loseVideo) loseVideo.play();
  }
}

// ── Сообщения от iframe ───────────────────────────

window.addEventListener('message', function (e) {
  if (e.data === 'win') {
    stopTimer();
    timerEl.textContent = '';
    showResultScreen('win');
    rotateDown();
  }
});
