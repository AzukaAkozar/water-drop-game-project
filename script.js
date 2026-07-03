let score = 0;
let timeLeft = 30; // Dynamic tracking variable
let gameInterval;
let dropInterval;
let isPlaying = false;

// --- DIFFICULTY RULES CONFIGURATION ---
let spawnRate = 800;  // How quickly drops appear (milliseconds)
let fallSpeedMin = 2; // Fastness modifier for falling animation

// --- AUDIO SOUND EFFECTS (LevelUp 1) ---
// Drop your downloaded audio tracks into your project directory named exactly like this:
const collectSound = new Audio('collect.mp3'); 
const penaltySound = new Audio('penalty.mp3');
const winSound = new Audio('win.mp3');

// --- MILESTONE MESSAGES (LevelUp 2) ---
const milestones = [
    { threshold: 40, message: "Keep it up! 40 points!" },
    { threshold: 80, message: "Incredible! 80 points reached!" },
    { threshold: 120, message: "Water Hero Status Achieved! 120 points!" }
];
let reachedMilestones = [];

const scoreDisplay = document.getElementById('score');
const timeDisplay = document.getElementById('time');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const playArea = document.getElementById('play-area');
const feedbackMsg = document.getElementById('feedback-msg');

startBtn.addEventListener('click', () => setDifficulty('normal'));
resetBtn.addEventListener('click', resetGame);

// --- DIFFICULTY SELECTION CONTROLLER ---
function setDifficulty(level) {
    if (isPlaying) return; // Prevent clicking mid-game
    
    if (level === 'easy') {
        spawnRate = 1200;  // Slower drops appear
        fallSpeedMin = 3;  // Slower descent
        timeLeft = 45;     // Extra time to hit score targets
    } else if (level === 'normal') {
        spawnRate = 800;
        fallSpeedMin = 2;
        timeLeft = 30;
    } else if (level === 'hard') {
        spawnRate = 450;   // Rapid onslaught of drops
        fallSpeedMin = 0.8;// Drops plummet down quickly
        timeLeft = 20;     // Highly restricted timer
    }
    
    startGame();
}

function startGame() {
    if (isPlaying) return;
    isPlaying = true;
    score = 0;
    reachedMilestones = []; // Clear old milestone triggers
    updateDisplay();
    
    feedbackMsg.style.color = 'black';
    feedbackMsg.textContent = "Go!";
    
    // Fire up intervals with chosen difficulty variations
    gameInterval = setInterval(updateTimer, 1000);
    dropInterval = setInterval(createDrop, spawnRate); 
}

function resetGame() {
    isPlaying = false;
    clearInterval(gameInterval);
    clearInterval(dropInterval);
    playArea.innerHTML = ''; // Clear drops from DOM
    score = 0;
    timeLeft = 30;
    updateDisplay();
    feedbackMsg.textContent = "Game reset. Select a difficulty mode!";
    feedbackMsg.style.color = 'black';
}

function updateTimer() {
    timeLeft--;
    timeDisplay.textContent = timeLeft;
    
    if (timeLeft <= 0) {
        endGame();
    }
}

function endGame() {
    isPlaying = false;
    clearInterval(gameInterval);
    clearInterval(dropInterval);
    playArea.innerHTML = ''; // Clean up remaining elements
    
    if (score > 0) {
        feedbackMsg.textContent = "Time's up! Great job!";
        feedbackMsg.style.color = 'green';
        
        // Play success audio indicator
        winSound.play();
        
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } }); 
    } else {
        feedbackMsg.textContent = "Time's up! Try again.";
    }
}

function createDrop() {
    const drop = document.createElement('div');
    drop.classList.add('drop');
    
    // 70% chance of clean water, 30% chance of dirty water
    const isClean = Math.random() > 0.3; 
    
    if (isClean) {
        drop.classList.add('clean');
    } else {
        drop.classList.add('dirty');
    }
    
    // Assign horizontal location
    const randomX = Math.floor(Math.random() * (playArea.offsetWidth - 30));
    drop.style.left = `${randomX}px`;
    
    // Assign fall speed dictated by difficulty levels
    const fallDuration = Math.random() * 2 + fallSpeedMin;
    drop.style.animationDuration = `${fallDuration}s`;
    
    // DOM interaction listener
    drop.addEventListener('click', () => {
        if (isClean) {
            score += 10;
            collectSound.play(); // Play success audio
            feedbackMsg.textContent = "+10 points!";
            feedbackMsg.style.color = 'blue';
            checkMilestones(); // Check milestone conditions
        } else {
            score -= 5; 
            penaltySound.play(); // Play penalty sound cue
            feedbackMsg.textContent = "Oh no! Dirty water! -5 points";
            feedbackMsg.style.color = 'red';
        }
        updateDisplay();
        drop.remove(); // Safely strip out element from DOM on interaction
    });
    
    // Remove if drop animates past lower screen constraints without interaction
    drop.addEventListener('animationend', () => {
        drop.remove();
    });
    
    playArea.appendChild(drop);
}

// --- MILESTONE SYSTEM ARRAY SCANNER (LevelUp 2) ---
function checkMilestones() {
    for (let i = 0; i < milestones.length; i++) {
        let milestone = milestones[i];
        
        // Conditional logic tracking if point requirements are hit without repeats
        if (score >= milestone.threshold && !reachedMilestones.includes(milestone.threshold)) {
            reachedMilestones.push(milestone.threshold);
            feedbackMsg.textContent = milestone.message;
            feedbackMsg.style.color = 'purple';
        }
    }
}

function updateDisplay() {
    scoreDisplay.textContent = score;
    timeDisplay.textContent = timeLeft;
}
