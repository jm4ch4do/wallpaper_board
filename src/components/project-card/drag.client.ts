// Reorders project cards across both rows. Dropping on a card places the card before or after it (by mouse side); dropping on empty row space appends it.
// Binds once per page. Compiled to public/js/components/project-card/drag.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const root = document.documentElement;
    if (root.dataset.projectCardDragBound === 'true') return;
    root.dataset.projectCardDragBound = 'true';

    let dragged: HTMLElement | null = null;

    const cardFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>('[data-project-card]') : null;

    const rowFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>('[data-cards-row]') : null;

    const clearDropMarks = (): void => {
        document.querySelectorAll('[data-drop-side]').forEach((card) => card.removeAttribute('data-drop-side'));
    };

    const endDrag = (): void => {
        if (dragged) delete dragged.dataset.dragging;
        dragged = null;
        clearDropMarks();
    };

    // Hexagon numbers follow the cards' order on the page, across both rows
    const renumberCards = (): void => {
        document.querySelectorAll('[data-project-card]').forEach((card, index) => {
            const number = card.querySelector('[data-card-number]');
            if (number) number.textContent = String(index + 1);
        });
    };

    document.addEventListener('project-cards:changed', renumberCards);

    document.addEventListener('dragstart', (event) => {
        // Other draggables (TODO rows) also bubble here, so leave them alone
        const card = cardFrom(event.target);
        if (!card) return;

        // Keep text selection working inside a title that is being renamed
        if (event.target instanceof Element && event.target.closest('[contenteditable="true"]')) {
            event.preventDefault();
            return;
        }

        dragged = card;
        card.dataset.dragging = 'true';
        // Chromium will not complete a drop when the drag payload is empty
        event.dataTransfer?.setData('text/plain', card.querySelector('h3')?.textContent?.trim() ?? 'card');
        if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    });

    document.addEventListener('dragover', (event) => {
        if (!dragged) return;

        const card = cardFrom(event.target);
        const row = rowFrom(event.target);
        if (!card && !row) return;

        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';

        clearDropMarks();
        if (card && card !== dragged) {
            const rect = card.getBoundingClientRect();
            card.dataset.dropSide = event.clientX < rect.left + rect.width / 2 ? 'before' : 'after';
        }
    });

    document.addEventListener('drop', (event) => {
        if (!dragged) return;
        event.preventDefault();

        const card = cardFrom(event.target);
        if (card) {
            if (card !== dragged) {
                if (card.dataset.dropSide === 'before') card.before(dragged);
                else card.after(dragged);
            }
        } else {
            rowFrom(event.target)?.append(dragged);
        }
        renumberCards();
        endDrag();
    });

    document.addEventListener('dragend', endDrag);
})();
