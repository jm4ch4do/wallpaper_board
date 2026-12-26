// Accent mastery squares. Compiled to public/js/client/app.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
// MAIN CARD lectures live in src/components/main-card/index.client.ts.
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
