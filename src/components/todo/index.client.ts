// TODO LIST behavior: toggle, delete and add tasks.
// Handlers are delegated from the document so rows added in the browser work without re-binding.
// Markup hooks (data-todo-*) live in index.astro, Group.astro and Item.astro.
// Drag and drop lives in drag.client.ts, loaded by index.astro.
// Compiled to public/js/components/todo/index.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const requireElement = <T extends Element>(root: ParentNode, selector: string): T => {
        const element = root.querySelector<T>(selector);
        if (!element) throw new Error(`Missing element: ${selector}`);
        return element;
    };

    const requireClosest = <T extends Element>(element: Element, selector: string): T => {
        const ancestor = element.closest<T>(selector);
        if (!ancestor) throw new Error(`Missing ancestor: ${selector}`);
        return ancestor;
    };

    const refreshTodoGroup = (group: HTMLDetailsElement): void => {
        const rows = [...group.querySelectorAll<HTMLElement>('[data-done]')];
        rows.forEach((row, i) => {
            requireElement<HTMLElement>(row, '[data-todo-index]').textContent = String(i + 1);
        });
        requireElement<HTMLElement>(group, '[data-todo-count]').textContent = String(rows.length);
    };

    const closeTodoInput = (input: HTMLInputElement): void => {
        input.value = '';
        input.style.display = 'none';
    };

    const addTodoTask = (group: HTMLDetailsElement, label: string): void => {
        const template = requireElement<HTMLTemplateElement>(document, '[data-todo-row-template]');
        const templateRow = template.content.firstElementChild;
        if (!templateRow) throw new Error('Missing todo row template');
        const row = templateRow.cloneNode(true) as HTMLElement;
        requireElement<HTMLElement>(row, '[data-editable-title]').textContent = label;
        requireElement<HTMLElement>(row, '[data-todo-toggle]').setAttribute('aria-label', `Mark "${label}" as done`);
        requireElement<HTMLElement>(row, '[data-editable-title-edit]').setAttribute('aria-label', `Rename ${label}`);
        requireElement<HTMLElement>(row, '[data-todo-delete]').setAttribute('aria-label', `Delete "${label}"`);
        requireElement<HTMLInputElement>(group, '[data-todo-input]').before(row);
        refreshTodoGroup(group);
        row.scrollIntoView({ block: 'nearest' });
    };

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const target = event.target;

        // The counter lives inside the group's <summary>; swallow clicks so it doesn't toggle the group
        if (target.closest('[data-todo-counter]')) {
            event.preventDefault();
            return;
        }

        const toggle = target.closest<HTMLElement>('[data-todo-toggle]');
        if (toggle) {
            const row = requireClosest<HTMLElement>(toggle, '[data-done]');
            const done = row.dataset.done !== 'true';
            row.dataset.done = String(done);
            toggle.setAttribute('aria-pressed', String(done));
            return;
        }

        const remove = target.closest<HTMLElement>('[data-todo-delete]');
        if (remove) {
            const group = requireClosest<HTMLDetailsElement>(remove, '[data-todo-group]');
            requireClosest<HTMLElement>(remove, '[data-done]').remove();
            refreshTodoGroup(group);
            return;
        }

        const add = target.closest<HTMLElement>('[data-todo-add-button]');
        if (add) {
            // The button lives inside the <summary>, so stop it from toggling the group
            event.preventDefault();
            const group = requireClosest<HTMLDetailsElement>(add, '[data-todo-group]');
            const input = requireElement<HTMLInputElement>(group, '[data-todo-input]');
            group.open = true;
            input.style.display = '';
            input.focus();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (!(event.target instanceof Element)) return;

        const input = event.target.closest<HTMLInputElement>('[data-todo-input]');
        if (!input) return;

        if (event.key === 'Enter') {
            const label = input.value.trim();
            if (label) addTodoTask(requireClosest<HTMLDetailsElement>(input, '[data-todo-group]'), label);
            closeTodoInput(input);
        } else if (event.key === 'Escape') {
            closeTodoInput(input);
        }
    });

    document.addEventListener('focusout', (event) => {
        if (!(event.target instanceof Element)) return;
        const input = event.target.closest<HTMLInputElement>('[data-todo-input]');
        if (input) closeTodoInput(input);
    });

    // Keep each group's add button label in step with its renamed title (task renames bubble through here too, so skip them)
    document.addEventListener('editable-title:change', (event) => {
        if (!(event.target instanceof Element) || !event.target.closest('summary')) return;
        const group = event.target.closest<HTMLDetailsElement>('[data-todo-group]');
        const add = group?.querySelector<HTMLElement>('[data-todo-add-button]');
        const text = (event as CustomEvent<{ text: string }>).detail.text;
        add?.setAttribute('aria-label', `Add task to ${text}`);
    });
})();
