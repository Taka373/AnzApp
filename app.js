const levels = {
    '二十段': { digits: 3, count: 15, speed: 1.5 },
    '十九段': { digits: 3, count: 15, speed: 1.6 },
    '十八段': { digits: 3, count: 15, speed: 1.7 },
    '十七段': { digits: 3, count: 15, speed: 1.8 },
    '十六段': { digits: 3, count: 15, speed: 1.9 },
    '十五段': { digits: 3, count: 15, speed: 2.0 },
    '十四段': { digits: 3, count: 15, speed: 2.2 },
    '十三段': { digits: 3, count: 15, speed: 2.4 },
    '十二段': { digits: 3, count: 15, speed: 2.6 },
    '十一段': { digits: 3, count: 15, speed: 2.8 },
    '十段': { digits: 3, count: 15, speed: 3.0 },
    '九段': { digits: 3, count: 15, speed: 4.5 },
    '八段': { digits: 3, count: 15, speed: 6.0 },
    '七段': { digits: 3, count: 15, speed: 8.0 },
    '六段': { digits: 3, count: 12, speed: 8.0 },
    '五段': { digits: 3, count: 10, speed: 7.0 },
    '四段': { digits: 3, count: 8, speed: 6.0 },
    '三段': { digits: 3, count: 6, speed: 5.0 },
    '二段': { digits: 3, count: 4, speed: 4.0 },
    '初段': { digits: 2, count: 15, speed: 10.0 },
    '1級': { digits: 2, count: 15, speed: 13.0 },
    '2級': { digits: 2, count: 12, speed: 12.0 },
    '3級': { digits: 2, count: 10, speed: 12.0 },
    '4級': { digits: 2, count: 8, speed: 11.0 },
    '5級': { digits: 2, count: 7, speed: 10.0 },
    '6級': { digits: 2, count: 6, speed: 9.0 },
    '7級': { digits: 2, count: 5, speed: 8.0 },
    '8級': { digits: 2, count: 4, speed: 7.0 },
    '9級': { digits: 2, count: 3, speed: 6.0 },
    '10級': { digits: 2, count: 2, speed: 4.0 },
    '11級': { digits: 2, count: 15, speed: 15.0, noCarry: true },
    '12級': { digits: 2, count: 10, speed: 10.0, noCarry: true },
    '13級': { digits: 1, count: 20, speed: 15.0, noCarry: true },
    '14級': { digits: 1, count: 15, speed: 15.0, noCarry: true },
    '15級': { digits: 1, count: 12, speed: 15.0, noCarry: true },
    '16級': { digits: 1, count: 10, speed: 12.0, noCarry: true },
    '17級': { digits: 1, count: 8, speed: 10.0, noCarry: true },
    '18級': { digits: 1, count: 5, speed: 8.0, noCarry: true },
    '19級': { digits: 1, count: 3, speed: 6.0, noCarry: true },
    '20級': { digits: 1, count: 3, speed: 6.0, noCarry: true },
};

const app = document.getElementById('app');

function showTopScreen() {
    app.innerHTML = `
        <h1>AnzApp</h1>
        <button id="dan-kyu-mode">段・級モード</button>
        <button id="custom-mode">カスタムモード</button>
        <button id="records-button">成績記録</button>
        <button id="settings-button">設定</button>
    `;

    document.getElementById('dan-kyu-mode').addEventListener('click', showDanKyuScreen);
    document.getElementById('custom-mode').addEventListener('click', showCustomScreen);
    document.getElementById('records-button').addEventListener('click', showRecordsScreen);
    document.getElementById('settings-button').addEventListener('click', showSettingsScreen);
}

