import { test, expect } from '@playwright/test';

test.describe('Solitaire Game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has title', async ({ page }) => {
    await expect(page).toHaveTitle(/Solitaire/);
  });

  test('displays game board', async ({ page }) => {
    // Check for main heading
    await expect(page.getByRole('heading', { name: 'Solitaire' })).toBeVisible();
    
    // Check for New Game button
    await expect(page.getByRole('button', { name: 'New Game' })).toBeVisible();
    
    // Check for Auto button
    await expect(page.getByRole('button', { name: 'Auto' })).toBeVisible();
  });

  test('displays stock pile with cards', async ({ page }) => {
    const stockPile = page.getByLabel(/Stock pile/);
    await expect(stockPile).toBeVisible();
  });

  test('displays 7 tableau piles', async ({ page }) => {
    for (let i = 1; i <= 7; i++) {
      const pile = page.getByLabel(`tableau pile ${i}`);
      await expect(pile).toBeVisible();
    }
  });

  test('displays 4 foundation piles', async ({ page }) => {
    for (let i = 1; i <= 4; i++) {
      const pile = page.getByLabel(`foundation pile ${i}`);
      await expect(pile).toBeVisible();
    }
  });

  test('shows move counter starting at 0', async ({ page }) => {
    await expect(page.getByText('Moves: 0')).toBeVisible();
  });

  test('shows timer', async ({ page }) => {
    // Timer should show 00:00 or similar format
    await expect(page.getByText(/⏱️ \d{2}:\d{2}/)).toBeVisible();
  });

  test('can draw from stock pile', async ({ page }) => {
    const stockPile = page.getByLabel(/Stock pile/);
    
    // Click stock to draw
    await stockPile.click();
    
    // Move counter should increment
    await expect(page.getByText('Moves: 1')).toBeVisible();
  });

  test('can start new game', async ({ page }) => {
    // Draw some cards first
    const stockPile = page.getByLabel(/Stock pile/);
    await stockPile.click();
    await stockPile.click();
    
    // Confirm we have moves
    await expect(page.getByText('Moves: 2')).toBeVisible();
    
    // Click new game and accept dialog
    page.on('dialog', dialog => dialog.accept());
    await page.getByRole('button', { name: 'New Game' }).click();
    
    // Moves should reset
    await expect(page.getByText('Moves: 0')).toBeVisible();
  });

  test('timer increments over time', async ({ page }) => {
    // Wait for 2 seconds
    await page.waitForTimeout(2000);
    
    // Timer should show at least 00:01
    const timerText = await page.getByText(/⏱️ \d{2}:\d{2}/).textContent();
    expect(timerText).toBeTruthy();
    
    // Extract seconds and verify > 0
    const match = timerText?.match(/(\d{2}):(\d{2})/);
    if (match) {
      const totalSeconds = parseInt(match[1]) * 60 + parseInt(match[2]);
      expect(totalSeconds).toBeGreaterThanOrEqual(1);
    }
  });

  test('cards are displayed in tableau', async ({ page }) => {
    // Each tableau pile should have at least one visible card
    // The first pile has 1 card (face up)
    const firstPile = page.getByLabel('tableau pile 1');
    const cards = firstPile.locator('[role="button"]');
    
    // Should have at least one card
    await expect(cards.first()).toBeVisible();
  });

  test('can click on face-up cards', async ({ page }) => {
    // Find a face-up card in tableau (they have aria-label with rank and suit)
    const faceUpCard = page.locator('[aria-label*=" of "]').first();
    
    if (await faceUpCard.isVisible()) {
      // Should be able to click without error
      await faceUpCard.click();
    }
  });

  test('responsive layout works on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Game should still be visible
    await expect(page.getByRole('heading', { name: 'Solitaire' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'New Game' })).toBeVisible();
  });
});

test.describe('Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('cards have appropriate aria labels', async ({ page }) => {
    // Face-up cards should have descriptive labels
    const faceUpCards = page.locator('[aria-label*=" of "]');
    const count = await faceUpCards.count();
    
    // Should have multiple face-up cards (7 tableau top cards + any drawn)
    expect(count).toBeGreaterThanOrEqual(7);
  });

  test('face-down cards have appropriate labels', async ({ page }) => {
    const faceDownCards = page.locator('[aria-label="Face down card"]');
    const count = await faceDownCards.count();
    
    // Should have face-down cards in tableau
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('buttons are keyboard accessible', async ({ page }) => {
    // Tab to New Game button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Should be able to focus buttons
    const focusedElement = page.locator(':focus');
    await expect(focusedElement).toBeVisible();
  });
});
