// Applies a colour picked in the card's palette: sets --tone, toggles inactive styling and refreshes the counter label.
// Removes the card when its palette confirms a delete, then tells the drag script to renumber.
// Binds once per page. Compiled to public/js/components/project-card/index.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const root = document.documentElement;
    if (root.dataset.projectCardToneBound === 'true') return;
    root.dataset.projectCardToneBound = 'true';

    document.addEventListener('color-palette:delete', (event) => {
        if (!(event.target instanceof Element)) return;
        const card = event.target.closest<HTMLElement>('[data-project-card]');
        if (!card) return;

        card.remove();
        document.dispatchEvent(new Event('project-cards:changed'));
    });

    document.addEventListener('color-palette:pick', (event) => {
        if (!(event.target instanceof Element)) return;
        const card = event.target.closest<HTMLElement>('[data-project-card]');
        if (!card) return;

        const { value, inactive } = (event as CustomEvent<{ value: string; inactive: boolean }>).detail;
        card.style.setProperty('--tone', value);
        card.toggleAttribute('data-inactive', inactive);

        const counter = card.querySelector<HTMLElement>('[data-counter-text]');
        if (counter && counter.dataset.editing !== 'true') {
            const squares = [...card.querySelectorAll<HTMLElement>('[data-project-card-squares] .sq')];
            const filled = squares.filter((square) => square.dataset.squareState === 'filled').length;
            counter.textContent = inactive ? '0 / 0' : `${filled} / ${squares.length}`;
        }
    });
})();
