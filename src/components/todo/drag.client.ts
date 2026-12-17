// Drag and drop for TODO rows: reorder within a group or move between groups.
// Loaded by index.astro and scoped to its [data-todo-panel] root.
// Compiled to public/js/components/todo/drag.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const panel = document.querySelector<HTMLElement>('[data-todo-panel]');
    if (!panel) return;

    const requireElement = <T extends Element>(root: ParentNode, selector: string): T => {
        const element = root.querySelector<T>(selector);
        if (!element) throw new Error(`Missing element: ${selector}`);
        return element;
    };

    const scroller = requireElement<HTMLElement>(panel, '[data-todo-scroll]');
    let draggedRow: HTMLElement | null = null;
    let sourceGroup: HTMLDetailsElement | null = null;

    const refreshGroup = (group: HTMLElement): void => {
        const rows = [...group.querySelectorAll<HTMLElement>('[data-done]')];
        rows.forEach((row, i) => {
            requireElement<HTMLElement>(row, '[data-todo-index]').textContent = String(i + 1);
        });
        requireElement<HTMLElement>(group, '[data-todo-count]').textContent = String(rows.length);
    };

    panel.addEventListener('dragstart', (event: DragEvent) => {
        if (!(event.target instanceof Element) || !event.dataTransfer) return;
        // While a row label is being renamed, let the text be selected instead of dragging the row
        if (event.target.closest('[contenteditable="true"]')) {
            event.preventDefault();
            return;
        }
        const row = event.target.closest<HTMLElement>('[data-done]');
        if (!row) return;
        draggedRow = row;
        sourceGroup = row.closest<HTMLDetailsElement>('[data-todo-group]');
        row.style.opacity = '0.4';
        event.dataTransfer.effectAllowed = 'move';
        // Firefox only starts a drag when some data is set
        event.dataTransfer.setData('text/plain', requireElement<HTMLElement>(row, '[data-todo-label]').textContent ?? '');
    });

    panel.addEventListener('dragover', (event: DragEvent) => {
        const row = draggedRow;
        if (!row || !event.dataTransfer || !(event.target instanceof Element)) return;

        // Scroll the list when the pointer nears its top or bottom edge
        const box = scroller.getBoundingClientRect();
        if (event.clientX >= box.left && event.clientX <= box.right) {
            if (event.clientY < box.top + 40) scroller.scrollTop -= 12;
            else if (event.clientY > box.bottom - 40) scroller.scrollTop += 12;
        }

        const group = event.target.closest<HTMLDetailsElement>('[data-todo-group]');
        if (!group) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';

        // Hovering a collapsed group opens it so its rows can be targeted
        if (!group.open) group.open = true;

        const targetRow = event.target.closest<HTMLElement>('[data-done]');
        if (targetRow) {
            if (targetRow === row) return;
            const rect = targetRow.getBoundingClientRect();
            if (event.clientY > rect.top + rect.height / 2) targetRow.after(row);
            else targetRow.before(row);
        } else if (event.target.closest('summary')) {
            // Over a group title: append to the end of that group
            if (row.closest('[data-todo-group]') !== group) {
                requireElement<HTMLElement>(group, '[data-todo-input]').before(row);
            }
        } else if (!group.querySelector('[data-done]')) {
            // Empty group list: place the row there
            requireElement<HTMLElement>(group, '[data-todo-input]').before(row);
        }
    });

    panel.addEventListener('drop', (event: DragEvent) => {
        // Stop browsers from treating the dropped text as a link or navigation
        if (draggedRow) event.preventDefault();
    });

    panel.addEventListener('dragend', () => {
        const row = draggedRow;
        if (!row) return;
        const group = row.closest<HTMLElement>('[data-todo-group]');
        row.style.opacity = '';
        if (group) refreshGroup(group);
        if (sourceGroup && sourceGroup !== group) refreshGroup(sourceGroup);
        draggedRow = null;
        sourceGroup = null;
    });
})();
