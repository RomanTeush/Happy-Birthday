let gameState = {
    startTime: null,
    currentPuzzle: 1,
    completedPuzzles: 0,
    timerInterval: null,
    // Zip state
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
    // Queens state
    queensGrid: Array(6).fill().map(() => Array(6).fill(false)),
    queensRegions: [
        [0,0,0,1,1,1],
        [0,0,1,1,1,2],
        [3,0,4,4,2,2],
        [3,3,4,4,2,5],
        [3,3,4,5,5,5],
        [3,3,4,5,5,5]
    ],
    // Tango state (0 = moon, 1 = sun, null = empty)
    tangoGrid: Array(6).fill().map(() => Array(6).fill(null)),
    tangoSolution: [
        [0, 0, 1, 1, 0, 1],
        [0, 1, 0, 0, 1, 1],
        [1, 1, 0, 1, 0, 0],
        [0, 0, 1, 0, 1, 1],
        [1, 1, 0, 0, 1, 0],
        [1, 0, 1, 1, 0, 0]
    ],
    tangoFixed: [
        {row: 0, col: 0, value: 0},
        {row: 0, col: 3, value: 1},
        {row: 1, col: 0, value: 0},
        {row: 1, col: 2, value: 0},
        {row: 2, col: 1, value: 1},
        {row: 2, col: 4, value: 0},
        {row: 3, col: 3, value: 0},
        {row: 4, col: 0, value: 1},
        {row: 4, col: 5, value: 0},
        {row: 5, col: 2, value: 1}
    ]
};

function startGame() {
    document.getElementById('welcomePage').classList.add('hidden');
    document.getElementById('gamePage').classList.remove('hidden');
    gameState.startTime = Date.now();
    startTimer();
    initializeZip();
}

function startTimer() {
    gameState.timerInterval = setInterval(() => {
        const elapsed = Date.now() - gameState.startTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        const timerElement = document.getElementById('timer');
        timerElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        if (minutes >= 2) {
            timerElement.style.color = '#ff6b6b';
        }
    }, 100);
}

function updateProgress() {
    document.getElementById('progress').textContent = `${gameState.completedPuzzles}/3`;
}

// =============== ZIP PUZZLE ===============

function initializeZip() {
    const container = document.getElementById('zipBoard');
    container.innerHTML = '';
    gameState.zipGrid = Array(6).fill().map(() => Array(6).fill(null));
    gameState.zipPath = [];
    gameState.zipDrawing = false;
    
    gameState.zipNumbers.forEach(({num, row, col}) => {
        gameState.zipGrid[row][col] = num;
    });
    
    const grid = document.createElement('div');
    grid.className = 'zip-grid';
    
    for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
            const cell = document.createElement('div');
            cell.className = 'zip-cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            const numberData = gameState.zipNumbers.find(n => n.row === row && n.col === col);
            if (numberData) {
                cell.classList.add('has-number');
                cell.textContent = numberData.num;
            }
            
            cell.addEventListener('mousedown', (e) => handleZipMouseDown(e, row, col));
            cell.addEventListener('mouseenter', (e) => handleZipMouseEnter(e, row, col));
            cell.addEventListener('mouseup', () => handleZipMouseUp());
            
            grid.appendChild(cell);
        }
    }
    
    container.appendChild(grid);
    
    const legend = document.createElement('div');
    legend.className = 'zip-legend';
    legend.innerHTML = '<strong>Правило:</strong> Заполни все клетки, проходя через числа от 1 до 7 по порядку. Финиш должен быть на числе 7.';
    container.appendChild(legend);
    
    renderZip();
    document.addEventListener('mouseup', handleZipMouseUp);
}

function handleZipMouseDown(e, row, col) {
    e.preventDefault();
    const cellValue = gameState.zipGrid[row][col];
    if (gameState.zipPath.length === 0 && cellValue === 1) {
        gameState.zipDrawing = true;
        gameState.zipPath = [[row, col]];
        renderZip();
    } else if (gameState.zipPath.length > 0) {
        const lastPos = gameState.zipPath[gameState.zipPath.length - 1];
        if (lastPos[0] === row && lastPos[1] === col) {
            gameState.zipDrawing = true;
        }
    }
}

