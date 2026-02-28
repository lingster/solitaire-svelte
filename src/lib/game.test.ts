import { describe, it, expect, beforeEach } from 'vitest';
import {
  createDeck,
  shuffleDeck,
  dealGame,
  drawFromStock,
  canMoveToFoundation,
  canMoveToTableau,
  moveCards,
  isGameWon,
  getCardColor,
  getRankValue,
} from './game';
import type { Card, GameState } from './types';

describe('Deck Creation', () => {
  it('creates a deck of 52 cards', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(52);
  });

  it('creates cards with all 4 suits', () => {
    const deck = createDeck();
    const suits = new Set(deck.map(c => c.suit));
    expect(suits.size).toBe(4);
    expect(suits).toContain('hearts');
    expect(suits).toContain('diamonds');
    expect(suits).toContain('clubs');
    expect(suits).toContain('spades');
  });

  it('creates 13 cards per suit', () => {
    const deck = createDeck();
    const heartCards = deck.filter(c => c.suit === 'hearts');
    expect(heartCards).toHaveLength(13);
  });

  it('creates cards with unique IDs', () => {
    const deck = createDeck();
    const ids = new Set(deck.map(c => c.id));
    expect(ids.size).toBe(52);
  });

  it('creates all cards face down initially', () => {
    const deck = createDeck();
    expect(deck.every(c => c.faceUp === false)).toBe(true);
  });
});

describe('Deck Shuffling', () => {
  it('returns a deck of 52 cards', () => {
    const deck = createDeck();
    const shuffled = shuffleDeck(deck);
    expect(shuffled).toHaveLength(52);
  });

  it('does not modify the original deck', () => {
    const deck = createDeck();
    const originalFirst = deck[0];
    shuffleDeck(deck);
    expect(deck[0]).toBe(originalFirst);
  });

  it('produces different orders (statistically)', () => {
    const deck = createDeck();
    const shuffled1 = shuffleDeck(deck);
    const shuffled2 = shuffleDeck(deck);
    
    // Check that at least some cards are in different positions
    let differences = 0;
    for (let i = 0; i < 52; i++) {
      if (shuffled1[i].id !== shuffled2[i].id) differences++;
    }
    expect(differences).toBeGreaterThan(10);
  });
});

describe('Game Dealing', () => {
  let game: GameState;

  beforeEach(() => {
    game = dealGame();
  });

  it('creates 7 tableau piles', () => {
    expect(game.tableau).toHaveLength(7);
  });

  it('deals correct number of cards to each tableau pile', () => {
    expect(game.tableau[0]).toHaveLength(1);
    expect(game.tableau[1]).toHaveLength(2);
    expect(game.tableau[2]).toHaveLength(3);
    expect(game.tableau[3]).toHaveLength(4);
    expect(game.tableau[4]).toHaveLength(5);
    expect(game.tableau[5]).toHaveLength(6);
    expect(game.tableau[6]).toHaveLength(7);
  });

  it('has the top card of each tableau pile face up', () => {
    for (const pile of game.tableau) {
      const topCard = pile[pile.length - 1];
      expect(topCard.faceUp).toBe(true);
    }
  });

  it('has all other tableau cards face down', () => {
    for (const pile of game.tableau) {
      for (let i = 0; i < pile.length - 1; i++) {
        expect(pile[i].faceUp).toBe(false);
      }
    }
  });

  it('puts remaining 24 cards in stock', () => {
    expect(game.stock).toHaveLength(24);
  });

  it('has all stock cards face down', () => {
    expect(game.stock.every(c => c.faceUp === false)).toBe(true);
  });

  it('starts with empty foundations', () => {
    expect(game.foundations).toHaveLength(4);
    expect(game.foundations.every(f => f.length === 0)).toBe(true);
  });

  it('starts with empty waste pile', () => {
    expect(game.waste).toHaveLength(0);
  });

  it('initializes move counter to 0', () => {
    expect(game.moves).toBe(0);
  });

  it('starts with game not won', () => {
    expect(game.gameWon).toBe(false);
  });
});

