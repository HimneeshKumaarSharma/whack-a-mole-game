class WhackAMoleGame {
    constructor() {
        this.score = 0;
        this.timeLeft = 30;
        this.gameActive = false;
        this.moleTimer = null;
        this.countdownTimer = null;
        this.currentMole = null;
        this.difficulty = 'medium';
        this.difficultySettings = {
            easy: { minTime: 1000, maxTime: 2000, moleUpTime: 1500 },
            medium: { minTime: 600, maxTime: 1200, moleUpTime: 1000 },
            hard: { minTime: 400, maxTime: 800, moleUpTime: 700 }
        };
        
        this.initElements();
        this.initEventListeners();
    }
    
    initElements() {
        this.scoreElement = document.getElementById('score');
        this.timeElement = document.getElementById('time');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.themeToggleBtn = document.getElementById('themeToggle');
        this.difficultySelect = document.getElementById('difficulty');
        this.gameOverScreen = document.getElementById('gameOver');
        this.finalScoreElement = document.getElementById('finalScore');
        this.welcomeScreen = document.getElementById('welcomeScreen');
        this.playerNameInput = document.getElementById('playerNameInput');
        this.startFromWelcomeBtn = document.getElementById('startFromWelcomeBtn');
        this.gameTimeInput = document.getElementById('gameTimeInput');
        this.customTimeInput = document.getElementById('customTimeInput');
        this.holes = document.querySelectorAll('.hole');
        this.moles = document.querySelectorAll('.mole');
        this.playerName = 'Player';
        this.gameDuration = 30;
    }
    
    initEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.stopBtn.addEventListener('click', () => this.stopGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.playAgainBtn.addEventListener('click', () => {
            this.gameOverScreen.classList.remove('show');
            this.showWelcomeScreen();
        });
        
        this.startFromWelcomeBtn.addEventListener('click', () => this.startFromWelcome());
        
        this.playerNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.startFromWelcome();
            }
        });
        
        this.gameTimeInput.addEventListener('change', (e) => {
            if (e.target.value === 'custom') {
                this.customTimeInput.style.display = 'inline-block';
                this.customTimeInput.focus();
            } else {
                this.customTimeInput.style.display = 'none';
            }
        });
        
        this.customTimeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.startFromWelcome();
            }
        });
        
        this.themeToggleBtn.addEventListener('click', () => this.toggleTheme());
        
        this.difficultySelect.addEventListener('change', (e) => {
            this.difficulty = e.target.value;
        });
        
        this.moles.forEach((mole, index) => {
            mole.addEventListener('click', () => this.whackMole(index));
        });
        
        // Load saved theme
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
            this.themeToggleBtn.textContent = '☀️ Light Mode';
        }
        
        // Load saved player name
        const savedName = localStorage.getItem('playerName');
        if (savedName) {
            this.playerName = savedName;
            this.playerNameInput.value = savedName;
        }
        
        // Load saved game time
        const savedTime = localStorage.getItem('gameDuration');
        if (savedTime) {
            this.gameDuration = parseInt(savedTime);
            if (savedTime >= 10 && savedTime <= 300) {
                // Check if it matches any preset options
                const presetOptions = ['15', '30', '45', '60'];
                if (presetOptions.includes(savedTime)) {
                    this.gameTimeInput.value = savedTime;
                } else {
                    this.gameTimeInput.value = 'custom';
                    this.customTimeInput.value = savedTime;
                    this.customTimeInput.style.display = 'inline-block';
                }
            }
        }
        
        // Show welcome screen initially
        this.showWelcomeScreen();
    }
    
    showWelcomeScreen() {
        this.welcomeScreen.classList.remove('hidden');
        this.gameOverScreen.classList.remove('show');
        this.resetGame();
        
        // Update welcome message with player name
        const welcomeMessage = this.welcomeScreen.querySelector('p');
        if (this.playerName && this.playerName !== 'Player') {
            welcomeMessage.textContent = `Hello, ${this.playerName}! Get ready for an exciting mole-whacking adventure!`;
        } else {
            welcomeMessage.textContent = 'Hello, Player! Get ready for an exciting mole-whacking adventure!';
        }
    }
    
    startFromWelcome() {
        // Get and save player name
        const inputName = this.playerNameInput.value.trim();
        if (inputName) {
            this.playerName = inputName;
            localStorage.setItem('playerName', inputName);
        }
        
        // Get and save game time
        let selectedTime = this.gameTimeInput.value;
        if (selectedTime === 'custom') {
            const customTime = parseInt(this.customTimeInput.value);
            if (customTime >= 10 && customTime <= 300) {
                this.gameDuration = customTime;
                localStorage.setItem('gameDuration', customTime.toString());
            } else {
                alert('Please enter a time between 10 and 300 seconds');
                this.customTimeInput.focus();
                return;
            }
        } else {
            this.gameDuration = parseInt(selectedTime);
            localStorage.setItem('gameDuration', selectedTime);
        }
        
        // Update instruction text with selected time
        const instructionText = this.welcomeScreen.querySelector('.instructions li:nth-child(3)');
        instructionText.textContent = `⏱️ You have ${this.gameDuration} seconds to score as many points as possible`;
        
        // Hide welcome screen and start game
        this.welcomeScreen.classList.add('hidden');
        this.startGame();
    }
    
    startGame() {
        if (this.gameActive) return;
        
        this.gameActive = true;
        this.score = 0;
        this.timeLeft = this.gameDuration;
        this.updateScore();
        this.updateTime();
        
        // Reset game over title
        const gameOverTitle = this.gameOverScreen.querySelector('h2');
        gameOverTitle.textContent = 'Game Over!';
        
        this.startBtn.disabled = true;
        this.stopBtn.disabled = false;
        this.difficultySelect.disabled = true;
        
        this.startCountdown();
        this.startMoleAppearance();
    }
    
    stopGame() {
        if (!this.gameActive) return;
        
        this.gameActive = false;
        
        clearInterval(this.countdownTimer);
        clearTimeout(this.moleTimer);
        
        this.hideMole();
        
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.difficultySelect.disabled = false;
        
        // Show stopped game message
        this.finalScoreElement.textContent = this.score;
        this.gameOverScreen.classList.add('show');
        
        // Modify the game over message for stopped game
        const gameOverTitle = this.gameOverScreen.querySelector('h2');
        gameOverTitle.textContent = 'Game Stopped!';
        
        // Add player name to game over message
        const gameOverMessage = this.gameOverScreen.querySelector('p');
        gameOverMessage.innerHTML = `${this.playerName}, your final score: <span id="finalScore">${this.score}</span>`;
    }
    
    startCountdown() {
        this.countdownTimer = setInterval(() => {
            this.timeLeft--;
            this.updateTime();
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
    }
    
    startMoleAppearance() {
        const showMole = () => {
            if (!this.gameActive) return;
            
            this.hideMole();
            
            const randomHole = Math.floor(Math.random() * this.holes.length);
            const mole = this.moles[randomHole];
            
            mole.classList.add('up');
            this.currentMole = randomHole;
            
            const settings = this.difficultySettings[this.difficulty];
            const hideTime = settings.moleUpTime;
            
            setTimeout(() => {
                if (this.currentMole === randomHole) {
                    this.hideMole();
                }
            }, hideTime);
            
            const nextShowTime = Math.random() * 
                (settings.maxTime - settings.minTime) + settings.minTime;
            
            this.moleTimer = setTimeout(showMole, nextShowTime);
        };
        
        showMole();
    }
    
    hideMole() {
        if (this.currentMole !== null) {
            this.moles[this.currentMole].classList.remove('up');
            this.currentMole = null;
        }
    }
    
    whackMole(index) {
        if (!this.gameActive || this.currentMole !== index) return;
        
        const mole = this.moles[index];
        if (!mole.classList.contains('up')) return;
        
        mole.classList.add('whacked');
        this.score += 10;
        this.updateScore();
        
        this.playHitSound();
        
        setTimeout(() => {
            mole.classList.remove('up', 'whacked');
            this.currentMole = null;
        }, 300);
    }
    
    playHitSound() {
        const audio = new Audio();
        audio.volume = 0.3;
        
        const oscillator = new (window.AudioContext || window.webkitAudioContext)();
        const gainNode = oscillator.createGain();
        const osc = oscillator.createOscillator();
        
        osc.connect(gainNode);
        gainNode.connect(oscillator.destination);
        
        osc.frequency.value = 800;
        osc.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, oscillator.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, oscillator.currentTime + 0.1);
        
        osc.start(oscillator.currentTime);
        osc.stop(oscillator.currentTime + 0.1);
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
    }
    
    updateTime() {
        this.timeElement.textContent = this.timeLeft;
    }
    
    endGame() {
        this.gameActive = false;
        
        clearInterval(this.countdownTimer);
        clearTimeout(this.moleTimer);
        
        this.hideMole();
        
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.difficultySelect.disabled = false;
        
        this.finalScoreElement.textContent = this.score;
        this.gameOverScreen.classList.add('show');
        
        // Add player name to game over message
        const gameOverMessage = this.gameOverScreen.querySelector('p');
        gameOverMessage.innerHTML = `${this.playerName}, your final score: <span id="finalScore">${this.score}</span>`;
        
        this.playGameOverSound();
    }
    
    playGameOverSound() {
        const oscillator = new (window.AudioContext || window.webkitAudioContext)();
        const gainNode = oscillator.createGain();
        const osc = oscillator.createOscillator();
        
        osc.connect(gainNode);
        gainNode.connect(oscillator.destination);
        
        osc.frequency.value = 300;
        osc.type = 'square';
        
        gainNode.gain.setValueAtTime(0.2, oscillator.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, oscillator.currentTime + 0.5);
        
        osc.start(oscillator.currentTime);
        osc.stop(oscillator.currentTime + 0.5);
    }
    
    toggleTheme() {
        const body = document.body;
        const isDarkMode = body.classList.toggle('dark-mode');
        
        if (isDarkMode) {
            this.themeToggleBtn.textContent = '☀️ Light Mode';
            localStorage.setItem('theme', 'dark');
        } else {
            this.themeToggleBtn.textContent = '🌙 Dark Mode';
            localStorage.setItem('theme', 'light');
        }
    }
    
    resetGame() {
        this.gameActive = false;
        this.score = 0;
        this.timeLeft = this.gameDuration;
        this.currentMole = null;
        
        clearInterval(this.countdownTimer);
        clearTimeout(this.moleTimer);
        
        this.hideMole();
        
        this.updateScore();
        this.updateTime();
        
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.difficultySelect.disabled = false;
        
        this.gameOverScreen.classList.remove('show');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = new WhackAMoleGame();
    
    const style = document.createElement('style');
    style.textContent = `
        .mole.up {
            animation: moleUp 0.3s ease-out;
        }
        
        @keyframes moleUp {
            0% {
                bottom: -80px;
            }
            100% {
                bottom: 20px;
            }
        }
        
        .score, .time {
            transition: transform 0.2s ease;
        }
        
        .score.pulse, .time.pulse {
            transform: scale(1.1);
        }
    `;
    document.head.appendChild(style);
    
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList' || mutation.type === 'characterData') {
                if (mutation.target === game.scoreElement) {
                    game.scoreElement.classList.add('pulse');
                    setTimeout(() => {
                        game.scoreElement.classList.remove('pulse');
                    }, 200);
                }
            }
        });
    });
    
    observer.observe(game.scoreElement, { 
        childList: true, 
        characterData: true, 
        subtree: true 
    });
});