function handleZipMouseEnter(e, row, col) {
    if (!gameState.zipDrawing || gameState.zipPath.length === 0) return;
    
    const lastCell = gameState.zipPath[gameState.zipPath.length - 1];
    const [lastRow, lastCol] = lastCell;
    const isAdjacent = (Math.abs(lastRow - row) === 1 && lastCol === col) || 
                       (Math.abs(lastCol - col) === 1 && lastRow === row);
    
    if (!isAdjacent) return;
    
    if (gameState.zipPath.length >= 2) {
        const prevCell = gameState.zipPath[gameState.zipPath.length - 2];
        if (prevCell[0] === row && prevCell[1] === col) {
            gameState.zipPath.pop();
            renderZip();
            return;
        }
    }
    
    const alreadyInPath = gameState.zipPath.some(([r, c]) => r === row && c === col);
    if (alreadyInPath) return;
    
    const cellValue = gameState.zipGrid[row][col];
    const currentNumbers = gameState.zipPath.filter(([r, c]) => gameState.zipGrid[r][c] !== null).length;
    const expectedNextNumber = currentNumbers + 1;
    
    if (cellValue === null || cellValue === expectedNextNumber) {
        gameState.zipPath.push([row, col]);
        renderZip();
    }
}

function handleZipMouseUp() {
    gameState.zipDrawing = false;
}

function renderZip() {
    const cells = document.querySelectorAll('.zip-cell');
    cells.forEach(cell => {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        
        cell.classList.remove('in-path');
        
        const numberData = gameState.zipNumbers.find(n => n.row === row && n.col === col);
        if (numberData) {
            cell.textContent = numberData.num;
        } else {
            cell.textContent = '';
        }
        
        const isInPath = gameState.zipPath.some(([r, c]) => r === row && c === col);
        if (isInPath) {
            cell.classList.add('in-path');
        }
    });
}

function resetZip() {
    initializeZip();
    document.getElementById('feedback1').textContent = '';
    document.getElementById('feedback1').className = 'feedback';
}

function checkZipSolution() {
    if (gameState.zipPath.length !== 36) return false;
    const lastCell = gameState.zipPath[gameState.zipPath.length - 1];
    const [lastRow, lastCol] = lastCell;
    if (gameState.zipGrid[lastRow][lastCol] !== 7) return false;
    
    let currentNum = 1;
    for (let i = 0; i < gameState.zipPath.length; i++) {
        const [row, col] = gameState.zipPath[i];
        const cellValue = gameState.zipGrid[row][col];
        if (cellValue !== null) {
            if (cellValue !== currentNum) return false;
            currentNum++;
        }
    }
    return currentNum === 8;
}

// =============== QUEENS PUZZLE ===============

function initializeQueens() {
    const container = document.getElementById('queensBoard');
    container.innerHTML = '';
    gameState.queensGrid = Array(6).fill().map(() => Array(6).fill(false));
    
    const grid = document.createElement('div');
    grid.className = 'queens-grid';
    
    const regionColors = ['#FFE5E5', '#E5F3FF', '#E5FFE5', '#FFF5E5', '#F3E5FF', '#FFE5F3'];
    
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
    
    container.appendChild(grid);
    
    const legend = document.createElement('div');
    legend.className = 'queens-legend';
    legend.innerHTML = '<strong>Правило:</strong> Расставь 6 ферзей так, чтобы они не атаковали друг друга. В каждом регионе (цвете) должен быть ровно 1 ферзь.';
    container.appendChild(legend);
}

function toggleQueen(row, col) {
    gameState.queensGrid[row][col] = !gameState.queensGrid[row][col];
    renderQueens();
}

function renderQueens() {
    const cells = document.querySelectorAll('.queens-cell');
    cells.forEach(cell => {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        cell.textContent = gameState.queensGrid[row][col] ? '♛' : '';
    });
}

function resetQueens() {
    initializeQueens();
    document.getElementById('feedback2').textContent = '';
    document.getElementById('feedback2').className = 'feedback';
}

