// Adds a stat from the hidden template to the end of the stats row, and removes a stat when its palette confirms a delete.
// Colour and icon picks are applied by the shared palette-target behaviour.
// Binds once per page. Compiled to public/js/components/footer-stats/index.client.js by scripts/build-client.mjs.
import { bindPaletteTarget } from '../../behaviors/palette-target';
import { bindTemplateAdd } from '../../behaviors/clone-template';

const root = document.documentElement;
if (root.dataset.footerStatsBound !== 'true') {
    root.dataset.footerStatsBound = 'true';

    bindTemplateAdd({ trigger: '[data-add-stat]', target: '[data-footer-stats]', template: '[data-footer-stat-template]' });
    bindPaletteTarget({ target: '[data-footer-stat]' });

    document.addEventListener('color-palette:delete', (event) => {
        if (!(event.target instanceof Element)) return;
        event.target.closest('[data-footer-stat]')?.remove();
    });
}