function showDanKyuScreen() {
    const records = JSON.parse(localStorage.getItem('anzapp_records')) || [];
    const levelButtons = Object.keys(levels).map(level => {
        const levelRecords = records.filter(r => r.settings.speed === levels[level].speed && r.settings.digits === levels[level].digits && r.settings.count === levels[level].count);
        const last10 = levelRecords.slice(-10);
        const passed = levelRecords.length >= 50 && last10.filter(r => r.correct).length >= 9;
        return `<button class="level-button" data-level="${level}">${level} ${passed ? '✅' : ''}</button>`;
    }).join('');

    app.innerHTML = `
        <h1>段・級モード</h1>
        <div class="level-select">
            ${levelButtons}
        </div>
        <button id="back-button">戻る</button>
    `;

    document.querySelectorAll('.level-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const level = e.target.dataset.level;
            const settings = levels[level];
            settings.mode = 'dan-kyu';
            startGame(settings);
        });
    });

    document.getElementById('back-button').addEventListener('click', showTopScreen);
}

function showCustomScreen() {
    app.innerHTML = `
        <h1>カスタムモード</h1>
        <div id="custom-mode-form">
            <div>
                <label for="digits">桁数:</label>
                <select id="digits">
                    <option value="1">1桁</option>
                    <option value="2">2桁</option>
                    <option value="3">3桁</option>
                </select>
            </div>
            <div>
                <label for="count">口数:</label>
                <input type="number" id="count" min="1" max="50" value="10">
            </div>
            <div>
                <label for="speed">表示速度:</label>
                <select id="speed">
                    ${Object.keys(levels).map(level => `<option value="${levels[level].speed}">${level}の速度</option>`).join('')}
                </select>
            </div>
        </div>
        <button id="start-custom-game">スタート</button>
        <button id="back-button">戻る</button>
    `;

    document.getElementById('start-custom-game').addEventListener('click', () => {
        const settings = {
            digits: parseInt(document.getElementById('digits').value),
            count: parseInt(document.getElementById('count').value),
            speed: parseFloat(document.getElementById('speed').value),
            mode: 'custom'
        };
        startGame(settings);
    });

    document.getElementById('back-button').addEventListener('click', showTopScreen);
}

function startGame(settings) {
    let numbers = [];
    let sum = 0;

    if (settings.noCarry) {
        let currentSum = 0;
        for (let i = 0; i < settings.count; i++) {
            let num;
            do {
                const min = Math.pow(10, settings.digits - 1);
                const max = Math.pow(10, settings.digits) - 1;
                num = Math.floor(Math.random() * (max - min + 1)) + min;
            } while (hasCarry(currentSum, num));
            numbers.push(num);
            currentSum += num;
        }
        sum = currentSum;
    } else {
        for (let i = 0; i < settings.count; i++) {
            const min = Math.pow(10, settings.digits - 1);
            const max = Math.pow(10, settings.digits) - 1;
            const num = Math.floor(Math.random() * (max - min + 1)) + min;
            numbers.push(num);
            sum += num;
        }
    }

    let currentIndex = 0;
    app.innerHTML = `<div id="number-display"></div>`;
    const numberDisplay = document.getElementById('number-display');

    const interval = setInterval(() => {
        if (currentIndex < numbers.length) {
            numberDisplay.textContent = numbers[currentIndex];
            currentIndex++;
        } else {
            clearInterval(interval);
            showAnswerScreen(sum, settings);
        }
    }, settings.speed * 1000 / settings.count);
}

function hasCarry(a, b) {
    if (a < b) [a, b] = [b, a];

    while (b > 0) {
        let a_digit = a % 10;
        let b_digit = b % 10;
        if (a_digit + b_digit >= 10) {
            return true;
        }
        a = Math.floor(a / 10);
        b = Math.floor(b / 10);
    }
    return false;
}

function showAnswerScreen(correctSum, settings) {
    app.innerHTML = `
        <h1>答えを入力してください</h1>
        <input type="text" inputmode="numeric" id="answer">
        <button id="check-answer">決定</button>
    `;

    document.getElementById('check-answer').addEventListener('click', () => {
        const userAnswer = document.getElementById('answer').value;
        const halfWidthUserAnswer = userAnswer.replace(/[０-９]/g, function(s) {
            return String.fromCharCode(s.charCodeAt(0) - 0xFEE0);
        });
        const result = {
            date: new Date(),
            mode: settings.mode === 'dan-kyu' ? '段・級' : 'カスタム',
            settings: settings,
            correct: parseInt(halfWidthUserAnswer) === correctSum,
            userAnswer: parseInt(halfWidthUserAnswer),
            correctSum: correctSum
        };
        saveResult(result);
        showResultScreen(result, settings);
    });
}

