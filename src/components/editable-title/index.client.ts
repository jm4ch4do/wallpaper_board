// Inline rename for any EditableTitle on the page. Loaded by each instance, but binds only once.
// Handlers are delegated from the document, so every instance works without its own listeners.
// Compiled to public/js/components/editable-title/index.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const root = document.documentElement;
    if (root.dataset.editableTitleBound === 'true') return;
    root.dataset.editableTitleBound = 'true';

    const isEditing = (title: HTMLElement): boolean => title.getAttribute('contenteditable') === 'true';

    const titleFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>('[data-editable-title]') : null;

    const startEdit = (title: HTMLElement): void => {
        // Remember the saved text so Escape can restore it
        title.dataset.savedText = title.textContent ?? '';
        title.setAttribute('contenteditable', 'true');
        title.dataset.editing = 'true';
        title.focus();
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(title);
        selection?.removeAllRanges();
        selection?.addRange(range);
    };

    const finishEdit = (title: HTMLElement, save: boolean): void => {
        const maxLength = Number(title.dataset.maxLength) || 60;
        const text = (title.textContent ?? '').trim().slice(0, maxLength);
        title.textContent = save && text ? text : (title.dataset.savedText ?? '');
        title.removeAttribute('contenteditable');
        delete title.dataset.editing;
        delete title.dataset.savedText;

        const edit = title.closest('[data-editable-title-root]')?.querySelector<HTMLElement>('[data-editable-title-edit]');
        edit?.setAttribute('aria-label', `Rename ${title.textContent}`);

        if (save && text) {
            title.dispatchEvent(new CustomEvent('editable-title:change', { bubbles: true, detail: { text } }));
        }
    };

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const root = event.target.closest<HTMLElement>('[data-editable-title-root]');
        const title = root?.querySelector<HTMLElement>('[data-editable-title]');
        if (!root || !title) return;

        // While renaming, clicks in the <summary> must not toggle the group
        if (isEditing(title) && event.target.closest('summary')) {
            event.preventDefault();
            return;
        }

        if (event.target.closest('[data-editable-title-edit]')) {
            // The pencil often sits inside a <summary>, so stop it from toggling the group
            event.preventDefault();
            startEdit(title);
        }
    });

    // The title often sits inside a <summary>, whose Enter/Space handling would toggle the group.
    // Stop those keys at the title while editing so typing never collapses the group.
    document.addEventListener('keydown', (event) => {
        const title = titleFrom(event.target);
        if (!title || !isEditing(title)) return;
        event.stopPropagation();

        if (event.key === 'Enter') {
            event.preventDefault();
            title.blur();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            finishEdit(title, false);
            title.blur();
        }
    }, true);

    document.addEventListener('focusout', (event) => {
        const title = titleFrom(event.target);
        if (title && isEditing(title)) finishEdit(title, true);
    });
})();
