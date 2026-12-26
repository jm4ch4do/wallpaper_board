// Opens and closes the board menu. Closes on outside click, Escape, or after an item is picked.
// Binds once per page. Compiled to public/js/components/card-menu/index.client.js by scripts/build-client.mjs.
import { createPopoverGroup } from '../../behaviors/popover';

const root = document.documentElement;
if (root.dataset.cardMenuBound !== 'true') {
    root.dataset.cardMenuBound = 'true';

    const menu = createPopoverGroup({ root: '[data-card-menu-root]', toggle: '[data-card-menu-toggle]', panel: '[data-card-menu]' });

    document.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('[data-card-menu-item]')) menu.closeAll();
    });
}
