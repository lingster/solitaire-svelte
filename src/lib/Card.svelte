<script lang="ts">
  import type { Card } from './types';
  import { SUIT_SYMBOLS, SUIT_COLORS } from './types';
  
  export let card: Card;
  export let selected: boolean = false;
  export let validDrop: boolean = false;
  export let stacked: boolean = false;
  export let stackOffset: number = 0;
  
  $: symbol = SUIT_SYMBOLS[card.suit];
  $: colorClass = SUIT_COLORS[card.suit] === 'red' ? 'card-red' : 'card-black';
</script>

<div
  class="card"
  class:card-front={card.faceUp}
  class:card-back={!card.faceUp}
  class:card-dragging={selected}
  class:card-valid-drop={validDrop}
  style={stacked ? `margin-top: ${stackOffset}px` : ''}
  role="button"
  tabindex="0"
  aria-label={card.faceUp ? `${card.rank} of ${card.suit}` : 'Face down card'}
  on:click
  on:keydown
  on:mousedown
  on:touchstart
>
  {#if card.faceUp}
    <div class="w-full flex justify-between items-start {colorClass}">
      <span class="text-sm font-bold leading-none">{card.rank}</span>
      <span class="text-lg leading-none">{symbol}</span>
    </div>
    
    <div class="text-4xl {colorClass}">
      {symbol}
    </div>
    
    <div class="w-full flex justify-between items-end rotate-180 {colorClass}">
      <span class="text-sm font-bold leading-none">{card.rank}</span>
      <span class="text-lg leading-none">{symbol}</span>
    </div>
  {:else}
    <div class="w-full h-full flex items-center justify-center">
      <div class="w-14 h-20 rounded border-2 border-blue-400/30 
                  bg-gradient-to-br from-blue-600/20 to-blue-800/20">
      </div>
    </div>
  {/if}
</div>

<style>
  .card {
    position: relative;
  }
</style>
