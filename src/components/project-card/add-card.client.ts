// Adds a blank card from the hidden template just before the "+" tile.
// Binds once per page, like the other project-card scripts.
(() => {
    const root = document.documentElement;
    if (root.dataset.addCardBound === 'true') return;
    root.dataset.addCardBound = 'true';

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const addButton = event.target.closest<HTMLElement>('[data-add-card]');
        if (!addButton) return;

        const row = document.querySelector<HTMLElement>('[data-add-target]');
        const template = document.querySelector<HTMLTemplateElement>('[data-card-template]');
        const card = template?.content.firstElementChild;
        if (!row || !card) return;

        row.append(card.cloneNode(true));
        document.dispatchEvent(new Event('project-cards:changed'));
    });
})();
