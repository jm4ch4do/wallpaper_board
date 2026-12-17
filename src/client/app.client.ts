// Lecture toggles, progress ring and project/accent squares.
// Compiled to public/js/client/app.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const requireElement = <T extends Element>(root: ParentNode, selector: string): T => {
        const element = root.querySelector<T>(selector);
        if (!element) throw new Error(`Missing element: ${selector}`);
        return element;
    };

    type AccentLetter = 'c' | 'p' | 'gray';

    const lectures = [...document.querySelectorAll<HTMLElement>('[data-lecture-toggle]')];
    const lectureCount = requireElement<HTMLElement>(document, '[data-lecture-count]');
    const progressRing = requireElement<SVGElement>(document, '[data-progress-ring]');
    const progressCircumference = Number(progressRing.dataset.progressCircumference);

    const updateLectureCount = (): void => {
        const completed = lectures.filter((lecture) => lecture.querySelector('.dot-on') !== null).length;
        lectureCount.textContent = `${completed} / ${lectures.length}`;

        const progressLength = (completed / lectures.length) * progressCircumference;
        progressRing.style.strokeDasharray = `${progressLength} ${progressCircumference - progressLength}`;

        lectures.forEach((lecture) => {
            const number = requireElement<HTMLElement>(lecture, '.w-7');
            const isActive = lecture.querySelector('.dot-on') !== null;
            number.classList.toggle('text-white', isActive);
            number.classList.toggle('text-slate-500', !isActive);
        });
    };

    lectures.forEach((lecture) => {
        lecture.addEventListener('click', () => {
            const dot = requireElement<HTMLElement>(lecture, '.dot');
            const isActive = lecture.classList.toggle('text-slate-400');

            lecture.classList.toggle('text-slate-200', !isActive);
            dot.classList.toggle('dot-on', !isActive);
            updateLectureCount();
        });
    });

    const getAccentLetterFromCard = (cardDiv: HTMLElement): AccentLetter => {
        // Determine accent letter from the card's classes or border
        if (cardDiv.classList.contains('border-cyan-400/70')) {
            return 'c';
        }
        const svgText = cardDiv.querySelector('text');
        if (svgText) {
            const color = svgText.getAttribute('fill');
            if (color === '#c084fc') return 'p';
            if (color === '#868D9D') return 'gray';
        }
        return 'c';
    };

    const updateProjectCardCounter = (cardDiv: HTMLElement): void => {
        const squares = [...cardDiv.querySelectorAll<HTMLElement>('[data-project-card-squares] .sq')];
        const filledCount = squares.filter((sq) => sq.dataset.squareState === 'filled').length;

        const counterText = cardDiv.querySelector<HTMLElement>('[data-counter-text]');
        if (counterText) {
            counterText.textContent = `${filledCount} / ${squares.length}`;
        }
    };

    const projectCardSquares = [...document.querySelectorAll<HTMLElement>('[data-project-card-squares] .sq')];

    projectCardSquares.forEach((square) => {
        square.addEventListener('click', () => {
            const containerDiv = square.closest<HTMLElement>('[data-project-card-squares]');
            if (!containerDiv?.parentElement) return;
            const cardDiv = containerDiv.parentElement;
            const accentLetter = getAccentLetterFromCard(cardDiv);

            const isCurrentlyFilled = square.dataset.squareState === 'filled';

            if (isCurrentlyFilled) {
                // Toggle from filled to empty
                square.dataset.squareState = 'empty';
                // Remove all f-* classes and add e-* class
                square.classList.remove(`f-${accentLetter}`);
                square.classList.add(`e-${accentLetter}`);
            } else {
                // Toggle from empty to filled
                square.dataset.squareState = 'filled';
                // Remove e-* class and add f-* class
                square.classList.remove(`e-${accentLetter}`);
                square.classList.add(`f-${accentLetter}`);
            }

            updateProjectCardCounter(cardDiv);
        });
    });

    const accentStepSquares = [...document.querySelectorAll<HTMLElement>('[data-accent-step-squares] .sq')];

    accentStepSquares.forEach((square) => {
        square.addEventListener('click', () => {
            const isCurrentlyFilled = square.dataset.squareState === 'filled';

            if (isCurrentlyFilled) {
                // Toggle from filled to empty
                square.dataset.squareState = 'empty';
                square.classList.remove('f-c');
                square.classList.add('e-c');
            } else {
                // Toggle from empty to filled
                square.dataset.squareState = 'filled';
                square.classList.remove('e-c');
                square.classList.add('f-c');
            }
        });
    });

    updateLectureCount();
})();
