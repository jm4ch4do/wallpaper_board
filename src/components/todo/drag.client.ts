// Drag and drop for TODO rows: reorder within a group or move between groups.
// Uses pointer events instead of HTML5 drag-and-drop, which wallpaper hosts (Sucrose) do not support.
// Loaded by index.astro and scoped to its [data-todo-panel] root.
// Compiled to public/js/components/todo/drag.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const panel = document.querySelector<HTMLElement>('[data-todo-panel]');
    if (!panel) return;

    const requireElement = <T extends Element>(root: ParentNode, selector: string): T => {
        const element = root.querySelector<T>(selector);
        if (!element) throw new Error(`Missing element: ${selector}`);
        return element;
    };

    const scroller = requireElement<HTMLElement>(panel, '[data-todo-scroll]');
    const DRAG_THRESHOLD = 5;

    let pending: { row: HTMLElement; pointerId: number; x: number; y: number } | null = null;
    let draggedRow: HTMLElement | null = null;
    // Floating copy of the dragged row that follows the pointer; the faded original stays in the list as the placeholder
    let ghost: HTMLElement | null = null;
    let sourceGroup: HTMLDetailsElement | null = null;
    let pointerX = 0;
    let pointerY = 0;
    let frame = 0;
    // Set after a real drag so the click that follows pointerup does not toggle or select the row
    let suppressClick = false;

    const refreshGroup = (group: HTMLElement): void => {
        const rows = [...group.querySelectorAll<HTMLElement>('[data-done]')];
        rows.forEach((row, i) => {
            requireElement<HTMLElement>(row, '[data-todo-index]').textContent = String(i + 1);
        });
        requireElement<HTMLElement>(group, '[data-todo-count]').textContent = String(rows.length);
    };

    // Moves the dragged row to the spot under the pointer: beside a row, at the end of a group title, or into an empty group
    const placeRow = (x: number, y: number): void => {
        const row = draggedRow;
        if (!row) return;
        // The dragged row ignores pointer events, so this finds what is underneath it
        const target = document.elementFromPoint(x, y);
        if (!(target instanceof Element)) return;

        const group = target.closest<HTMLDetailsElement>('[data-todo-group]');
        if (!group || !panel.contains(group)) return;

        // Hovering a collapsed group opens it so its rows can be targeted
        if (!group.open) group.open = true;

        const targetRow = target.closest<HTMLElement>('[data-done]');
        if (targetRow) {
            if (targetRow === row) return;
            const rect = targetRow.getBoundingClientRect();
            if (y > rect.top + rect.height / 2) targetRow.after(row);
            else targetRow.before(row);
        } else if (target.closest('summary')) {
            // Over a group title: append to the end of that group
            if (row.closest('[data-todo-group]') !== group) {
                requireElement<HTMLElement>(group, '[data-todo-input]').before(row);
            }
        } else if (!group.querySelector('[data-done]')) {
            // Empty group list: place the row there
            requireElement<HTMLElement>(group, '[data-todo-input]').before(row);
        }
    };

    // Keeps the list scrolling while the pointer rests near its top or bottom edge
    const autoScroll = (): void => {
        if (!draggedRow) return;
        const box = scroller.getBoundingClientRect();
        if (pointerX >= box.left && pointerX <= box.right) {
            if (pointerY < box.top + 40) scroller.scrollTop -= 12;
            else if (pointerY > box.bottom - 40) scroller.scrollTop += 12;
        }
        placeRow(pointerX, pointerY);
        frame = requestAnimationFrame(autoScroll);
    };

    const startDrag = (candidate: NonNullable<typeof pending>): void => {
        draggedRow = candidate.row;
        sourceGroup = candidate.row.closest<HTMLDetailsElement>('[data-todo-group]');
        const rect = candidate.row.getBoundingClientRect();
        ghost = candidate.row.cloneNode(true) as HTMLElement;
        ghost.removeAttribute('data-done');
        Object.assign(ghost.style, {
            position: 'fixed',
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
            margin: '0',
            pointerEvents: 'none',
            zIndex: '1000',
            boxShadow: '0 12px 28px rgba(0, 0, 0, 0.45)',
        });
        document.body.appendChild(ghost);
        candidate.row.setPointerCapture(candidate.pointerId);
        candidate.row.style.opacity = '0.4';
        candidate.row.style.pointerEvents = 'none';
        document.body.style.userSelect = 'none';
        frame = requestAnimationFrame(autoScroll);
    };

    const endDrag = (): void => {
        cancelAnimationFrame(frame);
        const row = draggedRow;
        pending = null;
        if (!row) return;
        const group = row.closest<HTMLElement>('[data-todo-group]');
        ghost?.remove();
        ghost = null;
        row.style.opacity = '';
        row.style.pointerEvents = '';
        document.body.style.userSelect = '';
        if (group) refreshGroup(group);
        if (sourceGroup && sourceGroup !== group) refreshGroup(sourceGroup);
        draggedRow = null;
        sourceGroup = null;
        suppressClick = true;
    };

    panel.addEventListener('pointerdown', (event: PointerEvent) => {
        suppressClick = false;
        if (event.button !== 0 || !(event.target instanceof Element)) return;
        // Only the grip starts a drag, so the row's text and buttons keep their own behaviour
        const handle = event.target.closest('[data-drag-handle]');
        if (!handle) return;
        const row = handle.closest<HTMLElement>('[data-done]');
        if (!row) return;
        pending = { row, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    });

    document.addEventListener('pointermove', (event: PointerEvent) => {
        if (!pending || event.pointerId !== pending.pointerId) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!draggedRow) {
            // Small movements stay a click
            if (Math.hypot(event.clientX - pending.x, event.clientY - pending.y) < DRAG_THRESHOLD) return;
            startDrag(pending);
        }
        if (ghost) ghost.style.transform = `translate(${pointerX - pending.x}px, ${pointerY - pending.y}px)`;
        placeRow(pointerX, pointerY);
    });

    document.addEventListener('pointerup', endDrag);
    document.addEventListener('pointercancel', endDrag);

    // Swallow the click that a finished drag would otherwise send to the row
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
