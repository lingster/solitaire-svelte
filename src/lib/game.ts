import type { Card, GameState, Suit, Rank, PileLocation } from './types';
import { SUITS, RANKS, SUIT_COLORS, RANK_VALUES } from './types';

/**
 * Create a standard 52-card deck
 */
export function createDeck(): Card[] {
  const deck: Card[] = [];
  
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        suit,
        rank,
        faceUp: false,
        id: `${suit}-${rank}`,
      });
    }
  }
  
  return deck;
}

/**
 * Shuffle deck using Fisher-Yates algorithm
 */
export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
}

/**
 * Deal a new game of Klondike Solitaire
 */
export function dealGame(): GameState {
  const deck = shuffleDeck(createDeck());
  const tableau: Card[][] = [[], [], [], [], [], [], []];
  let cardIndex = 0;
  
  // Deal to tableau: pile 0 gets 1 card, pile 1 gets 2, etc.
  for (let pile = 0; pile < 7; pile++) {
    for (let card = 0; card <= pile; card++) {
      const c = { ...deck[cardIndex] };
      // Top card of each pile is face up
      c.faceUp = card === pile;
      tableau[pile].push(c);
      cardIndex++;
    }
  }
  
  // Remaining cards go to stock (face down)
  const stock = deck.slice(cardIndex).map(c => ({ ...c, faceUp: false }));
  
  return {
    stock,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    moves: 0,
    gameWon: false,
    startTime: Date.now(),
  };
}

/**
 * Draw card(s) from stock to waste
 */
export function drawFromStock(game: GameState): GameState {
  const newGame = deepCloneGame(game);
  
  if (newGame.stock.length === 0) {
    // Recycle waste to stock
    newGame.stock = newGame.waste.reverse().map(c => ({ ...c, faceUp: false }));
    newGame.waste = [];
  }
  
  if (newGame.stock.length > 0) {
    // Draw one card
    const card = newGame.stock.pop()!;
    card.faceUp = true;
    newGame.waste.push(card);
  }
  
  newGame.moves++;
  return newGame;
}

/**
 * Get the color of a card
 */
export function getCardColor(card: Card): 'red' | 'black' {
  return SUIT_COLORS[card.suit];
}

/**
 * Get numeric value of a rank (A=1, K=13)
 */
export function getRankValue(rank: Rank): number {
  return RANK_VALUES[rank];
}

/**
 * Check if a card can be moved to a foundation pile
 */
export function canMoveToFoundation(card: Card, foundation: Card[]): boolean {
  if (foundation.length === 0) {
    // Only Aces can start a foundation
    return card.rank === 'A';
  }
  
  const topCard = foundation[foundation.length - 1];
  
  // Must be same suit and one rank higher
  return card.suit === topCard.suit && 
         getRankValue(card.rank) === getRankValue(topCard.rank) + 1;
}

/**
 * Check if a card can be moved to a tableau pile
 */
export function canMoveToTableau(card: Card, tableau: Card[]): boolean {
  if (tableau.length === 0) {
    // Only Kings can go on empty tableau
    return card.rank === 'K';
  }
  
  const topCard = tableau[tableau.length - 1];
  
  // Must be opposite color and one rank lower
  return getCardColor(card) !== getCardColor(topCard) &&
         getRankValue(card.rank) === getRankValue(topCard.rank) - 1;
}

/**
 * Get cards from a pile location
 */
function getCardsFromPile(game: GameState, from: PileLocation): Card[] {
  switch (from.type) {
    case 'stock':
      return game.stock;
    case 'waste':
      return game.waste;
    case 'foundation':
      return game.foundations[from.index];
    case 'tableau':
      return game.tableau[from.index];
  }
}

/**
 * Move cards between piles
 */
