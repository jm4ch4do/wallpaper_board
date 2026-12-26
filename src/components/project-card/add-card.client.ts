// Adds a blank card from the hidden template just before the "+" tile, then tells the drag script to renumber.
// Binds once per page, like the other project-card scripts.
import { bindTemplateAdd } from '../../behaviors/clone-template';

const root = document.documentElement;
if (root.dataset.addCardBound !== 'true') {
    root.dataset.addCardBound = 'true';

    bindTemplateAdd({
        trigger: '[data-add-card]',
        target: '[data-add-target]',
        template: '[data-card-template]',
        onAdded: () => document.dispatchEvent(new Event('project-cards:changed')),
    });
}
