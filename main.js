import './style.css';

const audioContext = new (window.AudioContext || window.webkitAudioContext)();
let hasUserInteracted = false;

function initAudioContext() {
  if (!hasUserInteracted && audioContext.state === 'suspended') {
    audioContext.resume();
    hasUserInteracted = true;
  }
}

function playFAHHSound() {
  initAudioContext();

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();

  oscillator.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.type = 'sawtooth';
  oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(
    50,
    audioContext.currentTime + 0.3
  );

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2000, audioContext.currentTime);
  filter.frequency.exponentialRampToValueAtTime(
    100,
    audioContext.currentTime + 0.3
  );

  gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(
    0.01,
    audioContext.currentTime + 0.3
  );

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.3);
}

function playPopSound() {
  initAudioContext();

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(
    200,
    audioContext.currentTime + 0.1
  );

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(
    0.01,
    audioContext.currentTime + 0.1
  );

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.1);
}

function playBurnSound() {
  initAudioContext();

  const bufferSize = audioContext.sampleRate * 2;
  const buffer = audioContext.createBuffer(
    1,
    bufferSize,
    audioContext.sampleRate
  );
  const output = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    output[i] = Math.random() * 2 - 1;
  }

  const noise = audioContext.createBufferSource();
  noise.buffer = buffer;

  const gainNode = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();

  noise.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(audioContext.destination);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(800, audioContext.currentTime);

  gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 1);
  gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 2);

  noise.start(audioContext.currentTime);
  noise.stop(audioContext.currentTime + 2);
}

function showReaction(text) {
  const container = document.getElementById('reactionsContainer');
  const reaction = document.createElement('div');
  reaction.className = 'reaction-text';
  reaction.textContent = text;

  reaction.style.left = `${Math.random() * 60 + 20}%`;
  reaction.style.top = `${Math.random() * 40 + 30}%`;

  container.appendChild(reaction);

  setTimeout(() => {
    reaction.remove();
  }, 2000);
}

function shakeScreen() {
  const app = document.getElementById('app');
  app.classList.add('screen-shake');
  setTimeout(() => {
    app.classList.remove('screen-shake');
  }, 300);
}

const reactions = [
  'AYOOO 😭',
  'Not today 💀',
  'Nice try 😏',
  'NAHHHH 🤣',
  'Keep trying 💅',
  'You thought 🙄',
  'Acha Lawdi',
  'HELL NAWW',
];

let escapeCount = 0;
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');

function getRandomPosition() {
  const padding = 100;
  const maxX = window.innerWidth - yesBtn.offsetWidth - padding;
  const maxY = window.innerHeight - yesBtn.offsetHeight - padding;

  const x = Math.random() * maxX + padding;
  const y = Math.random() * maxY + padding;

  return { x, y };
}

function moveYesButton() {
  const pos = getRandomPosition();
  yesBtn.style.left = `${pos.x}px`;
  yesBtn.style.top = `${pos.y}px`;
  yesBtn.classList.add('escaping');

  setTimeout(() => {
    yesBtn.classList.remove('escaping');
  }, 300);

  playPopSound();
  shakeScreen();
  showReaction(reactions[escapeCount % reactions.length]);
  escapeCount++;
}

let lastMoveTime = 0;
const moveThrottle = 150;

function handleYesButtonInteraction(e) {
  const now = Date.now();
  if (now - lastMoveTime < moveThrottle) return;
  lastMoveTime = now;

  e.preventDefault();
  e.stopPropagation();
  moveYesButton();
}

if ('ontouchstart' in window) {
  yesBtn.addEventListener('touchstart', handleYesButtonInteraction, {
    passive: false,
  });
  yesBtn.addEventListener('touchmove', handleYesButtonInteraction, {
    passive: false,
  });
} else {
  yesBtn.addEventListener('mouseenter', (e) => {
    const rect = yesBtn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distance = Math.sqrt(
      Math.pow(e.clientX - centerX, 2) + Math.pow(e.clientY - centerY, 2)
    );

    if (distance < 120) {
      moveYesButton();
    }
  });

  document.addEventListener('mousemove', (e) => {
    if (!document.getElementById('page1').classList.contains('active')) return;

    const rect = yesBtn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distance = Math.sqrt(
      Math.pow(e.clientX - centerX, 2) + Math.pow(e.clientY - centerY, 2)
    );

    if (distance < 120) {
      const now = Date.now();
      if (now - lastMoveTime >= moveThrottle) {
        lastMoveTime = now;
        moveYesButton();
      }
    }
  });
}

yesBtn.addEventListener('click', (e) => {
  e.preventDefault();
  moveYesButton();
});

noBtn.addEventListener('click', () => {
  initAudioContext();
  playFAHHSound();
  shakeScreen();

  const tempReaction = document.createElement('div');
  tempReaction.className = 'reaction-text';
  tempReaction.textContent = 'Respect for the honesty 😌';
  tempReaction.style.left = '50%';
  tempReaction.style.top = '40%';
  tempReaction.style.transform = 'translateX(-50%)';
  document.getElementById('reactionsContainer').appendChild(tempReaction);

  setTimeout(() => {
    tempReaction.remove();
    document.getElementById('page1').classList.remove('active');
    document.getElementById('page2').classList.add('active');

    setTimeout(() => {
      spellingInput.focus();
    }, 100);
  }, 1500);
});

const initialPos = getRandomPosition();
yesBtn.style.left = `${initialPos.x}px`;
yesBtn.style.top = `${initialPos.y}px`;

const spellingInput = document.getElementById('spellingInput');
let hasBurned = false;

spellingInput.addEventListener('input', (e) => {
  if (hasBurned) return;
  if (e.target.value.length === 1) {
    hasBurned = true;
    triggerBurnSequence();
  }
});

function triggerBurnSequence() {
  playFAHHSound();
  shakeScreen();

  spellingInput.disabled = true;

  setTimeout(() => {
    const lighter = document.getElementById('lighter');
    lighter.classList.add('active');

    setTimeout(() => {
      playBurnSound();

      const burnOverlay = document.getElementById('burnOverlay');
      burnOverlay.classList.add('burning');

      setTimeout(() => {
        const finalMessage = document.getElementById('finalMessage');
        finalMessage.classList.add('show');
        playFAHHSound();
      }, 2500);
    }, 1000);
  }, 500);
}

document.addEventListener('click', initAudioContext);
document.addEventListener('touchstart', initAudioContext);
