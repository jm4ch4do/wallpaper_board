// Applies a colour or icon that the colour palette dispatched on an item. A colour sets --tone (icon and label follow it), an icon swaps the path inside the item.
// The palette dispatches `color-palette:pick` with detail { value, inactive } and `color-palette:icon` with detail { path } on its swatch or icon button.

export interface PaletteTargetOptions {
    target: string;
    icon?: string;
    onPick?: (item: HTMLElement, detail: { value: string; inactive: boolean }) => void;
}

export const bindPaletteTarget = ({ target, icon = '[data-footer-icon]', onPick }: PaletteTargetOptions): void => {
    const itemFrom = (event: Event): HTMLElement | null =>
        event.target instanceof Element ? event.target.closest<HTMLElement>(target) : null;

    document.addEventListener('color-palette:pick', (event) => {
        const item = itemFrom(event);
        if (!item) return;

        const detail = (event as CustomEvent<{ value: string; inactive: boolean }>).detail;
        item.style.setProperty('--tone', detail.value);
        onPick?.(item, detail);
    });

    document.addEventListener('color-palette:icon', (event) => {
        const path = itemFrom(event)?.querySelector<SVGPathElement>(icon);
        if (!path) return;

        path.setAttribute('d', (event as CustomEvent<{ path: string }>).detail.path);
    });
};
