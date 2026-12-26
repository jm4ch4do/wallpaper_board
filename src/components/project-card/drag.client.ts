// Reorders project cards across both rows. Dropping on a card places the card before or after it (by mouse side); dropping on empty row space appends it.
// Binds once per page. Compiled to public/js/components/project-card/drag.client.js by scripts/build-client.mjs.
import { createPointerDrag } from '../../behaviors/pointer-drag';

const root = document.documentElement;
if (root.dataset.projectCardDragBound !== 'true') {
    root.dataset.projectCardDragBound = 'true';

    // Hexagon numbers follow the cards' order on the page, across both rows
    const renumberCards = (): void => {
        document.querySelectorAll('[data-project-card]').forEach((card, index) => {
            const number = card.querySelector('[data-card-number]');
            if (number) number.textContent = String(index + 1);
        });
    };

    document.addEventListener('project-cards:changed', renumberCards);

    createPointerDrag({
        item: '[data-project-card]',
        container: '[data-cards-row]',
        handle: '[data-drag-handle]',
        onDragStart: (card) => {
            card.dataset.dragging = 'true';
        },
        onDragEnd: (card) => {
            delete card.dataset.dragging;
        },
        onDrop: renumberCards,
    });
}