function checkQueensSolution() {
    let queenCount = 0;
    const queens = [];
    
    for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
            if (gameState.queensGrid[row][col]) {
                queenCount++;
                queens.push([row, col]);
            }
        }
    }
    
    if (queenCount !== 6) return false;
    
    for (let i = 0; i < queens.length; i++) {
        for (let j = i + 1; j < queens.length; j++) {
            const [r1, c1] = queens[i];
            const [r2, c2] = queens[j];
            
            if (r1 === r2 || c1 === c2) return false;
            if (Math.abs(r1 - r2) === Math.abs(c1 - c2)) return false;
        }
    }
    
    const regionsWithQueens = new Set();
    for (const [row, col] of queens) {
        const region = gameState.queensRegions[row][col];
        if (regionsWithQueens.has(region)) return false;
        regionsWithQueens.add(region);
    }
    
    return regionsWithQueens.size === 6;
}

// =============== TANGO PUZZLE ===============

function initializeTango() {
    const container = document.getElementById('tangoBoard');
    container.innerHTML = '';
    gameState.tangoGrid = Array(6).fill().map(() => Array(6).fill(null));
    
    // Установка фиксированных клеток
    gameState.tangoFixed.forEach(({row, col, value}) => {
        gameState.tangoGrid[row][col] = value;
    });
    
    const grid = document.createElement('div');
    grid.className = 'tango-grid';
    
    for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
            const cell = document.createElement('div');
            cell.className = 'tango-cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            const isFixed = gameState.tangoFixed.some(f => f.row === row && f.col === col);
            if (isFixed) {
                cell.classList.add('fixed');
            } else {
                cell.addEventListener('click', () => toggleTangoCell(row, col));
            }
            
            grid.appendChild(cell);
        }
    }
    
    container.appendChild(grid);
    
    const legend = document.createElement('div');
    legend.className = 'tango-legend';
    legend.innerHTML = '<strong>Правила:</strong> 1) В каждой строке и столбце — 3 луны и 3 солнца. 2) Нельзя ставить три одинаковых подряд. 3) Все строки и столбцы уникальны. 4) Серые клетки зафиксированы.<br>Клик: пусто → солнце → луна → пусто.';
    container.appendChild(legend);
    
    renderTango();
}

function toggleTangoCell(row, col) {
    if (gameState.tangoGrid[row][col] === null) {
        gameState.tangoGrid[row][col] = 1; // sun first
    } else if (gameState.tangoGrid[row][col] === 1) {
        gameState.tangoGrid[row][col] = 0; // then moon
    } else {
        gameState.tangoGrid[row][col] = null; // then empty
    }
    renderTango();
}

function renderTango() {
    const cells = document.querySelectorAll('.tango-cell');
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
    initializeTango();
    document.getElementById('feedback3').textContent = '';
    document.getElementById('feedback3').className = 'feedback';
}

function checkTangoSolution() {
    // Check all cells filled
    for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 6; col++) {
            if (gameState.tangoGrid[row][col] === null) return false;
        }
    }
    
    // Rule 1: Check rows and columns have 3 moons and 3 suns
    for (let i = 0; i < 6; i++) {
        let rowMoons = 0, rowSuns = 0, colMoons = 0, colSuns = 0;
        for (let j = 0; j < 6; j++) {
            if (gameState.tangoGrid[i][j] === 0) rowMoons++;
            if (gameState.tangoGrid[i][j] === 1) rowSuns++;
            if (gameState.tangoGrid[j][i] === 0) colMoons++;
            if (gameState.tangoGrid[j][i] === 1) colSuns++;
        }
        if (rowMoons !== 3 || rowSuns !== 3 || colMoons !== 3 || colSuns !== 3) return false;
    }
    
    // Rule 2: No three in a row (horizontal or vertical)
    for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 4; col++) {
            if (gameState.tangoGrid[row][col] === gameState.tangoGrid[row][col+1] && 
                gameState.tangoGrid[row][col] === gameState.tangoGrid[row][col+2]) {
                return false;
            }
        }
    }
    for (let col = 0; col < 6; col++) {
        for (let row = 0; row < 4; row++) {
            if (gameState.tangoGrid[row][col] === gameState.tangoGrid[row+1][col] && 
                gameState.tangoGrid[row][col] === gameState.tangoGrid[row+2][col]) {
                return false;
            }
        }
    }
    
    // Rule 3: All rows unique
    const rows = gameState.tangoGrid.map(row => row.join(','));
    if (new Set(rows).size !== 6) return false;
    
    // Rule 3: All columns unique
    const cols = [];
    for (let col = 0; col < 6; col++) {
        const column = [];
        for (let row = 0; row < 6; row++) {
            column.push(gameState.tangoGrid[row][col]);
        }
        cols.push(column.join(','));
    }
    if (new Set(cols).size !== 6) return false;
    
    return true;
}

