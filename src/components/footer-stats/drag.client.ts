// Reorders footer stats along the stats row. Grab a stat by its grip; dropping on a stat places it before or after that stat (by mouse side), dropping on the row's empty space moves it to the end.
// Binds once per page. Compiled to public/js/components/footer-stats/drag.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const root = document.documentElement;
    if (root.dataset.footerStatDragBound === 'true') return;
    root.dataset.footerStatDragBound = 'true';

    const DRAG_THRESHOLD = 5;

    let pending: { stat: HTMLElement; pointerId: number; x: number; y: number } | null = null;
    let dragged: HTMLElement | null = null;
    // Set after a real drag so the click that follows pointerup does not reach the stat's palette
    let suppressClick = false;

    const statFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>('[data-footer-stat]') : null;

    const listFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>('[data-footer-stats]') : null;

    const clearDropMarks = (): void => {
        document.querySelectorAll('[data-footer-stat][data-drop-side]').forEach((stat) => stat.removeAttribute('data-drop-side'));
    };

    const endDrag = (): void => {
        const stat = dragged;
        dragged = null;
        if (!stat) return;
        stat.style.transform = '';
        stat.style.zIndex = '';
        stat.style.pointerEvents = '';
        document.body.style.userSelect = '';
        clearDropMarks();
        suppressClick = true;
    };

    // The stat or stats row under the pointer. The dragged stat ignores pointer events, so this finds what is underneath it
    const targetAt = (x: number, y: number): { stat: HTMLElement | null; list: HTMLElement | null } => {
        const target = document.elementFromPoint(x, y);
        return { stat: statFrom(target), list: listFrom(target) };
    };

    const sideOf = (stat: HTMLElement, x: number): 'before' | 'after' => {
        const rect = stat.getBoundingClientRect();
        return x < rect.left + rect.width / 2 ? 'before' : 'after';
    };

    const updateDropMarks = (x: number, y: number): void => {
        clearDropMarks();
        const { stat } = targetAt(x, y);
        if (stat && stat !== dragged) stat.dataset.dropSide = sideOf(stat, x);
    };

    // Moves the dragged stat to where it was released: beside a stat, or at the end of the row
    const dropAt = (x: number, y: number): void => {
        const stat = dragged;
        if (!stat) return;
        const target = targetAt(x, y);
        if (target.stat) {
            if (target.stat === stat) return;
            if (sideOf(target.stat, x) === 'before') target.stat.before(stat);
            else target.stat.after(stat);
        } else if (target.list) {
            target.list.append(stat);
        }
    };

    document.addEventListener('pointerdown', (event: PointerEvent) => {
        suppressClick = false;
        if (event.button !== 0 || !(event.target instanceof Element)) return;
        // Only the grip starts a drag, so the palette and inline editing keep their own behaviour
        if (!event.target.closest('[data-drag-handle]')) return;
        const stat = statFrom(event.target);
        if (!stat) return;
        pending = { stat, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    });

    document.addEventListener('pointermove', (event: PointerEvent) => {
        if (!pending || event.pointerId !== pending.pointerId) return;
        const dx = event.clientX - pending.x;
        const dy = event.clientY - pending.y;
        if (!dragged) {
            // Small movements stay a click
            if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
            dragged = pending.stat;
            dragged.setPointerCapture(pending.pointerId);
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

    // Swallow the click that a finished drag would otherwise send to the stat's controls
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
