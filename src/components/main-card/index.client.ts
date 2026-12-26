// MAIN CARD behavior: lecture toggle, gear menu (move, rename, delete), add from the board menu, hexagon letter and colour from the palette, and the progress ring.
// Binds once per page. Compiled to public/js/components/main-card/index.client.js by scripts/build-client.mjs.
import { bindTemplateAdd } from '../../behaviors/clone-template';
import { bindPaletteTarget } from '../../behaviors/palette-target';

const root = document.documentElement;
if (root.dataset.mainCardBound !== 'true') {
    root.dataset.mainCardBound = 'true';

    const requireElement = <T extends Element>(scope: ParentNode, selector: string): T => {
        const element = scope.querySelector<T>(selector);
        if (!element) throw new Error(`Missing element: ${selector}`);
        return element;
    };

    const letterElement = (): SVGTextElement | null => document.querySelector<SVGTextElement>('[data-mission-letter-text]');
    const lectureRows = (scope: ParentNode = document): HTMLElement[] => [...scope.querySelectorAll<HTMLElement>('[data-lecture]')];
    const isActive = (row: HTMLElement): boolean => row.dataset.active === 'true';

    const setActive = (row: HTMLElement, active: boolean): void => {
        row.dataset.active = String(active);
        requireElement<HTMLElement>(row, '[data-lecture-toggle]').setAttribute('aria-pressed', String(active));
        requireElement<HTMLElement>(row, '.dot').classList.toggle('dot-on', active);
    };

    // The Delete item swaps for an inline "Confirm delete" button; closing the menu brings the item back
    const showDeleteConfirm = (row: HTMLElement, open: boolean): void => {
        requireElement<HTMLElement>(row, '[data-lecture-delete]').hidden = open;
        requireElement<HTMLElement>(row, '[data-lecture-delete-confirm]').hidden = !open;
    };

    const setMenuOpen = (row: HTMLElement, open: boolean): void => {
        requireElement<HTMLElement>(row, '[data-lecture-menu]').hidden = !open;
        requireElement<HTMLElement>(row, '[data-lecture-gear]').setAttribute('aria-expanded', String(open));
        if (!open) showDeleteConfirm(row, false);
    };

    // Moves a lecture one place up or down within its own column
    const moveLecture = (row: HTMLElement, direction: -1 | 1): void => {
        const sibling = direction < 0 ? row.previousElementSibling : row.nextElementSibling;
        if (!(sibling instanceof HTMLElement) || !sibling.matches('[data-lecture]')) return;
        if (direction < 0) sibling.before(row);
        else sibling.after(row);
        setMenuOpen(row, false);
    };

    const progressRing = requireElement<SVGElement>(document, '[data-progress-ring]');
    const circumference = Number(progressRing.dataset.progressCircumference);
    const lectureCount = requireElement<HTMLElement>(document, '[data-lecture-count]');

    const updateProgress = (): void => {
        const rows = lectureRows();
        const completed = rows.filter(isActive).length;
        lectureCount.textContent = `${completed} / ${rows.length}`;

        const length = rows.length ? (completed / rows.length) * circumference : 0;
        progressRing.style.strokeDasharray = `${length} ${circumference - length}`;
    };

    bindTemplateAdd({
        trigger: '[data-add-lecture-column="1"]',
        target: '[data-lecture-list][data-lecture-column="1"]',
        template: '[data-lecture-template]',
        onAdded: updateProgress,
    });

    bindTemplateAdd({
        trigger: '[data-add-lecture-column="2"]',
        target: '[data-lecture-list][data-lecture-column="2"]',
        template: '[data-lecture-template]',
        onAdded: updateProgress,
    });

    // The "+ Add bullet" item expands the left/right choice; the choice resets whenever the board menu is toggled
    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        if (event.target.closest('[data-card-menu-toggle]')) {
            document.querySelector<HTMLElement>('[data-add-lecture-choice]')?.setAttribute('hidden', '');
            document.querySelector<HTMLElement>('[data-add-lecture-toggle]')?.setAttribute('aria-expanded', 'false');
            return;
        }

        const toggle = event.target.closest<HTMLElement>('[data-add-lecture-toggle]');
        if (!toggle) return;
        const choice = document.querySelector<HTMLElement>('[data-add-lecture-choice]');
        if (!choice) return;
        const open = choice.hidden;
        choice.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        // Any click outside a lecture's menu closes it, which also cancels an open delete confirm
        if (!event.target.closest('[data-lecture-menu], [data-lecture-gear]')) {
            lectureRows().forEach((row) => setMenuOpen(row, false));
        }

        const gear = event.target.closest<HTMLElement>('[data-lecture-gear]');
        if (gear) {
            const row = gear.closest<HTMLElement>('[data-lecture]');
            if (row) {
                const menu = requireElement<HTMLElement>(row, '[data-lecture-menu]');
                setMenuOpen(row, menu.hidden === true);
            }
            return;
        }

        const menuRow = event.target.closest<HTMLElement>('[data-lecture-menu]')?.closest<HTMLElement>('[data-lecture]');
        if (menuRow) {
            if (event.target.closest('[data-lecture-up]')) moveLecture(menuRow, -1);
            else if (event.target.closest('[data-lecture-down]')) moveLecture(menuRow, 1);
            else if (event.target.closest('[data-lecture-edit]')) {
                setMenuOpen(menuRow, false);
                requireElement<HTMLElement>(menuRow, '[data-editable-title-edit]').click();
            }
            else if (event.target.closest('[data-lecture-delete]')) showDeleteConfirm(menuRow, true);
            else if (event.target.closest('[data-lecture-delete-confirm]')) {
                menuRow.remove();
                updateProgress();
            }
            return;
        }

        // The whole label toggles, except text that is being renamed
        const toggle = event.target.closest<HTMLElement>('[data-lecture-toggle], [data-lecture-text]');
        if (toggle && !event.target.closest('[data-editable-title-edit], [data-editable-title][contenteditable="true"]')) {
            const row = toggle.closest<HTMLElement>('[data-lecture]');
            if (!row) return;
            setActive(row, !isActive(row));
            updateProgress();
        }
    });

    // The palette's letter grid sets the hexagon letter
    document.addEventListener('color-palette:letter', (event) => {
        const letter = letterElement();
        if (!letter) return;
        letter.textContent = (event as CustomEvent<{ letter: string }>).detail.letter;
    });

    bindPaletteTarget({ target: '[data-main-card]' });

    updateProgress();
}