function showResultScreen(result, settings) {
    if (result.correct) {
        app.innerHTML = `
            <div class="result-screen correct">
                <div class="petal-container"></div>
                <h1>正解！</h1>
                <p>おめでとうございます！</p>
                <button id="try-again">もう一度挑戦</button>
                <button id="next-question">タイトル画面へ</button>
            </div>
        `;
        animatePetals();
    } else {
        app.innerHTML = `
            <div class="result-screen incorrect">
                <h1>残念！</h1>
                <p>正解は ${result.correctSum} でした。</p>
                <button id="try-again">もう一度挑戦</button>
                <button id="next-question">タイトル画面へ</button>
            </div>
        `;
    }
    document.getElementById('next-question').addEventListener('click', showTopScreen);
    document.getElementById('try-again').addEventListener('click', () => startGame(settings));
}

function animatePetals() {
    const container = document.querySelector('.petal-container');
    for (let i = 0; i < 30; i++) {
        const petal = document.createElement('div');
        petal.classList.add('petal');
        petal.style.left = `${Math.random() * 100}vw`;
        petal.style.animationDuration = `${Math.random() * 2 + 3}s`;
        petal.style.animationDelay = `${Math.random() * 2}s`;
        container.appendChild(petal);
    }
}

function saveResult(result) {
    const records = JSON.parse(localStorage.getItem('anzapp_records')) || [];
    records.push(result);
    localStorage.setItem('anzapp_records', JSON.stringify(records));
}

function showRecordsScreen() {
    const records = JSON.parse(localStorage.getItem('anzapp_records')) || [];
    const recordsTable = records.map(record => {
        return `
            <tr>
                <td>${new Date(record.date).toLocaleString()}</td>
                <td>${record.mode}</td>
                <td>${record.settings.digits}桁, ${record.settings.count}口, ${record.settings.speed}秒</td>
                <td>${record.correct ? '正解' : '不正解'}</td>
            </tr>
        `;
    }).join('');

    const levelData = {};
    Object.keys(levels).forEach(level => {
        const levelRecords = records.filter(r => r.settings.speed === levels[level].speed && r.settings.digits === levels[level].digits && r.settings.count === levels[level].count);
        if (levelRecords.length > 0) {
            const correctCount = levelRecords.filter(r => r.correct).length;
            levelData[level] = (correctCount / levelRecords.length) * 100;
        }
    });

    const chartBars = Object.keys(levelData).map(level => {
        return `
            <div class="chart-bar-container">
                <div class="chart-bar" style="height: ${levelData[level]}%"></div>
                <div class="chart-label">${level}</div>
            </div>
        `;
    }).join('');

    app.innerHTML = `
        <h1>成績記録</h1>
        <div class="chart-container">
            ${chartBars}
        </div>
        <table>
            <thead>
                <tr>
                    <th>日時</th>
                    <th>モード</th>
                    <th>設定</th>
                    <th>正誤</th>
                </tr>
            </thead>
            <tbody>
                ${recordsTable}
            </tbody>
        </table>
        <button id="back-button">戻る</button>
    `;

    document.getElementById('back-button').addEventListener('click', showTopScreen);
}

function showSettingsScreen() {
    app.innerHTML = `
        <h1>設定</h1>
        <button id="reset-data">成績データをリセット</button>
        <button id="back-button">戻る</button>
    `;

    document.getElementById('reset-data').addEventListener('click', () => {
        if (confirm('本当に成績データをリセットしますか？')) {
            localStorage.removeItem('anzapp_records');
            alert('成績データをリセットしました。');
            showTopScreen();
        }
    });

    document.getElementById('back-button').addEventListener('click', showTopScreen);
}

showTopScreen();
