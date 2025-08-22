document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const screens = {
        home: document.getElementById('home-screen'),
        settings: document.getElementById('settings-screen'),
        game: document.getElementById('game-screen'),
        result: document.getElementById('result-screen'),
    };
    const themeToggleButton = document.getElementById('theme-toggle-button');
    const backButtons = document.querySelectorAll('.back-button');

    // --- Home Screen ---
    const danKyuModeButton = document.getElementById('dan-kyu-mode');
    const customModeButton = document.getElementById('custom-mode');

    // --- Settings Screen ---
    const digitsSlider = document.getElementById('digits-slider');
    const countSlider = document.getElementById('count-slider');
    const speedSlider = document.getElementById('speed-slider');
    const digitsValue = document.getElementById('digits-value');
    const countValue = document.getElementById('count-value');
    const speedValue = document.getElementById('speed-value');
    const startCustomGameButton = document.getElementById('start-custom-game');

    // --- Game Screen ---
    const progressBar = document.getElementById('progress-bar');
    const numberDisplay = document.getElementById('number-display');
    const inputContainer = document.getElementById('input-container');
    const answerInput = document.getElementById('answer-input');
    const submitAnswerButton = document.getElementById('submit-answer');

    // --- Result Screen ---
    const confettiContainer = document.getElementById('confetti-container');
    const resultTitle = document.getElementById('result-title');
    const correctAnswerEl = document.getElementById('correct-answer');
    const userAnswerEl = document.getElementById('user-answer');
    const correctCountEl = document.getElementById('correct-count');
    const totalCountEl = document.getElementById('total-count');
    const accuracyRateEl = document.getElementById('accuracy-rate');
    const retryButton = document.getElementById('retry-button');

    // --- App State ---
    let currentScreen = 'home';
    let gameSettings = {};
    let numbers = [];
    let correctSum = 0;
    let gameInterval;
    let sessionHistory = { correct: 0, total: 0 };

    // --- Functions ---

    const showScreen = (screenName) => {
        Object.values(screens).forEach(screen => screen.classList.remove('active'));
        screens[screenName].classList.add('active');
        currentScreen = screenName;
    };

    const updateSliderValues = () => {
        digitsValue.textContent = `${digitsSlider.value}`;
        countValue.textContent = `${countSlider.value}`;
        speedValue.textContent = `${parseFloat(speedSlider.value).toFixed(1)}`;
    };

    const startGame = (settings) => {
        gameSettings = settings;
        numbers = [];
        correctSum = 0;

        for (let i = 0; i < settings.count; i++) {
            const min = Math.pow(10, settings.digits - 1);
            const max = Math.pow(10, settings.digits) - 1;
            const num = Math.floor(Math.random() * (max - min + 1)) + min;
            numbers.push(num);
            correctSum += num;
        }

        let currentIndex = 0;
        numberDisplay.textContent = '';
        inputContainer.classList.add('hidden');
        answerInput.value = '';
        showScreen('game');

        const intervalTime = (settings.speed / settings.count) * 1000;

        gameInterval = setInterval(() => {
            if (currentIndex < numbers.length) {
                numberDisplay.textContent = numbers[currentIndex];
                currentIndex++;
                progressBar.style.width = `${(currentIndex / numbers.length) * 100}%`;
            } else {
                clearInterval(gameInterval);
                numberDisplay.textContent = '？';
                inputContainer.classList.remove('hidden');
                answerInput.focus();
            }
        }, intervalTime);
    };

    const checkAnswer = () => {
        const userAnswer = parseInt(answerInput.value, 10);
        const isCorrect = userAnswer === correctSum;

        sessionHistory.total++;
        if (isCorrect) {
            sessionHistory.correct++;
            resultTitle.textContent = '大正解！🎉';
            triggerConfetti();
        } else {
            resultTitle.textContent = 'おしい！';
        }

        correctAnswerEl.textContent = correctSum;
        userAnswerEl.textContent = isNaN(userAnswer) ? '無回答' : userAnswer;
        correctCountEl.textContent = sessionHistory.correct;
        totalCountEl.textContent = sessionHistory.total;
        accuracyRateEl.textContent = ((sessionHistory.correct / sessionHistory.total) * 100).toFixed(0);
        
        showScreen('result');
    };

    const triggerConfetti = () => {
        confettiContainer.innerHTML = '';
        const colors = ['#FF6347', '#4682B4', '#32CD32', '#FFD700', '#6A5ACD'];
        for (let i = 0; i < 100; i++) {
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');
            confetti.style.left = `${Math.random() * 100}%`;
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = `${Math.random() * 0.2}s`;
            confetti.style.animationDuration = `${Math.random() * 2 + 2}s`;
            confettiContainer.appendChild(confetti);
        }
    };

    // --- Event Listeners ---
    themeToggleButton.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
    });

    backButtons.forEach(button => {
        button.addEventListener('click', () => showScreen('home'));
    });

    danKyuModeButton.addEventListener('click', () => {
        // For simplicity, starting a default game. A level selection screen can be added here.
        startGame({ digits: 2, count: 10, speed: 1.5 });
    });

    customModeButton.addEventListener('click', () => {
        updateSliderValues();
        showScreen('settings');
    });

    [digitsSlider, countSlider, speedSlider].forEach(slider => {
        slider.addEventListener('input', updateSliderValues);
    });

    startCustomGameButton.addEventListener('click', () => {
        const settings = {
            digits: parseInt(digitsSlider.value),
            count: parseInt(countSlider.value),
            speed: parseFloat(speedSlider.value),
        };
        startGame(settings);
    });

    submitAnswerButton.addEventListener('click', checkAnswer);
    answerInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') checkAnswer();
    });

    retryButton.addEventListener('click', () => {
        startGame(gameSettings);
    });

    // --- Initial Setup ---
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-theme');
    }
    showScreen('home');
});