// =============== GENERAL FUNCTIONS ===============

function checkAnswer(puzzleNumber) {
    const feedbackElement = document.getElementById('feedback' + puzzleNumber);
    let isCorrect = false;
    
    if (puzzleNumber === 1) {
        isCorrect = checkZipSolution();
    } else if (puzzleNumber === 2) {
        isCorrect = checkQueensSolution();
    } else if (puzzleNumber === 3) {
        isCorrect = checkTangoSolution();
    }
    
    if (isCorrect) {
        feedbackElement.textContent = '🎉 Правильно! Отличная работа!';
        feedbackElement.className = 'feedback correct';
        setTimeout(() => {
            gameState.completedPuzzles++;
            updateProgress();
            
            if (gameState.completedPuzzles < 3) {
                document.getElementById('puzzle' + puzzleNumber).classList.add('hidden');
                document.getElementById('puzzle' + (puzzleNumber + 1)).classList.remove('hidden');
                if (puzzleNumber === 1) {
                    initializeQueens();
                } else if (puzzleNumber === 2) {
                    initializeTango();
                }
            } else {
                finishGame();
            }
        }, 1500);
    } else {
        if (puzzleNumber === 1) {
            feedbackElement.textContent = '❌ Попробуй еще раз! Заполни все клетки, проходя через числа 1-7, и закончи на числе 7.';
        } else if (puzzleNumber === 2) {
            feedbackElement.textContent = '❌ Попробуй еще раз! Проверь, что ферзи не атакуют друг друга и в каждом регионе по 1 ферзю.';
        } else if (puzzleNumber === 3) {
            feedbackElement.textContent = '❌ Попробуй еще раз! Проверь все правила: 3 луны и 3 солнца в каждой строке/столбце, нет трёх подряд, все строки и столбцы уникальны.';
        }
        feedbackElement.className = 'feedback incorrect';
    }
}

function finishGame() {
    clearInterval(gameState.timerInterval);
    const elapsed = Date.now() - gameState.startTime;
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    const timeLimit = 2.5 * 60 * 1000; // 2.5 минуты
    
    document.getElementById('gamePage').classList.add('hidden');
    const resultPage = document.getElementById('resultPage');
    resultPage.classList.remove('hidden');
    document.getElementById('finalTime').textContent = minutes + ':' + String(seconds).padStart(2, '0');
    
    if (elapsed <= timeLimit) {
        resultPage.classList.remove('failure');
        resultPage.classList.add('success');
        document.getElementById('resultTitle').textContent = '🎉 ПОЗДРАВЛЯЕМ, АРТЁМ!';
        document.getElementById('resultMessage').innerHTML = 'Ты справился за отведенное время!<br>Твой подарок ждёт тебя 🎁';
        document.getElementById('certificateSection').classList.remove('hidden');
    } else {
        resultPage.classList.remove('success');
        resultPage.classList.add('failure');
        document.getElementById('resultTitle').textContent = '⏰ Время вышло!';
        document.getElementById('resultMessage').innerHTML = 'Но ты все равно молодец!<br>Твой подарок всё равно твой 🎁';
        document.getElementById('certificateSection').classList.remove('hidden');
    }
}

function retryGame() {
    location.reload();
}

function downloadVoucher() {
    // Открываем voucher.pdf в новой вкладке
    window.open('voucher.pdf', '_blank');
}
