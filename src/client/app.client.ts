// Accent mastery squares. Compiled to public/js/client/app.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
// MAIN CARD lectures live in src/components/main-card/index.client.ts.
import { loadTitle, saveTitle } from '../behaviors/board-sync';

(() => {
    const accentStepSquares = [...document.querySelectorAll<HTMLElement>('[data-accent-step-squares] .sq')];

    accentStepSquares.forEach((square) => {
        square.addEventListener('click', () => {
            const isCurrentlyFilled = square.dataset.squareState === 'filled';

            if (isCurrentlyFilled) {
                // Toggle from filled to empty
                square.dataset.squareState = 'empty';
                square.classList.remove('f-c');
                square.classList.add('e-c');
            } else {
                // Toggle from empty to filled
                square.dataset.squareState = 'filled';
                square.classList.remove('e-c');
                square.classList.add('f-c');
            }
        });
    });
})();

// Board title sync with the AWS API: loads on start, saves on rename, and the Refresh button reloads.
(() => {
    const titleHost = document.querySelector<HTMLElement>('[data-board-title]');
    const titleText = titleHost?.querySelector<HTMLElement>('[data-editable-title]');
    const refreshButton = document.querySelector<HTMLButtonElement>('[data-board-refresh]');
    if (!titleText) return;

    // The status shows as the refresh icon's tooltip, so the header stays clean
    const showStatus = (message: string): void => {
        if (refreshButton) refreshButton.title = message;
    };

    const refresh = async (): Promise<void> => {
        if (refreshButton) refreshButton.disabled = true;
        showStatus('Loading…');
        try {
            const title = await loadTitle();
            if (title) titleText.textContent = title;
            showStatus('Up to date');
        } catch (error) {
            showStatus('Offline: showing last text');
            console.error(error);
        } finally {
            if (refreshButton) refreshButton.disabled = false;
        }
    };

    document.addEventListener('editable-title:change', async (event) => {
        if (!(event.target instanceof Element) || !event.target.closest('[data-board-title]')) return;

        showStatus('Saving…');
        try {
            await saveTitle((event as CustomEvent<{ text: string }>).detail.text);
            showStatus('Saved');
        } catch (error) {
            showStatus('Not saved: check connection');
            console.error(error);
        }
    });

    refreshButton?.addEventListener('click', () => void refresh());
    void refresh();
})();

