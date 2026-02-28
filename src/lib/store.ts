import { writable, derived } from 'svelte/store';
import type { GameState, PileLocation } from './types';
import { dealGame, drawFromStock, moveCards, autoMoveToFoundations, isGameWon } from './game';

function createGameStore() {
  const { subscribe, set, update } = writable<GameState>(dealGame());
  
  return {
    subscribe,
    
    newGame: () => {
      set(dealGame());
    },
    
    draw: () => {
      update(game => drawFromStock(game));
    },
    
    move: (from: PileLocation, to: PileLocation, count: number = 1) => {
      update(game => moveCards(game, from, to, count));
    },
    
    autoMove: () => {
      update(game => autoMoveToFoundations(game));
    },
    
    checkWin: () => {
      update(game => ({
        ...game,
        gameWon: isGameWon(game),
      }));
    },
  };
}

export const game = createGameStore();

// Selection state
export const selectedCard = writable<{
  location: PileLocation;
  cardIndex: number;
  cards: number;
} | null>(null);

// Timer
export const elapsedTime = writable(0);
let timerInterval: ReturnType<typeof setInterval> | null = null;

export function startTimer() {
  if (timerInterval) clearInterval(timerInterval);
  elapsedTime.set(0);
  timerInterval = setInterval(() => {
    elapsedTime.update(t => t + 1);
  }, 1000);
}

export function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

export function resetTimer() {
  stopTimer();
  elapsedTime.set(0);
}
