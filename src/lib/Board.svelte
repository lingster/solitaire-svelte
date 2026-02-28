<script lang="ts">
  import Pile from './Pile.svelte';
  import Card from './Card.svelte';
  import { game, selectedCard, elapsedTime, startTimer, resetTimer } from './store';
  import { onMount } from 'svelte';
  
  onMount(() => {
    startTimer();
    return () => resetTimer();
  });
  
  function handleStockClick() {
    selectedCard.set(null);
    game.draw();
  }
  
  function handleWasteClick() {
    if ($game.waste.length === 0) return;
    
    if ($selectedCard) {
      selectedCard.set(null);
    } else {
      selectedCard.set({
        location: { type: 'waste', index: 0 },
        cardIndex: $game.waste.length - 1,
        cards: 1,
      });
    }
  }
  
  function handleNewGame() {
    if (confirm('Start a new game?')) {
      game.newGame();
      resetTimer();
      startTimer();
    }
  }
  
  function handleAutoMove() {
    game.autoMove();
  }
  
  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  
  function clearSelection() {
    selectedCard.set(null);
  }
  
  $: topWasteCard = $game.waste.length > 0 
    ? $game.waste[$game.waste.length - 1] 
    : null;
  
  $: wasteSelected = $selectedCard?.location.type === 'waste';
</script>

<svelte:window on:click={clearSelection} />

<!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
<div class="w-full max-w-4xl mx-auto p-4" on:click|stopPropagation>
  <!-- Header -->
  <div class="flex justify-between items-center mb-6">
    <h1 class="text-2xl font-bold text-white">Solitaire</h1>
    
    <div class="flex items-center gap-4">
      <div class="text-white font-mono">
        ⏱️ {formatTime($elapsedTime)}
      </div>
      <div class="text-white">
        Moves: {$game.moves}
      </div>
      <button class="btn" on:click={handleAutoMove}>
        Auto
      </button>
      <button class="btn" on:click={handleNewGame}>
        New Game
      </button>
    </div>
  </div>
  
  <!-- Top row: Stock, Waste, and Foundations -->
  <div class="flex justify-between mb-8">
    <!-- Stock and Waste -->
    <div class="flex gap-4">
      <!-- Stock -->
      <button 
        class="pile"
        on:click|stopPropagation={handleStockClick}
        aria-label="Stock pile, {$game.stock.length} cards"
      >
        {#if $game.stock.length > 0}
          <div class="card card-back">
            <div class="w-full h-full flex items-center justify-center">
              <span class="text-blue-300/50 text-xs">{$game.stock.length}</span>
            </div>
          </div>
        {:else}
          <div class="card-placeholder flex items-center justify-center">
            <span class="text-green-600/50 text-3xl">↺</span>
          </div>
        {/if}
      </button>
      
      <!-- Waste -->
      <button
        class="pile"
        on:click|stopPropagation={handleWasteClick}
        aria-label="Waste pile"
      >
        {#if topWasteCard}
          <Card 
            card={topWasteCard} 
            selected={wasteSelected}
          />
        {:else}
          <div class="card-placeholder"></div>
        {/if}
      </button>
    </div>
    
    <!-- Foundations -->
    <div class="flex gap-2">
      {#each $game.foundations as foundation, i}
        <Pile
          cards={foundation}
          location={{ type: 'foundation', index: i }}
          spread={false}
        />
      {/each}
    </div>
  </div>
  
  <!-- Tableau -->
  <div class="flex gap-2 justify-center">
    {#each $game.tableau as pile, i}
      <Pile
        cards={pile}
        location={{ type: 'tableau', index: i }}
        spread={true}
      />
    {/each}
  </div>
</div>

<!-- Win Modal -->
{#if $game.gameWon}
  <div class="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div class="bg-felt-light rounded-2xl p-8 text-center shadow-2xl border-2 border-gold">
      <div class="text-6xl mb-4">🎉</div>
      <h2 class="text-3xl font-bold text-white mb-2">You Win!</h2>
      <p class="text-green-300 mb-2">
        Time: {formatTime($elapsedTime)}
      </p>
      <p class="text-green-300 mb-6">
        Moves: {$game.moves}
      </p>
      <button
        class="btn px-8 py-3 text-lg"
        on:click={() => { game.newGame(); resetTimer(); startTimer(); }}
      >
        Play Again
      </button>
    </div>
  </div>
{/if}