export function moveCards(
  game: GameState,
  from: PileLocation,
  to: PileLocation,
  count: number = 1
): GameState {
  const newGame = deepCloneGame(game);
  
  // Get source and destination piles
  const sourcePile = getCardsFromPile(newGame, from);
  const destPile = getCardsFromPile(newGame, to);
  
  // Get the cards to move
  const startIndex = sourcePile.length - count;
  if (startIndex < 0) return game; // Invalid move
  
  const cardsToMove = sourcePile.slice(startIndex);
  if (cardsToMove.length === 0) return game;
  
  const firstCard = cardsToMove[0];
  
  // Validate move
  let isValid = false;
  
  if (to.type === 'foundation') {
    // Only single cards can go to foundation
    if (count === 1) {
      isValid = canMoveToFoundation(firstCard, destPile);
    }
  } else if (to.type === 'tableau') {
    isValid = canMoveToTableau(firstCard, destPile);
  }
  
  if (!isValid) return game;
  
  // Perform the move
  sourcePile.splice(startIndex, count);
  destPile.push(...cardsToMove);
  
  // Flip newly exposed card
  if (from.type === 'tableau' && sourcePile.length > 0) {
    const newTopCard = sourcePile[sourcePile.length - 1];
    if (!newTopCard.faceUp) {
      newTopCard.faceUp = true;
    }
  }
  
  newGame.moves++;
  newGame.gameWon = isGameWon(newGame);
  
  return newGame;
}

/**
 * Check if game is won (all 52 cards in foundations)
 */
export function isGameWon(game: GameState): boolean {
  const totalFoundationCards = game.foundations.reduce(
    (sum, f) => sum + f.length,
    0
  );
  return totalFoundationCards === 52;
}

/**
 * Deep clone game state
 */
function deepCloneGame(game: GameState): GameState {
  return {
    stock: game.stock.map(c => ({ ...c })),
    waste: game.waste.map(c => ({ ...c })),
    foundations: game.foundations.map(f => f.map(c => ({ ...c }))),
    tableau: game.tableau.map(t => t.map(c => ({ ...c }))),
    moves: game.moves,
    gameWon: game.gameWon,
    startTime: game.startTime,
  };
}

/**
 * Auto-move cards to foundations when possible
 */
export function autoMoveToFoundations(game: GameState): GameState {
  let newGame = deepCloneGame(game);
  let moved = true;
  
  while (moved) {
    moved = false;
    
    // Check waste pile
    if (newGame.waste.length > 0) {
      const card = newGame.waste[newGame.waste.length - 1];
      for (let i = 0; i < 4; i++) {
        if (canMoveToFoundation(card, newGame.foundations[i])) {
          newGame = moveCards(
            newGame,
            { type: 'waste', index: 0 },
            { type: 'foundation', index: i },
            1
          );
          moved = true;
          break;
        }
      }
    }
    
    // Check tableau piles
    if (!moved) {
      for (let t = 0; t < 7; t++) {
        const pile = newGame.tableau[t];
        if (pile.length > 0) {
          const card = pile[pile.length - 1];
          for (let f = 0; f < 4; f++) {
            if (canMoveToFoundation(card, newGame.foundations[f])) {
              newGame = moveCards(
                newGame,
                { type: 'tableau', index: t },
                { type: 'foundation', index: f },
                1
              );
              moved = true;
              break;
            }
          }
          if (moved) break;
        }
      }
    }
  }
  
  return newGame;
}

/**
 * Get valid moves for a card
 */
export function getValidMoves(
  game: GameState,
  from: PileLocation,
  cardIndex: number
): PileLocation[] {
  const moves: PileLocation[] = [];
  const pile = getCardsFromPile(game, from);
  const card = pile[cardIndex];
  
  if (!card || !card.faceUp) return moves;
  
  // Single card moves to foundations
  if (cardIndex === pile.length - 1) {
    for (let i = 0; i < 4; i++) {
      if (canMoveToFoundation(card, game.foundations[i])) {
        moves.push({ type: 'foundation', index: i });
      }
    }
  }
  
  // Moves to tableau
  for (let i = 0; i < 7; i++) {
    if (from.type === 'tableau' && from.index === i) continue;
    if (canMoveToTableau(card, game.tableau[i])) {
      moves.push({ type: 'tableau', index: i });
    }
  }
  
  return moves;
}
