class WordGame {
    constructor() {
        this.words = ["APPLE", "BEACH", "BRAIN", "CLOUD", "DANCE", "FLAME", "GHOST", "HOUSE", "LIGHT", "PLANT"];
        this.initGame();
    }

    initGame() {
        this.targetWord = this.words[Math.floor(Math.random() * this.words.length)];
        this.guesses = Array(6).fill("");
        this.currentRow = 0;
        this.state = "playing"; // "playing", "win", "lose"
    }

    submitGuess() {
        const currentGuess = this.guesses[this.currentRow];
        if (currentGuess.length !== 5) return;

        if (currentGuess === this.targetWord) {
            this.state = "win";
        } else if (this.currentRow === 5) {
            this.state = "lose";
        } else {
            this.currentRow++;
        }
    }

    addLetter(letter) {
        if (this.guesses[this.currentRow].length < 5) {
            this.guesses[this.currentRow] += letter;
        }
    }

    removeLetter() {
        this.guesses[this.currentRow] = this.guesses[this.currentRow].slice(0, -1);
    }
}

// --- UI Engine ---
const game = new WordGame();
const boardElement = document.getElementById("board");
const messageElement = document.getElementById("message");
const restartBtn = document.getElementById("restart-btn");

function createBoard() {
    boardElement.innerHTML = "";
    for (let i = 0; i < 6; i++) {
        const row = document.createElement("div");
        row.className = "row";
        for (let j = 0; j < 5; j++) {
            const tile = document.createElement("div");
            tile.className = "tile";
            tile.id = `tile-${i}-${j}`;
            row.appendChild(tile);
        }
        boardElement.appendChild(row);
    }
}

function render() {
    game.guesses.forEach((guess, rowIndex) => {
        for (let colIndex = 0; colIndex < 5; colIndex++) {
            const tile = document.getElementById(`tile-${rowIndex}-${colIndex}`);
            const letter = guess[colIndex] || "";
            tile.textContent = letter;

            // Only color rows that have been submitted (previous rows) or if game ended
            if (rowIndex < game.currentRow || (game.state !== "playing" && rowIndex === game.currentRow)) {
                const feedback = getFeedback(guess, game.targetWord)[colIndex];
                tile.className = `tile ${feedback}`;
            }
        }
    });

    if (game.state === "win") messageElement.textContent = "You Won! 🎉";
    else if (game.state === "lose") messageElement.textContent = `Game Over! Word was: ${game.targetWord}`;
    else messageElement.textContent = "";
}

function getFeedback(guess, target) {
    const result = Array(5).fill("absent");
    const targetArr = target.split("");
    const guessArr = guess.split("");

    // First pass: Correct positions (Green)
    guessArr.forEach((letter, i) => {
        if (letter === targetArr[i]) {
            result[i] = "correct";
            targetArr[i] = null; 
        }
    });

    // Second pass: Wrong positions (Yellow)
    guessArr.forEach((letter, i) => {
        if (result[i] !== "correct" && targetArr.includes(letter)) {
            result[i] = "present";
            targetArr[targetArr.indexOf(letter)] = null;
        }
    });
    return result;
}

// Event Listeners
document.addEventListener("keydown", (e) => {
    if (game.state !== "playing") return;

    if (e.key === "Enter") {
        game.submitGuess();
    } else if (e.key === "Backspace") {
        game.removeLetter();
    } else if (/^[a-zA-Z]$/.test(e.key)) {
        game.addLetter(e.key.toUpperCase());
    }
    render();
});

restartBtn.addEventListener("click", () => {
    game.initGame();
    createBoard();
    render();
});

// Initial Setup
createBoard();
render();
