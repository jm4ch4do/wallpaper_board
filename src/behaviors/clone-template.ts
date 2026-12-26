// Adds a copy of a hidden <template>'s first element to the end of a target list when its trigger is clicked.

export interface TemplateAddOptions {
    trigger: string;
    target: string;
    template: string;
    onAdded?: (clone: Element) => void;
}

export const bindTemplateAdd = ({ trigger, target, template, onAdded }: TemplateAddOptions): void => {
    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        if (!event.target.closest(trigger)) return;

        const list = document.querySelector<HTMLElement>(target);
        const item = document.querySelector<HTMLTemplateElement>(template)?.content.firstElementChild;
        if (!list || !item) return;

        const clone = item.cloneNode(true) as Element;
        list.append(clone);
        onAdded?.(clone);
    });
};
