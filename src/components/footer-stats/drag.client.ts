// Reorders footer stats along the stats row. Grab a stat by its grip; dropping on a stat places it before or after that stat (by mouse side), dropping on the row's empty space moves it to the end.
// Binds once per page. Compiled to public/js/components/footer-stats/drag.client.js by scripts/build-client.mjs.
import { createPointerDrag } from '../../behaviors/pointer-drag';

const root = document.documentElement;
if (root.dataset.footerStatDragBound !== 'true') {
    root.dataset.footerStatDragBound = 'true';
    createPointerDrag({ item: '[data-footer-stat]', container: '[data-footer-stats]', handle: '[data-drag-handle]' });
}
