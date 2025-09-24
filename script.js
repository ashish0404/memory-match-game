class MemoryGame {
    constructor() {
        this.gameBoard = document.getElementById('game-board');
        this.movesCount = document.getElementById('moves-count');
        this.timer = document.getElementById('timer');
        this.pairsCount = document.getElementById('pairs-count');
        this.restartBtn = document.getElementById('restart-btn');
        this.victoryModal = document.getElementById('victory-modal');
        this.finalMoves = document.getElementById('final-moves');
        this.finalTime = document.getElementById('final-time');
        this.playAgainBtn = document.getElementById('play-again-btn');
        
        // Game state
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.gameTimer = null;
        this.isGameActive = false;
        
        // Card symbols (emojis)
        this.symbols = ['🎮', '🎯', '🎨', '🎪', '🎭', '🎺', '🎸', '🎲'];
        
        this.init();
    }
    
    init() {
        this.createCards();
        this.bindEvents();
    }
    
    createCards() {
        // Create pairs of cards
        const cardPairs = [...this.symbols, ...this.symbols];
        this.shuffleArray(cardPairs);
        
        this.gameBoard.innerHTML = '';
        this.cards = [];
        
        cardPairs.forEach((symbol, index) => {
            const card = this.createCardElement(symbol, index);
            this.gameBoard.appendChild(card);
            this.cards.push({
                element: card,
                symbol: symbol,
                id: index,
                isFlipped: false,
                isMatched: false
            });
        });
    }
    
    createCardElement(symbol, id) {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.id = id;
        
        card.innerHTML = `
            <div class="card-front">?</div>
            <div class="card-back">${symbol}</div>
        `;
        
        return card;
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    bindEvents() {
        this.gameBoard.addEventListener('click', (e) => {
            const cardElement = e.target.closest('.memory-card');
            if (cardElement) {
                this.handleCardClick(parseInt(cardElement.dataset.id));
            }
        });
        
        this.restartBtn.addEventListener('click', () => {
            this.restartGame();
        });
        
        this.playAgainBtn.addEventListener('click', () => {
            this.hideVictoryModal();
            this.restartGame();
        });
    }
    
    handleCardClick(cardId) {
        const card = this.cards[cardId];
        
        // Ignore clicks on already flipped or matched cards
        if (card.isFlipped || card.isMatched || this.flippedCards.length === 2) {
            return;
        }
        
        // Start timer on first move
        if (!this.isGameActive) {
            this.startGame();
        }
        
        // Flip the card
        this.flipCard(card);
        this.flippedCards.push(card);
        
        // Check for match when two cards are flipped
        if (this.flippedCards.length === 2) {
            this.incrementMoves();
            this.checkForMatch();
        }
    }
    
    startGame() {
        this.isGameActive = true;
        this.startTime = Date.now();
        this.startTimer();
    }
    
    startTimer() {
        this.gameTimer = setInterval(() => {
            const elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(elapsedTime / 60);
            const seconds = elapsedTime % 60;
            this.timer.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }
    
    flipCard(card) {
        card.isFlipped = true;
        card.element.classList.add('flipped');
    }
    
    unflipCard(card) {
        card.isFlipped = false;
        card.element.classList.remove('flipped');
    }
    
    incrementMoves() {
        this.moves++;
        this.movesCount.textContent = this.moves;
    }
    
    checkForMatch() {
        const [card1, card2] = this.flippedCards;
        
        if (card1.symbol === card2.symbol) {
            // Match found
            this.handleMatch(card1, card2);
        } else {
            // No match
            this.handleNoMatch(card1, card2);
        }
    }
    
    handleMatch(card1, card2) {
        setTimeout(() => {
            card1.isMatched = true;
            card2.isMatched = true;
            card1.element.classList.add('matched');
            card2.element.classList.add('matched');
            
            this.matchedPairs++;
            this.pairsCount.textContent = `${this.matchedPairs}/${this.symbols.length}`;
            
            this.flippedCards = [];
            
            // Check for game completion
            if (this.matchedPairs === this.symbols.length) {
                this.endGame();
            }
        }, 600);
    }
    
    handleNoMatch(card1, card2) {
        setTimeout(() => {
            this.unflipCard(card1);
            this.unflipCard(card2);
            this.flippedCards = [];
        }, 1200);
    }
    
    endGame() {
        this.isGameActive = false;
        clearInterval(this.gameTimer);
        
        setTimeout(() => {
            this.showVictoryModal();
        }, 1000);
    }
    
    showVictoryModal() {
        const elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = elapsedTime % 60;
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        this.finalMoves.textContent = this.moves;
        this.finalTime.textContent = timeString;
        this.victoryModal.classList.add('show');
    }
    
    hideVictoryModal() {
        this.victoryModal.classList.remove('show');
    }
    
    restartGame() {
        // Reset game state
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.isGameActive = false;
        
        // Clear timer
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
        
        // Reset UI
        this.movesCount.textContent = '0';
        this.timer.textContent = '0:00';
        this.pairsCount.textContent = '0/8';
        this.hideVictoryModal();
        
        // Create new cards
        this.createCards();
        
        // Add restart animation
        this.gameBoard.style.opacity = '0';
        setTimeout(() => {
            this.gameBoard.style.opacity = '1';
        }, 200);
    }
}

// Initialize the game when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});

// Add some extra visual effects
document.addEventListener('DOMContentLoaded', () => {
    // Add subtle floating animation to the header
    const header = document.querySelector('.game-header');
    let animationId;
    
    function floatAnimation() {
        let start = Date.now();
        
        function animate() {
            const elapsed = Date.now() - start;
            const offset = Math.sin(elapsed * 0.002) * 3;
            header.style.transform = `translateY(${offset}px)`;
            animationId = requestAnimationFrame(animate);
        }
        
        animate();
    }
    
    floatAnimation();
});