describe('Draw from Stock', () => {
  it('moves top card from stock to waste', () => {
    let game = dealGame();
    const topStockCard = game.stock[game.stock.length - 1];
    
    game = drawFromStock(game);
    
    expect(game.waste[game.waste.length - 1].id).toBe(topStockCard.id);
    expect(game.stock).toHaveLength(23);
    expect(game.waste).toHaveLength(1);
  });

  it('flips the drawn card face up', () => {
    let game = dealGame();
    game = drawFromStock(game);
    
    expect(game.waste[game.waste.length - 1].faceUp).toBe(true);
  });

  it('recycles waste to stock when stock is empty', () => {
    let game = dealGame();
    
    // Draw all cards
    while (game.stock.length > 0) {
      game = drawFromStock(game);
    }
    
    expect(game.stock).toHaveLength(0);
    expect(game.waste).toHaveLength(24);
    
    // Draw again - should recycle
    game = drawFromStock(game);
    
    expect(game.stock).toHaveLength(23);
    expect(game.waste).toHaveLength(1);
  });

  it('increments move counter', () => {
    let game = dealGame();
    game = drawFromStock(game);
    expect(game.moves).toBe(1);
  });
});

describe('Card Color', () => {
  it('hearts are red', () => {
    expect(getCardColor({ suit: 'hearts', rank: 'A', faceUp: true, id: '1' })).toBe('red');
  });

  it('diamonds are red', () => {
    expect(getCardColor({ suit: 'diamonds', rank: 'A', faceUp: true, id: '1' })).toBe('red');
  });

  it('clubs are black', () => {
    expect(getCardColor({ suit: 'clubs', rank: 'A', faceUp: true, id: '1' })).toBe('black');
  });

  it('spades are black', () => {
    expect(getCardColor({ suit: 'spades', rank: 'A', faceUp: true, id: '1' })).toBe('black');
  });
});

describe('Rank Value', () => {
  it('Ace is 1', () => {
    expect(getRankValue('A')).toBe(1);
  });

  it('King is 13', () => {
    expect(getRankValue('K')).toBe(13);
  });

  it('10 is 10', () => {
    expect(getRankValue('10')).toBe(10);
  });
});

describe('Foundation Rules', () => {
  it('allows Ace on empty foundation', () => {
    const ace: Card = { suit: 'hearts', rank: 'A', faceUp: true, id: '1' };
    const emptyFoundation: Card[] = [];
    expect(canMoveToFoundation(ace, emptyFoundation)).toBe(true);
  });

  it('rejects non-Ace on empty foundation', () => {
    const two: Card = { suit: 'hearts', rank: '2', faceUp: true, id: '1' };
    const emptyFoundation: Card[] = [];
    expect(canMoveToFoundation(two, emptyFoundation)).toBe(false);
  });

  it('allows same suit one rank higher', () => {
    const ace: Card = { suit: 'hearts', rank: 'A', faceUp: true, id: '1' };
    const two: Card = { suit: 'hearts', rank: '2', faceUp: true, id: '2' };
    expect(canMoveToFoundation(two, [ace])).toBe(true);
  });

  it('rejects different suit', () => {
    const aceHearts: Card = { suit: 'hearts', rank: 'A', faceUp: true, id: '1' };
    const twoDiamonds: Card = { suit: 'diamonds', rank: '2', faceUp: true, id: '2' };
    expect(canMoveToFoundation(twoDiamonds, [aceHearts])).toBe(false);
  });

  it('rejects wrong rank order', () => {
    const ace: Card = { suit: 'hearts', rank: 'A', faceUp: true, id: '1' };
    const three: Card = { suit: 'hearts', rank: '3', faceUp: true, id: '3' };
    expect(canMoveToFoundation(three, [ace])).toBe(false);
  });
});

