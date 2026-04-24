import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw } from 'lucide-react';
import { GRID_SIZE, INITIAL_SNAKE, INITIAL_DIRECTION } from '../constants';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
  onHighScoreChange: (highScore: number) => void;
  isMusicPlaying: boolean;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ 
  onScoreChange, 
  onHighScoreChange,
  isMusicPlaying 
}) => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [speed, setSpeed] = useState(150);

  const gameLoopRef = useRef<number | null>(null);

  const generateFood = useCallback((currentSnake: { x: number; y: number }[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood(generateFood(INITIAL_SNAKE));
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    onScoreChange(0);
    setIsGameOver(false);
    setSpeed(150);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver) return;

    const head = { ...snake[0] };
    switch (direction) {
      case 'UP': head.y -= 1; break;
      case 'DOWN': head.y += 1; break;
      case 'LEFT': head.x -= 1; break;
      case 'RIGHT': head.x += 1; break;
    }

    // Check walls
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      setIsGameOver(true);
      onHighScoreChange(score);
      return;
    }

    // Check body collision
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
      setIsGameOver(true);
      onHighScoreChange(score);
      return;
    }

    const newSnake = [head, ...snake];
    if (head.x === food.x && head.y === food.y) {
      const nextScore = score + 10;
      setScore(nextScore);
      onScoreChange(nextScore);
      setFood(generateFood(newSnake));
      // Increase speed slightly
      setSpeed(prev => Math.max(80, prev - 2));
    } else {
      newSnake.pop();
    }
    setSnake(newSnake);
  }, [snake, direction, food, isGameOver, score, onScoreChange, onHighScoreChange, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    gameLoopRef.current = window.setInterval(moveSnake, speed);
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake, speed]);

  return (
    <div 
      className="relative w-[480px] h-[480px] flex items-center justify-center"
    >
      {/* Grid Rendering */}
      <div className="grid grid-cols-20 grid-rows-20 w-full h-full gap-0 px-2.5 py-2.5">
        {/* Render Snake */}
        {snake.map((segment, i) => (
          <motion.div
            key={`${i}-${segment.x}-${segment.y}`}
            className="absolute rounded-sm"
            initial={false}
            animate={{ 
              left: segment.x * 24, 
              top: segment.y * 24,
              scale: i === 0 ? 1 : 0.9
            }}
            style={{ 
              width: 22, 
              height: 22, 
              background: i === 0 ? '#22d3ee' : 'rgba(34,211,238,0.4)',
              boxShadow: i === 0 ? '0 0 15px rgba(34,211,238,0.8)' : 'none',
              zIndex: 20 - i
            }}
          >
            {i === 0 && (
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-1 h-1 bg-black rounded-full mb-2 ml-1" />
              </div>
            )}
          </motion.div>
        ))}

        {/* Render Food */}
        <motion.div
          className="absolute bg-fuchsia-500 rounded-full shadow-[0_0_15px_rgba(217,70,239,1)]"
          animate={{ 
            scale: [1, 1.2, 1],
            left: food.x * 24, 
            top: food.y * 24 
          }}
          transition={{ repeat: Infinity, duration: 0.6 }}
          style={{ width: 18, height: 18, margin: 3, zIndex: 5 }}
        />
      </div>

      {/* Game Over Overlay */}
      <AnimatePresence>
        {isGameOver && (
          <motion.div 
            className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center gap-6"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <div className="relative">
              <div className="absolute -inset-4 bg-fuchsia-500/20 blur-2xl rounded-full animate-pulse" />
              <Trophy className="w-20 h-20 text-fuchsia-500 drop-shadow-[0_0_20px_rgba(217,70,239,0.5)]" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-5xl font-black text-white uppercase italic tracking-tighter">Connection Lost</h3>
              <p className="text-slate-400 font-mono text-xs uppercase tracking-widest">Neural sync interrupted</p>
            </div>
            <button 
              onClick={resetGame}
              className="group flex items-center gap-3 bg-white text-black px-10 py-4 rounded-full font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              <RotateCcw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
              RE-SYNC DATA
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Beat Pulse Effect */}
      {isMusicPlaying && !isGameOver && (
        <motion.div 
          className="absolute inset-0 border-4 border-cyan-500/10 rounded-2xl pointer-events-none"
          animate={{ 
            scale: [1, 1.02, 1],
            borderColor: ['rgba(6,182,212,0.1)', 'rgba(6,182,212,0.3)', 'rgba(6,182,212,0.1)']
          }}
          transition={{ repeat: Infinity, duration: 2 }}
        />
      )}
    </div>
  );
};
