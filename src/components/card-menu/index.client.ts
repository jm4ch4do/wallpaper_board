// Opens and closes the board menu. Closes on outside click, Escape, or after an item is picked.
(() => {
    const root = document.documentElement;
    if (root.dataset.cardMenuBound === 'true') return;
    root.dataset.cardMenuBound = 'true';

    const closeAll = (): void => {
        document.querySelectorAll<HTMLElement>('[data-card-menu]').forEach((menu) => {
            menu.hidden = true;
        });
        document.querySelectorAll<HTMLElement>('[data-card-menu-toggle]').forEach((toggle) => {
            toggle.setAttribute('aria-expanded', 'false');
        });
    };

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const toggle = event.target.closest<HTMLElement>('[data-card-menu-toggle]');
        if (toggle) {
            const menu = toggle.closest('[data-card-menu-root]')?.querySelector<HTMLElement>('[data-card-menu]');
            if (!menu) return;
            const willOpen = menu.hidden;
            closeAll();
            menu.hidden = !willOpen;
            toggle.setAttribute('aria-expanded', String(willOpen));
            return;
        }

        if (event.target.closest('[data-card-menu-item]')) {
            closeAll();
            return;
        }

        if (!event.target.closest('[data-card-menu-root]')) closeAll();
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeAll();
    });
})();
