let gameState = {
    startTime: null,
    currentPuzzle: 1,
    completedPuzzles: 0,
    timerInterval: null,
    zipGrid: Array(6).fill().map(() => Array(6).fill(null)),
    zipPath: [],
    zipDrawing: false,
    zipNumbers: [
        {num: 1, row: 0, col: 0},
        {num: 2, row: 2, col: 5},
        {num: 3, row: 5, col: 1},
        {num: 4, row: 1, col: 2},
        {num: 5, row: 4, col: 4},
        {num: 6, row: 2, col: 1},
        {num: 7, row: 3, col: 2}
    ],
    queensGrid: Array(6).fill().map(() => Array(6).fill(false)),
    queensRegions: [
        [0,0,0,1,1,1],
        [0,0,1,1,1,2],
        [3,0,1,2,2,2],
        [3,3,4,4,2,2],
        [3,3,4,4,5,5],
        [3,4,4,5,5,5]
    ],
    tangoGrid: Array(6).fill().map(() => Array(6).fill(null)),
    tangoFixed: [
        [0,0,0], [0,3,1], [1,0,0], [1,2,0], [2,1,1], 
        [2,4,0], [3,3,0], [4,0,1], [4,5,0], [5,2,1]
    ],
    tangoSolution: [
        [0,0,1,1,0,1],
        [0,1,0,0,1,1],
        [1,1,0,1,0,0],
        [0,0,1,0,1,1],
        [1,1,0,0,1,0],
        [1,0,1,1,0,0]
    ],
    answers: {
        1: '26.955',
        2: 'Формула 1',
        3: 'Я',
        4: 'Артем'
    }
};

function startGame() {
    document.getElementById('welcomePage').classList.add('hidden');
    document.getElementById('gamePage').classList.remove('hidden');
    
    gameState.startTime = Date.now();
    startTimer();
    
    initZip();
    initQueens();
    initTango();
}

function startTimer() {
    gameState.timerInterval = setInterval(() => {
        const elapsed = Date.now() - gameState.startTime;
        const remaining = Math.max(0, 2.5 * 60 * 1000 - elapsed);
        
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        
        const timerElement = document.getElementById('timer');
        timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        if (remaining < 2 * 60 * 1000) {
            timerElement.style.color = '#ff6b6b';
        }
        
        if (remaining === 0) {
            clearInterval(gameState.timerInterval);
            finishGame(false);
        }
    }, 100);
}

function updateProgress() {
    document.getElementById('progress').textContent = `${gameState.completedPuzzles}/7`;
}

function showNextPuzzle() {
    const current = document.getElementById(`puzzle${gameState.currentPuzzle}`);
    current.classList.add('hidden');
    
    gameState.currentPuzzle++;
    
    if (gameState.currentPuzzle <= 7) {
        const next = document.getElementById(`puzzle${gameState.currentPuzzle}`);
        next.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        finishGame(true);
    }
}

// ==================== ZIP PUZZLE ====================

function initZip() {
    const grid = document.getElementById('zipGrid');
    grid.innerHTML = '';
    
    for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
            const cell = document.createElement('div');
            cell.className = 'zip-cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            const numberData = gameState.zipNumbers.find(n => n.row === row && n.col === col);
            if (numberData) {
                cell.textContent = numberData.num;
                cell.classList.add('has-number');
            }
            
            // Mouse events
            cell.addEventListener('mousedown', startDrawing);
            cell.addEventListener('mouseenter', continueDrawing);
            cell.addEventListener('mouseup', stopDrawing);
            
            // Touch events for mobile
            cell.addEventListener('touchstart', handleTouchStart, {passive: false});
            cell.addEventListener('touchmove', handleTouchMove, {passive: false});
            cell.addEventListener('touchend', stopDrawing);
            
            grid.appendChild(cell);
        }
    }
    
    document.addEventListener('mouseup', stopDrawing);
    document.addEventListener('touchend', stopDrawing);
}

function handleTouchStart(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    if (element && element.classList.contains('zip-cell')) {
        startDrawing({target: element});
    }
}

function handleTouchMove(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const element = document.elementFromPoint(touch.clientX, touch.clientY);
    if (element && element.classList.contains('zip-cell')) {
        continueDrawing({target: element});
    }
}

function startDrawing(e) {
    const cell = e.target;
    if (!cell.classList.contains('zip-cell')) return;
    
    gameState.zipDrawing = true;
    gameState.zipPath = [];
    
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    gameState.zipPath.push([row, col]);
    
    updateZipVisuals();
}

