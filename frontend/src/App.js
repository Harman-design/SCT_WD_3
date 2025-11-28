import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

const TicTacToe = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [gameMode, setGameMode] = useState('pvp'); // 'pvp' or 'pvc'
  const [gameStatus, setGameStatus] = useState('playing'); // 'playing', 'won', 'draw'
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState([]);
  const [showModeSelector, setShowModeSelector] = useState(true);

  // All possible winning combinations
  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  // Check for winner
  const checkWinner = (currentBoard) => {
    for (let combination of winningCombinations) {
      const [a, b, c] = combination;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], line: combination };
      }
    }
    return null;
  };

  // Check for draw
  const checkDraw = (currentBoard) => {
    return currentBoard.every(cell => cell !== null);
  };

  // Handle cell click
  const handleClick = (index) => {
    // Prevent moves if game is over or cell is occupied
    if (board[index] || gameStatus !== 'playing') return;

    // Prevent moves if it's computer's turn in PvC mode
    if (gameMode === 'pvc' && !isXNext) return;

    makeMove(index);
  };

  // Make a move
  const makeMove = (index) => {
    const newBoard = [...board];
    newBoard[index] = isXNext ? 'X' : 'O';
    setBoard(newBoard);

    // Check for winner
    const winResult = checkWinner(newBoard);
    if (winResult) {
      setWinner(winResult.winner);
      setWinningLine(winResult.line);
      setGameStatus('won');
      return;
    }

    // Check for draw
    if (checkDraw(newBoard)) {
      setGameStatus('draw');
      return;
    }

    // Switch turns
    setIsXNext(!isXNext);
  };

  // AI Move (Minimax Algorithm)
  const aiMove = () => {
    if (gameStatus !== 'playing' || isXNext) return;

    // Find best move using minimax
    const bestMove = findBestMove(board);
    if (bestMove !== -1) {
      setTimeout(() => makeMove(bestMove), 300);
    }
  };

  // Minimax algorithm for unbeatable AI
  const minimax = (currentBoard, depth, isMaximizing) => {
    const winResult = checkWinner(currentBoard);
    
    // Terminal states
    if (winResult) {
      return winResult.winner === 'O' ? 10 - depth : depth - 10;
    }
    if (checkDraw(currentBoard)) {
      return 0;
    }

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = 'O';
          const score = minimax(currentBoard, depth + 1, false);
          currentBoard[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = 'X';
          const score = minimax(currentBoard, depth + 1, true);
          currentBoard[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  // Find best move for AI
  const findBestMove = (currentBoard) => {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === null) {
        currentBoard[i] = 'O';
        const score = minimax([...currentBoard], 0, false);
        currentBoard[i] = null;
        
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }

    return bestMove;
  };

  // Reset game
  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setGameStatus('playing');
    setWinner(null);
    setWinningLine([]);
  };

  // Choose game mode
  const chooseMode = (mode) => {
    setGameMode(mode);
    setShowModeSelector(false);
    resetGame();
  };

  // Trigger AI move when it's computer's turn
  useEffect(() => {
    if (gameMode === 'pvc' && !isXNext && gameStatus === 'playing') {
      aiMove();
    }
  }, [isXNext, gameMode, gameStatus]);

  // Get game status message
  const getStatusMessage = () => {
    if (gameStatus === 'won') {
      return gameMode === 'pvc' && winner === 'O' 
        ? '🤖 Computer Wins!' 
        : `🎉 Player ${winner} Wins!`;
    }
    if (gameStatus === 'draw') {
      return "🤝 It's a Draw!";
    }
    if (gameMode === 'pvc') {
      return isXNext ? '🎮 Your Turn (X)' : '🤖 Computer Thinking...';
    }
    return `🎮 Player ${isXNext ? 'X' : 'O'}'s Turn`;
  };

  return (
    <div className="game-container" data-testid="game-container">
      {showModeSelector ? (
        <div className="mode-selector" data-testid="mode-selector">
          <h1 className="game-title">Tic-Tac-Toe</h1>
          <p className="mode-subtitle">Choose Your Game Mode</p>
          <div className="mode-buttons">
            <button 
              className="mode-btn pvp-btn" 
              onClick={() => chooseMode('pvp')}
              data-testid="pvp-mode-btn"
            >
              <span className="mode-icon">👥</span>
              <span className="mode-name">Player vs Player</span>
              <span className="mode-desc">Challenge a friend</span>
            </button>
            <button 
              className="mode-btn pvc-btn" 
              onClick={() => chooseMode('pvc')}
              data-testid="pvc-mode-btn"
            >
              <span className="mode-icon">🤖</span>
              <span className="mode-name">Player vs Computer</span>
              <span className="mode-desc">Unbeatable AI</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="game-board-container">
          <div className="game-header">
            <h1 className="game-title">Tic-Tac-Toe</h1>
            <div className="game-info">
              <span className="mode-badge" data-testid="current-mode">
                {gameMode === 'pvp' ? '👥 PvP Mode' : '🤖 vs AI Mode'}
              </span>
            </div>
          </div>

          <div className="status-message" data-testid="game-status">
            {getStatusMessage()}
          </div>

          <div className="board" data-testid="game-board">
            {board.map((cell, index) => (
              <button
                key={index}
                className={`cell ${
                  winningLine.includes(index) ? 'winning-cell' : ''
                } ${cell ? 'filled' : ''}`}
                onClick={() => handleClick(index)}
                data-testid={`cell-${index}`}
              >
                {cell && (
                  <span className={`cell-value ${cell.toLowerCase()}`}>
                    {cell}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="game-controls">
            <button 
              className="control-btn restart-btn" 
              onClick={resetGame}
              data-testid="restart-btn"
            >
              <span>🔄</span> Restart Game
            </button>
            <button 
              className="control-btn mode-btn-switch" 
              onClick={() => {
                setShowModeSelector(true);
                resetGame();
              }}
              data-testid="change-mode-btn"
            >
              <span>🎮</span> Change Mode
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<TicTacToe />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
