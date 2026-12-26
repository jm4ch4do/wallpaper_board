// Applies a colour or icon picked from the footer quote's palette: colour sets --tone (icon and text follow it), icon swaps the path.
// Binds once per page. Compiled to public/js/components/footer-quote/index.client.js by scripts/build-client.mjs.
import { bindPaletteTarget } from '../../behaviors/palette-target';

const root = document.documentElement;
if (root.dataset.footerQuoteBound !== 'true') {
    root.dataset.footerQuoteBound = 'true';

    bindPaletteTarget({ target: '[data-footer-fixed]' });
}