function continueDrawing(e) {
    if (!gameState.zipDrawing) return;
    
    const cell = e.target;
    if (!cell.classList.contains('zip-cell')) return;
    
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    
    const lastCell = gameState.zipPath[gameState.zipPath.length - 1];
    if (!lastCell) return;
    
    const rowDiff = Math.abs(row - lastCell[0]);
    const colDiff = Math.abs(col - lastCell[1]);
    
    if (rowDiff + colDiff === 1) {
        const alreadyInPath = gameState.zipPath.some(([r, c]) => r === row && c === col);
        if (!alreadyInPath) {
            gameState.zipPath.push([row, col]);
            updateZipVisuals();
        }
    }
}

function stopDrawing() {
    gameState.zipDrawing = false;
}

function updateZipVisuals() {
    const cells = document.querySelectorAll('#zipGrid .zip-cell');
    cells.forEach(cell => {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const inPath = gameState.zipPath.some(([r, c]) => r === row && c === col);
        
        if (inPath) {
            cell.classList.add('in-path');
        } else if (!cell.classList.contains('has-number')) {
            cell.classList.remove('in-path');
        }
        
        const numberData = gameState.zipNumbers.find(n => n.row === row && n.col === col);
        if (numberData) {
            cell.textContent = numberData.num;
        }
    });
}

function resetZip() {
    gameState.zipPath = [];
    updateZipVisuals();
    document.getElementById('feedback1').classList.add('hidden');
}

function checkZip() {
    const correctPath = [
        [0,0],[0,1],[0,2],[0,3],[0,4],[0,5],
        [1,5],[2,5],[3,5],[4,5],[5,5],
        [5,4],[5,3],[5,2],[5,1],[5,0],
        [4,0],[3,0],[2,0],[1,0],
        [1,1],[1,2],[1,3],[1,4],
        [2,4],[3,4],[4,4],
        [4,3],[4,2],[4,1],
        [3,1],[2,1],
        [2,2],[2,3],
        [3,3],[3,2]
    ];
    
    const feedback = document.getElementById('feedback1');
    
    console.log('Длина пути:', gameState.zipPath.length, 'ожидается:', correctPath.length);
    console.log('Ваш путь:', gameState.zipPath);
    console.log('Правильный путь:', correctPath);
    
    if (gameState.zipPath.length === correctPath.length &&
        gameState.zipPath.every(([r, c], i) => 
            correctPath[i][0] === r && correctPath[i][1] === c)) {
        feedback.textContent = '✓ Правильно! Переходим к следующей головоломке!';
        feedback.className = 'feedback correct';
        feedback.classList.remove('hidden');
        
        gameState.completedPuzzles++;
        updateProgress();
        
        setTimeout(() => showNextPuzzle(), 1500);
    } else {
        feedback.textContent = '✗ Попробуй еще раз! Путь должен идти по спирали через все клетки.';
        feedback.className = 'feedback incorrect';
        feedback.classList.remove('hidden');
    }
}

// ==================== QUEENS PUZZLE ====================

function initQueens() {
    const grid = document.getElementById('queensGrid');
    grid.innerHTML = '';
    
    const regionColors = [
        '#FFB6C1', '#FFD700', '#98FB98', 
        '#87CEEB', '#DDA0DD', '#F0E68C'
    ];
    
    for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
            const cell = document.createElement('div');
            cell.className = 'queens-cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            const region = gameState.queensRegions[row][col];
            cell.style.backgroundColor = regionColors[region];
            
            cell.addEventListener('click', () => toggleQueen(row, col));
            
            grid.appendChild(cell);
        }
    }
}

function toggleQueen(row, col) {
    gameState.queensGrid[row][col] = !gameState.queensGrid[row][col];
    updateQueensVisuals();
}

function updateQueensVisuals() {
    const cells = document.querySelectorAll('#queensGrid .queens-cell');
    cells.forEach(cell => {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        cell.textContent = gameState.queensGrid[row][col] ? '♛' : '';
    });
}

function resetQueens() {
    gameState.queensGrid = Array(6).fill().map(() => Array(6).fill(false));
    updateQueensVisuals();
    document.getElementById('feedback2').classList.add('hidden');
}

function checkQueens() {
    const correctPositions = [[0,1],[1,3],[2,5],[3,0],[4,2],[5,4]];
    const feedback = document.getElementById('feedback2');
    
    let placedQueens = [];
    for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
            if (gameState.queensGrid[r][c]) {
                placedQueens.push([r, c]);
            }
        }
    }
    
    if (placedQueens.length === 6 &&
        placedQueens.every(([r, c]) => 
            correctPositions.some(([cr, cc]) => cr === r && cc === c))) {
        feedback.textContent = '✓ Отлично! Все ферзи расставлены правильно!';
        feedback.className = 'feedback correct';
        feedback.classList.remove('hidden');
        
        gameState.completedPuzzles++;
        updateProgress();
        
        setTimeout(() => showNextPuzzle(), 1500);
    } else {
        feedback.textContent = '✗ Неправильно. Проверь: в каждом регионе, строке и столбце должен быть ровно один ферзь.';
        feedback.className = 'feedback incorrect';
        feedback.classList.remove('hidden');
    }
}

