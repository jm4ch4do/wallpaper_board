// Lecture toggles, progress ring and accent squares.
// Compiled to public/js/client/app.client.js by tsconfig.client.json. Wrapped in an IIFE so no names leak into the page.
(() => {
    const requireElement = <T extends Element>(root: ParentNode, selector: string): T => {
        const element = root.querySelector<T>(selector);
        if (!element) throw new Error(`Missing element: ${selector}`);
        return element;
    };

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
