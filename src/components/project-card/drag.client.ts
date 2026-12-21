// Reorders project cards across both rows. Dropping on a card places the card before or after it (by mouse side); dropping on empty row space appends it.
// Binds once per page. Compiled to public/js/components/project-card/drag.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const root = document.documentElement;
    if (root.dataset.projectCardDragBound === 'true') return;
    root.dataset.projectCardDragBound = 'true';

    const DRAG_THRESHOLD = 5;

    let pending: { card: HTMLElement; pointerId: number; x: number; y: number } | null = null;
    let dragged: HTMLElement | null = null;
    // Set after a real drag so the click that follows pointerup does not reach the card's controls
    let suppressClick = false;

    const cardFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>('[data-project-card]') : null;

    const rowFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>('[data-cards-row]') : null;

    const clearDropMarks = (): void => {
        document.querySelectorAll('[data-drop-side]').forEach((card) => card.removeAttribute('data-drop-side'));
    };

    const endDrag = (): void => {
        const card = dragged;
        dragged = null;
        if (!card) return;
        delete card.dataset.dragging;
        card.style.transform = '';
        card.style.zIndex = '';
        card.style.pointerEvents = '';
        document.body.style.userSelect = '';
        clearDropMarks();
        suppressClick = true;
    };

    // The card or row under the pointer, ignoring the card being dragged
    const targetAt = (x: number, y: number): { card: HTMLElement | null; row: HTMLElement | null } => {
        // The dragged card ignores pointer events, so this finds what is underneath it
        const target = document.elementFromPoint(x, y);
        return { card: cardFrom(target), row: rowFrom(target) };
    };

    const sideOf = (card: HTMLElement, x: number): 'before' | 'after' => {
        const rect = card.getBoundingClientRect();
        return x < rect.left + rect.width / 2 ? 'before' : 'after';
    };

    const updateDropMarks = (x: number, y: number): void => {
        clearDropMarks();
        const { card } = targetAt(x, y);
        if (card && card !== dragged) card.dataset.dropSide = sideOf(card, x);
    };

    // Moves the dragged card to where it was released: beside a card, or at the end of a row
    const dropAt = (x: number, y: number): void => {
        const card = dragged;
        if (!card) return;
        const target = targetAt(x, y);
        if (target.card) {
            if (target.card !== card) {
                if (sideOf(target.card, x) === 'before') target.card.before(card);
                else target.card.after(card);
            }
        } else if (target.row) {
            target.row.append(card);
        }
        renumberCards();
    };

    // Hexagon numbers follow the cards' order on the page, across both rows
    const renumberCards = (): void => {
        document.querySelectorAll('[data-project-card]').forEach((card, index) => {
            const number = card.querySelector('[data-card-number]');
            if (number) number.textContent = String(index + 1);
        });
    };

    document.addEventListener('project-cards:changed', renumberCards);

    document.addEventListener('pointerdown', (event: PointerEvent) => {
        suppressClick = false;
        if (event.button !== 0 || !(event.target instanceof Element)) return;
        // Only the corner bracket starts a drag
        if (!event.target.closest('[data-drag-handle]')) return;
        const card = cardFrom(event.target);
        if (!card) return;
        pending = { card, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    });

    document.addEventListener('pointermove', (event: PointerEvent) => {
        if (!pending || event.pointerId !== pending.pointerId) return;
        const dx = event.clientX - pending.x;
        const dy = event.clientY - pending.y;
        if (!dragged) {
            // Small movements stay a click
            if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
            dragged = pending.card;
            dragged.setPointerCapture(pending.pointerId);
            dragged.dataset.dragging = 'true';
            dragged.style.zIndex = '10';
            dragged.style.pointerEvents = 'none';
            document.body.style.userSelect = 'none';
        }
        dragged.style.transform = `translate(${dx}px, ${dy}px)`;
        updateDropMarks(event.clientX, event.clientY);
    });

    const onRelease = (event: PointerEvent): void => {
        if (!pending || event.pointerId !== pending.pointerId) return;
        if (dragged) {
            dropAt(event.clientX, event.clientY);
            endDrag();
        }
        pending = null;
    };

    document.addEventListener('pointerup', onRelease);
    document.addEventListener('pointercancel', onRelease);

    // Swallow the click that a finished drag would otherwise send to the card
    document.addEventListener(
        'click',
        (event: MouseEvent) => {
            if (!suppressClick) return;
            suppressClick = false;
            event.preventDefault();
            event.stopPropagation();
        },
        true,
    );
})();
