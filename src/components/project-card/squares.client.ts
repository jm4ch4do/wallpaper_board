// Progress squares and the editable "filled / total" counter on each project card.
// Clicking a square fills squares 1 through it; clicking the last filled square clears it and those after it. Clicking the counter lets you type "N / M": M sets the square count and the first N squares get filled.
// Handlers are delegated from the document, so squares added by the counter edit work without their own listeners.
// Binds once per page. Compiled to public/js/components/project-card/squares.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const root = document.documentElement;
    if (root.dataset.projectCardSquaresBound === 'true') return;
    root.dataset.projectCardSquaresBound = 'true';

    const MAX_SQUARES = 20;

    const isEditing = (counter: HTMLElement): boolean => counter.getAttribute('contenteditable') === 'true';

    const counterFrom = (target: EventTarget | null): HTMLElement | null =>
        target instanceof Element ? target.closest<HTMLElement>('[data-counter-text]') : null;

    const setFilled = (square: HTMLElement, filled: boolean): void => {
        square.dataset.squareState = filled ? 'filled' : 'empty';
        square.classList.toggle('f-tone', filled);
        square.classList.toggle('e-tone', !filled);
    };

    const updateCounter = (card: HTMLElement): void => {
        const squares = [...card.querySelectorAll<HTMLElement>('[data-project-card-squares] .sq')];
        const filled = squares.filter((square) => square.dataset.squareState === 'filled').length;
        const text = card.querySelector<HTMLElement>('[data-counter-text]');
        if (text) text.textContent = card.hasAttribute('data-inactive') ? '0 / 0' : `${filled} / ${squares.length}`;
    };

    const setSquareCount = (container: HTMLElement, total: number, filled: number): void => {
        const squares = [...container.querySelectorAll<HTMLElement>('.sq')];
        while (squares.length < total) {
            const square = document.createElement('span');
            square.className = 'sq cursor-pointer';
            container.append(square);
            squares.push(square);
        }
        squares.slice(total).forEach((square) => square.remove());
        squares.slice(0, total).forEach((square, index) => {
            square.dataset.squareIndex = String(index);
            setFilled(square, index < filled);
        });
    };

    const parseCounter = (text: string): { filled: number; total: number } | null => {
        const match = /^\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(text);
        if (!match) return null;

        const total = Number(match[2]);
        if (total < 1 || total > MAX_SQUARES) return null;
        return { filled: Math.min(Number(match[1]), total), total };
    };

    const startCounterEdit = (counter: HTMLElement): void => {
        counter.setAttribute('contenteditable', 'true');
        counter.dataset.editing = 'true';
        counter.focus();
        const range = document.createRange();
        range.selectNodeContents(counter);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
    };

    // Save applies the typed "N / M" when it is valid. Otherwise the text is rebuilt from the squares.
    const finishCounterEdit = (counter: HTMLElement, save: boolean): void => {
        const card = counter.closest<HTMLElement>('[data-project-card]');
        const container = card?.querySelector<HTMLElement>('[data-project-card-squares]');
        const parsed = save ? parseCounter(counter.textContent ?? '') : null;

        counter.removeAttribute('contenteditable');
        delete counter.dataset.editing;

        if (card && container && parsed) setSquareCount(container, parsed.total, parsed.filled);
        if (card) updateCounter(card);
    };

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;

        const counter = counterFrom(event.target);
        if (counter) {
            if (!isEditing(counter)) startCounterEdit(counter);
            return;
        }

        const square = event.target.closest<HTMLElement>('[data-project-card-squares] .sq');
        const card = square?.closest<HTMLElement>('[data-project-card]');
        if (!square || !card) return;

        const squares = [...card.querySelectorAll<HTMLElement>('[data-project-card-squares] .sq')];
        const index = squares.indexOf(square);
        const filled = squares.filter((item) => item.dataset.squareState === 'filled').length;
        // Clicking the last filled square clears it; any other click fills squares 1 through the clicked one
        const target = filled === index + 1 ? index : index + 1;
        squares.forEach((item, i) => setFilled(item, i < target));
        updateCounter(card);
    });

    // Typing in the counter must not reach the title, drag or TODO handlers
    document.addEventListener('keydown', (event) => {
        const counter = counterFrom(event.target);
        if (!counter || !isEditing(counter)) return;
        event.stopPropagation();

        if (event.key === 'Enter') {
            event.preventDefault();
            counter.blur();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            finishCounterEdit(counter, false);
            counter.blur();
        }
    }, true);

    document.addEventListener('focusout', (event) => {
        const counter = counterFrom(event.target);
        if (counter && isEditing(counter)) finishCounterEdit(counter, true);
    });
})();
