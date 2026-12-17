// TODO LIST behavior: toggle, delete and add tasks.
// Handlers are delegated from the document so rows added in the browser work without re-binding.
// Markup hooks (data-todo-*) live in TodoListPanel.astro, TodoGroup.astro and TodoItem.astro.
// Drag and drop lives in TodoListPanel.astro.

const refreshTodoGroup = (group) => {
    const rows = [...group.querySelectorAll('[data-done]')];
    rows.forEach((row, i) => {
        row.querySelector('[data-todo-index]').textContent = i + 1;
    });
    group.querySelector('[data-todo-count]').textContent = rows.length;
};

const closeTodoInput = (input) => {
    input.value = '';
    input.style.display = 'none';
};

const addTodoTask = (group, label) => {
    const template = document.querySelector('[data-todo-row-template]');
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector('[data-todo-label]').textContent = label;
    row.querySelector('[data-todo-toggle]').setAttribute('aria-label', `Mark "${label}" as done`);
    row.querySelector('[data-todo-delete]').setAttribute('aria-label', `Delete "${label}"`);
    group.querySelector('[data-todo-input]').before(row);
    refreshTodoGroup(group);
    row.scrollIntoView({ block: 'nearest' });
};

document.addEventListener('click', (event) => {
    // The counter lives inside the group's <summary>; swallow clicks so it doesn't toggle the group
    if (event.target.closest('[data-todo-counter]')) {
        event.preventDefault();
        return;
    }

    const toggle = event.target.closest('[data-todo-toggle]');
    if (toggle) {
        const row = toggle.closest('[data-done]');
        const done = row.dataset.done !== 'true';
        row.dataset.done = String(done);
        toggle.setAttribute('aria-pressed', String(done));
        return;
    }

    const remove = event.target.closest('[data-todo-delete]');
    if (remove) {
        const group = remove.closest('[data-todo-group]');
        remove.closest('[data-done]').remove();
        refreshTodoGroup(group);
        return;
    }

    const add = event.target.closest('[data-todo-add-button]');
    if (add) {
        // The button lives inside the <summary>, so stop it from toggling the group
        event.preventDefault();
        const group = add.closest('[data-todo-group]');
        const input = group.querySelector('[data-todo-input]');
        group.open = true;
        input.style.display = '';
        input.focus();
    }
});

document.addEventListener('keydown', (event) => {
    const input = event.target.closest('[data-todo-input]');
    if (!input) return;

    if (event.key === 'Enter') {
        const label = input.value.trim();
        if (label) addTodoTask(input.closest('[data-todo-group]'), label);
        closeTodoInput(input);
    } else if (event.key === 'Escape') {
        closeTodoInput(input);
    }
});

document.addEventListener('focusout', (event) => {
    const input = event.target.closest('[data-todo-input]');
    if (input) closeTodoInput(input);
});
