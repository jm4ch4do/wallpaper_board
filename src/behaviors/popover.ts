// Open and close behaviour for a group of popups. Each popup sits in a root with its own toggle.
// Opening one closes the others. Clicking outside any root, or pressing Escape, closes all of them.

export interface PopoverGroupOptions {
    root: string;
    toggle: string;
    panel: string;
    onClose?: (panel: HTMLElement) => void;
}

export interface PopoverGroup {
    closeAll: () => void;
}

export const createPopoverGroup = ({ root, toggle, panel, onClose }: PopoverGroupOptions): PopoverGroup => {
    // Closes every panel except `except`, which the caller is about to open or toggle
    const closeAll = (except: HTMLElement | null = null): void => {
        document.querySelectorAll<HTMLElement>(panel).forEach((el) => {
            if (el === except) return;
            el.hidden = true;
            onClose?.(el);
        });
        document.querySelectorAll<HTMLElement>(toggle).forEach((el) => {
            el.setAttribute('aria-expanded', 'false');
        });
    };

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const trigger = event.target.closest<HTMLElement>(toggle);
        if (trigger) {
            const el = trigger.closest(root)?.querySelector<HTMLElement>(panel);
            if (!el) return;
            const willOpen = el.hidden;
            closeAll(el);
            el.hidden = !willOpen;
            trigger.setAttribute('aria-expanded', String(willOpen));
            return;
        }

        if (!event.target.closest(root)) closeAll();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeAll();
    });

    return { closeAll: () => closeAll() };
};
