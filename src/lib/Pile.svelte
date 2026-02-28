<script lang="ts">
  import type { Card as CardType, PileLocation } from './types';
  import Card from './Card.svelte';
  import { selectedCard, game } from './store';
  import { getValidMoves, canMoveToFoundation, canMoveToTableau } from './game';
  
  export let cards: CardType[] = [];
  export let location: PileLocation;
  export let spread: boolean = false;
  export let showPlaceholder: boolean = true;
  
  $: spreadOffset = spread ? 28 : 0;
  
  function handleCardClick(cardIndex: number) {
    const card = cards[cardIndex];
    if (!card.faceUp) return;
    
    if ($selectedCard) {
      // Try to move selected cards here
      const count = $selectedCard.cards;
      game.move($selectedCard.location, location, count);
      selectedCard.set(null);
    } else {
      // Select this card and all cards on top of it
      const cardsToMove = cards.length - cardIndex;
      selectedCard.set({
        location,
        cardIndex,
        cards: cardsToMove,
      });
    }
  }
  
  function handlePlaceholderClick() {
    if ($selectedCard) {
      game.move($selectedCard.location, location, $selectedCard.cards);
      selectedCard.set(null);
    }
  }
  
  function isSelected(cardIndex: number): boolean {
    if (!$selectedCard) return false;
    if ($selectedCard.location.type !== location.type) return false;
    if ($selectedCard.location.index !== location.index) return false;
    return cardIndex >= $selectedCard.cardIndex;
  }
  
  $: isValidDrop = (() => {
    if (!$selectedCard) return false;
    if ($selectedCard.location.type === location.type && 
        $selectedCard.location.index === location.index) return false;
    
    // Get the card being moved
    let sourceCards: CardType[] = [];
    game.subscribe(g => {
      if ($selectedCard) {
        switch ($selectedCard.location.type) {
          case 'waste':
            sourceCards = g.waste;
            break;
          case 'tableau':
            sourceCards = g.tableau[$selectedCard.location.index];
            break;
          case 'foundation':
            sourceCards = g.foundations[$selectedCard.location.index];
            break;
        }
      }
    })();
    
    const movingCard = sourceCards[$selectedCard.cardIndex];
    if (!movingCard) return false;
    
    if (location.type === 'foundation') {
      return canMoveToFoundation(movingCard, cards);
    } else if (location.type === 'tableau') {
      return canMoveToTableau(movingCard, cards);
    }
    return false;
  })();
</script>

<div 
  class="pile"
  class:card-valid-drop={isValidDrop && cards.length === 0}
  role="group"
  aria-label="{location.type} pile {location.index + 1}"
>
  {#if cards.length === 0 && showPlaceholder}
    <button
      class="card-placeholder"
      on:click={handlePlaceholderClick}
      aria-label="Empty pile"
    >
      {#if location.type === 'foundation'}
        <span class="text-green-600/50 text-2xl">A</span>
      {/if}
    </button>
  {/if}
  
  {#each cards as card, i (card.id)}
    <div
      style={spread && i > 0 ? `margin-top: -${100 - spreadOffset}px` : i > 0 ? 'margin-top: -100px' : ''}
      class:relative={true}
      class:z-10={isSelected(i)}
    >
      <Card
        {card}
        selected={isSelected(i)}
        validDrop={isValidDrop && i === cards.length - 1}
        on:click={() => handleCardClick(i)}
      />
    </div>
  {/each}
</div>

<style>
  .pile {
    min-height: 112px;
  }
  
  .card-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>
