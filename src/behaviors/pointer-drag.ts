// Reorders items inside a container with the mouse. Pointer events are used instead of HTML5 drag, which Sucrose does not deliver.
// An item moves before or after the item under the pointer (by mouse side), or to the end when released on empty container space.

export interface PointerDragOptions {
    item: string;
    container: string;
    handle: string;
    onDragStart?: (item: HTMLElement) => void;
    onDrop?: (item: HTMLElement) => void;
    onDragEnd?: (item: HTMLElement) => void;
}

const DRAG_THRESHOLD = 5;

export const createPointerDrag = ({ item: itemSelector, container: containerSelector, handle: handleSelector, onDragStart, onDrop, onDragEnd }: PointerDragOptions): void => {
    let pending: { item: HTMLElement; pointerId: number; x: number; y: number } | null = null;
    let dragged: HTMLElement | null = null;
    // Set after a real drag so the click that follows pointerup does not reach the item's controls
    let suppressClick = false;

    const itemFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>(itemSelector) : null;

    const containerFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>(containerSelector) : null;

    const clearDropMarks = (): void => {
        document.querySelectorAll(`${itemSelector}[data-drop-side]`).forEach((el) => el.removeAttribute('data-drop-side'));
    };

    const endDrag = (): void => {
        const item = dragged;
        dragged = null;
        if (!item) return;
        item.style.transform = '';
        item.style.zIndex = '';
        item.style.pointerEvents = '';
        document.body.style.userSelect = '';
        clearDropMarks();
        onDragEnd?.(item);
        suppressClick = true;
    };

    // The item or container under the pointer. The dragged item ignores pointer events, so this finds what is underneath it
    const targetAt = (x: number, y: number): { item: HTMLElement | null; container: HTMLElement | null } => {
        const target = document.elementFromPoint(x, y);
        return { item: itemFrom(target), container: containerFrom(target) };
    };

    const sideOf = (el: HTMLElement, x: number): 'before' | 'after' => {
        const rect = el.getBoundingClientRect();
        return x < rect.left + rect.width / 2 ? 'before' : 'after';
    };

    const updateDropMarks = (x: number, y: number): void => {
        clearDropMarks();
        const { item } = targetAt(x, y);
        if (item && item !== dragged) item.dataset.dropSide = sideOf(item, x);
    };

    const dropAt = (x: number, y: number): void => {
        const item = dragged;
        if (!item) return;
        const target = targetAt(x, y);
        if (target.item) {
            if (target.item !== item) {
                if (sideOf(target.item, x) === 'before') target.item.before(item);
                else target.item.after(item);
            }
        } else if (target.container) {
            target.container.append(item);
        }
        onDrop?.(item);
    };

    document.addEventListener('pointerdown', (event: PointerEvent) => {
        suppressClick = false;
        if (event.button !== 0 || !(event.target instanceof Element)) return;
        // Only the handle starts a drag, so palettes and inline editing keep their own behaviour
        if (!event.target.closest(handleSelector)) return;
        const item = itemFrom(event.target);
        if (!item) return;
        pending = { item, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    });

    document.addEventListener('pointermove', (event: PointerEvent) => {
        if (!pending || event.pointerId !== pending.pointerId) return;
        const dx = event.clientX - pending.x;
        const dy = event.clientY - pending.y;
        if (!dragged) {
            // Small movements stay a click
            if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
            dragged = pending.item;
            dragged.setPointerCapture(pending.pointerId);
            dragged.style.zIndex = '10';
            dragged.style.pointerEvents = 'none';
            document.body.style.userSelect = 'none';
            onDragStart?.(dragged);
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

    // Swallow the click that a finished drag would otherwise send to the item's controls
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
};