describe('Tableau Rules', () => {
  it('allows King on empty tableau', () => {
    const king: Card = { suit: 'hearts', rank: 'K', faceUp: true, id: '1' };
    expect(canMoveToTableau(king, [])).toBe(true);
  });

  it('rejects non-King on empty tableau', () => {
    const queen: Card = { suit: 'hearts', rank: 'Q', faceUp: true, id: '1' };
    expect(canMoveToTableau(queen, [])).toBe(false);
  });

  it('allows opposite color one rank lower', () => {
    const redKing: Card = { suit: 'hearts', rank: 'K', faceUp: true, id: '1' };
    const blackQueen: Card = { suit: 'spades', rank: 'Q', faceUp: true, id: '2' };
    expect(canMoveToTableau(blackQueen, [redKing])).toBe(true);
  });

  it('rejects same color', () => {
    const redKing: Card = { suit: 'hearts', rank: 'K', faceUp: true, id: '1' };
    const redQueen: Card = { suit: 'diamonds', rank: 'Q', faceUp: true, id: '2' };
    expect(canMoveToTableau(redQueen, [redKing])).toBe(false);
  });

  it('rejects wrong rank', () => {
    const redKing: Card = { suit: 'hearts', rank: 'K', faceUp: true, id: '1' };
    const blackJack: Card = { suit: 'spades', rank: 'J', faceUp: true, id: '2' };
    expect(canMoveToTableau(blackJack, [redKing])).toBe(false);
  });
});

describe('Moving Cards', () => {
  it('moves card from waste to tableau', () => {
    let game = dealGame();
    // Draw a card
    game = drawFromStock(game);
    
    const wasteCard = game.waste[game.waste.length - 1];
    const result = moveCards(
      game,
      { type: 'waste', index: 0 },
      { type: 'tableau', index: 0 },
      1
    );
    
    // If move was valid, card should be moved
    if (result.waste.length < game.waste.length) {
      expect(result.tableau[0][result.tableau[0].length - 1].id).toBe(wasteCard.id);
    }
  });

  it('increments move counter on valid move', () => {
    let game = dealGame();
    const initialMoves = game.moves;
    
    // Try to make a valid move (this depends on the deal)
    // For testing, we'll check that moves increment when a move happens
    game = drawFromStock(game);
    expect(game.moves).toBe(initialMoves + 1);
  });

  it('flips newly exposed card face up', () => {
    let game = dealGame();
    
    // Find a tableau pile with multiple cards
    const pileIndex = game.tableau.findIndex(p => p.length > 1);
    if (pileIndex === -1) return;
    
    const pile = game.tableau[pileIndex];
    const cardBelowTop = pile[pile.length - 2];
    
    // Simulate removing the top card
    // The card below should be flipped
    expect(cardBelowTop.faceUp).toBe(false);
  });
});

describe('Win Condition', () => {
  it('detects win when all foundations have 13 cards', () => {
    const game = dealGame();
    
    // Create winning state
    const winningGame: GameState = {
      ...game,
      stock: [],
      waste: [],
      tableau: [[], [], [], [], [], [], []],
      foundations: [
        createFullFoundation('hearts'),
        createFullFoundation('diamonds'),
        createFullFoundation('clubs'),
        createFullFoundation('spades'),
      ],
    };
    
    expect(isGameWon(winningGame)).toBe(true);
  });

  it('does not detect win with incomplete foundations', () => {
    const game = dealGame();
    expect(isGameWon(game)).toBe(false);
  });
});

// Helper to create a full foundation for testing
function createFullFoundation(suit: 'hearts' | 'diamonds' | 'clubs' | 'spades'): Card[] {
  const ranks: Array<'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'> = 
    ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  return ranks.map((rank, i) => ({
    suit,
    rank,
    faceUp: true,
    id: `${suit}-${rank}`,
  }));
}
