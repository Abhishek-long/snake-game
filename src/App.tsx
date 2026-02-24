/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Trophy, Play, RotateCcw, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Point, Direction, Queue, findShortestPath } from './algorithms';

const GRID = 20, SIZE = 500, CELL = SIZE / GRID;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'GAME_OVER'>('IDLE');
  const [showHint, setShowHint] = useState(false);

  const stateRef = useRef(gameState);
  const dirRef = useRef(Direction.RIGHT);
  const nextDirRef = useRef(Direction.RIGHT);
  const snake = useRef(new Queue<Point>());
  const food = useRef<Point>({ x: 10, y: 10 });
  const speed = useRef(150);
  const lastTime = useRef(0);

  useEffect(() => { stateRef.current = gameState; }, [gameState]);

  const spawnFood = useCallback((body: Point[]) => {
    let f;
    const bodySet = new Set(body.map(p => `${p.x},${p.y}`));
    do { f = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) }; }
    while (bodySet.has(`${f.x},${f.y}`));
    return f;
  }, []);

  const start = () => {
    snake.current.clear();
    [5, 6, 7].forEach(x => snake.current.enqueue({ x, y: 10 }));
    food.current = spawnFood(snake.current.toArray());
    dirRef.current = nextDirRef.current = Direction.RIGHT;
    setScore(0); speed.current = 150; setGameState('PLAYING');
  };

  const draw = (t: number) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0a0a0a'; ctx.fillRect(0, 0, SIZE, SIZE);
    
    if (showHint && stateRef.current === 'PLAYING') {
      const body = snake.current.toArray();
      const path = findShortestPath(body[body.length - 1], food.current, body, GRID);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
      path.forEach(p => ctx.fillRect(p.x * CELL + 6, p.y * CELL + 6, CELL - 12, CELL - 12));
    }

    ctx.shadowBlur = 15; ctx.shadowColor = '#f44';
    ctx.fillStyle = '#f44'; ctx.beginPath();
    ctx.arc(food.current.x * CELL + CELL/2, food.current.y * CELL + CELL/2, CELL/3, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;

    const body = snake.current.toArray();
    body.forEach((s, i) => {
      const isHead = i === body.length - 1;
      ctx.fillStyle = isHead ? '#10b981' : '#059669';
      const pulse = Math.sin(t * 0.005 + i * 0.5) * 2;
      const x = s.x * CELL + 2 - pulse/2, y = s.y * CELL + 2 - pulse/2, sz = (CELL - 4) + pulse;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, sz, sz, isHead ? 8 : 4);
      else ctx.rect(x, y, sz, sz);
      ctx.fill();
    });
  };

  const update = (time: number) => {
    if (stateRef.current !== 'PLAYING') return;
    if (time - lastTime.current > speed.current) {
      lastTime.current = time;
      const body = snake.current.toArray(), head = { ...body[body.length - 1] };
      dirRef.current = nextDirRef.current;
      if (dirRef.current === 'UP') head.y--; if (dirRef.current === 'DOWN') head.y++;
      if (dirRef.current === 'LEFT') head.x--; if (dirRef.current === 'RIGHT') head.x++;

      const bodySet = new Set(body.map(p => `${p.x},${p.y}`));
      if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID || bodySet.has(`${head.x},${head.y}`)) {
        setGameState('GAME_OVER'); return;
      }

      snake.current.enqueue(head);
      if (head.x === food.current.x && head.y === food.current.y) {
        setScore(s => { const ns = s + 10; if (ns > highScore) setHighScore(ns); return ns; });
        food.current = spawnFood(snake.current.toArray());
        speed.current = Math.max(60, speed.current - 2);
      } else snake.current.dequeue();
    }
    draw(time); requestAnimationFrame(update);
  };

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      const d = dirRef.current;
      if (e.key === 'ArrowUp' && d !== 'DOWN') nextDirRef.current = Direction.UP;
      if (e.key === 'ArrowDown' && d !== 'UP') nextDirRef.current = Direction.DOWN;
      if (e.key === 'ArrowLeft' && d !== 'RIGHT') nextDirRef.current = Direction.LEFT;
      if (e.key === 'ArrowRight' && d !== 'LEFT') nextDirRef.current = Direction.RIGHT;
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, []);

  useEffect(() => { if (gameState === 'PLAYING') requestAnimationFrame(update); }, [gameState]);
  useEffect(() => draw(0), []);

  const Btn = ({ d, Icon }: { d: Direction, Icon: any }) => (
    <button onClick={() => { if (dirRef.current !== (d === 'UP' ? 'DOWN' : d === 'DOWN' ? 'UP' : d === 'LEFT' ? 'RIGHT' : 'LEFT')) nextDirRef.current = d; }}
      className="p-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 active:bg-emerald-500/20 text-white/40 active:text-emerald-500 transition-all">
      <Icon size={24} />
    </button>
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-[500px]">
        <div className="flex justify-between items-end mb-4">
          <h1 className="text-2xl font-bold text-emerald-500 tracking-tighter">SNAKE <span className="text-white/20 text-sm">QUEUE DSA</span></h1>
          <div className="flex gap-4 text-right">
            <div><p className="text-[10px] text-white/40 uppercase">Score</p><p className="text-xl font-mono">{score}</p></div>
            <div><p className="text-[10px] text-white/40 uppercase">Best</p><p className="text-xl font-mono text-emerald-500">{highScore}</p></div>
          </div>
        </div>

        <div className="relative aspect-square bg-[#111] rounded-xl border border-white/10 overflow-hidden shadow-2xl">
          <canvas ref={canvasRef} width={SIZE} height={SIZE} className="w-full h-full" />
          {gameState !== 'PLAYING' && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-6 text-center backdrop-blur-sm">
              {gameState === 'GAME_OVER' ? <><Trophy className="text-yellow-500 mb-2" size={48} /><h2 className="text-2xl font-bold">GAME OVER</h2><p className="mb-4 text-white/60">Final Score: {score}</p></> : <><Play className="text-emerald-500 mb-2" size={48} /><h2 className="text-2xl font-bold">Snake Game</h2><p className="text-white/40 text-sm mb-4">Queue-based movement demo</p></>}
              <button onClick={start} className="px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-emerald-400 flex items-center gap-2 transition-colors">
                {gameState === 'GAME_OVER' ? <RotateCcw size={18} /> : null} {gameState === 'GAME_OVER' ? 'RETRY' : 'START GAME'}
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col items-center gap-4">
          <button onClick={() => setShowHint(!showHint)} className={`px-4 py-1 rounded-full text-[10px] font-bold tracking-widest transition-all border ${showHint ? 'bg-emerald-500 text-black border-emerald-500' : 'bg-transparent text-white/40 border-white/10 hover:border-white/20'}`}>
            BFS HINT: {showHint ? 'ON' : 'OFF'}
          </button>
          <div className="flex flex-col items-center gap-2">
            <Btn d={Direction.UP} Icon={ChevronUp} />
            <div className="flex gap-2"><Btn d={Direction.LEFT} Icon={ChevronLeft} /><Btn d={Direction.DOWN} Icon={ChevronDown} /><Btn d={Direction.RIGHT} Icon={ChevronRight} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