// ==================== TANGO PUZZLE ====================

function initTango() {
    const grid = document.getElementById('tangoGrid');
    grid.innerHTML = '';
    
    gameState.tangoFixed.forEach(([row, col, val]) => {
        gameState.tangoGrid[row][col] = val;
    });
    
    for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
            const cell = document.createElement('div');
            cell.className = 'tango-cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            const isFixed = gameState.tangoFixed.some(([r, c]) => r === row && c === col);
            if (isFixed) {
                cell.classList.add('fixed');
            } else {
                cell.addEventListener('click', () => toggleTangoCell(row, col));
            }
            
            grid.appendChild(cell);
        }
    }
    
    updateTangoVisuals();
}

function toggleTangoCell(row, col) {
    const current = gameState.tangoGrid[row][col];
    
    if (current === null) {
        gameState.tangoGrid[row][col] = 1;
    } else if (current === 1) {
        gameState.tangoGrid[row][col] = 0;
    } else {
        gameState.tangoGrid[row][col] = null;
    }
    
    updateTangoVisuals();
}

function updateTangoVisuals() {
    const cells = document.querySelectorAll('#tangoGrid .tango-cell');
    cells.forEach(cell => {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const value = gameState.tangoGrid[row][col];
        
        if (value === 0) {
            cell.innerHTML = '<span class="moon">●</span>';
            cell.classList.add('filled');
        } else if (value === 1) {
            cell.innerHTML = '<span class="sun">●</span>';
            cell.classList.add('filled');
        } else {
            cell.textContent = '';
            cell.classList.remove('filled');
        }
    });
}

function resetTango() {
    gameState.tangoGrid = Array(6).fill().map(() => Array(6).fill(null));
    gameState.tangoFixed.forEach(([row, col, val]) => {
        gameState.tangoGrid[row][col] = val;
    });
    updateTangoVisuals();
    document.getElementById('feedback3').classList.add('hidden');
}

function checkTango() {
    const feedback = document.getElementById('feedback3');
    
    const isCorrect = gameState.tangoGrid.every((row, r) =>
        row.every((val, c) => val === gameState.tangoSolution[r][c])
    );
    
    if (isCorrect) {
        feedback.textContent = '✓ Превосходно! Головоломка решена!';
        feedback.className = 'feedback correct';
        feedback.classList.remove('hidden');
        
        gameState.completedPuzzles++;
        updateProgress();
        
        setTimeout(() => showNextPuzzle(), 1500);
    } else {
        feedback.textContent = '✗ Еще не то. Проверь: равное количество в строках/столбцах, нет трех подряд.';
        feedback.className = 'feedback incorrect';
        feedback.classList.remove('hidden');
    }
}

// ==================== QUESTIONS ====================

function checkAnswer(questionNum, selectedAnswer) {
    const feedback = document.getElementById(`feedback${questionNum + 3}`);
    const correctAnswer = gameState.answers[questionNum];
    
    if (selectedAnswer === correctAnswer) {
        feedback.textContent = '✓ Правильно!';
        feedback.className = 'feedback correct';
        feedback.classList.remove('hidden');
        
        gameState.completedPuzzles++;
        updateProgress();
        
        const buttons = document.querySelectorAll(`#puzzle${questionNum + 3} .option-btn`);
        buttons.forEach(btn => btn.disabled = true);
        
        setTimeout(() => showNextPuzzle(), 1500);
    } else {
        feedback.textContent = '✗ Неправильно, попробуй еще раз!';
        feedback.className = 'feedback incorrect';
        feedback.classList.remove('hidden');
        
        setTimeout(() => {
            feedback.classList.add('hidden');
        }, 2000);
    }
}

// ==================== FINISH ====================

function finishGame(success) {
    clearInterval(gameState.timerInterval);
    
    document.getElementById('gamePage').classList.add('hidden');
    
    const resultPage = document.getElementById('resultPage');
    resultPage.classList.remove('hidden');
    
    if (!success) {
        resultPage.classList.add('failure');
        document.querySelector('.result-icon').textContent = '⏱️';
        document.querySelector('.result-title').textContent = 'Время вышло!';
        document.querySelector('.result-message').textContent = 'Не расстраивайся! Попробуй еще раз!';
        document.querySelector('.voucher-box h3').textContent = 'Попробуй снова!';
        document.querySelector('.voucher-box p').textContent = 'У тебя обязательно получится!';
        document.querySelector('.btn-voucher').style.display = 'none';
    } else {
        const elapsed = Date.now() - gameState.startTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        document.getElementById('finalTime').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}

function downloadVoucher() {
    window.open('voucher.pdf', '_blank');
}
