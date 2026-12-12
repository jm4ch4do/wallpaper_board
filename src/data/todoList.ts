export type TodoGroupKey = 'today' | 'week' | 'later';

export interface TodoGroupDef {
    key: TodoGroupKey;
    title: string;
}

export interface TodoTask {
    label: string;
    done: boolean;
    group: TodoGroupKey;
}

// Edit this list to add, rename or reorder the TODO LIST groups — the panel renders straight from it.
export const todoGroups: TodoGroupDef[] = [
    { key: 'today', title: 'Today' },
    { key: 'week', title: 'This Week' },
    { key: 'later', title: 'Later' },
];

// Edit this list to add or remove tasks — the panel renders straight from it. `group` must match a key in `todoGroups`.
export const todoTasks: TodoTask[] = [
    { label: 'Introduction', done: true, group: 'today' },
    { label: 'Fundamentals Part 1', done: false, group: 'today' },
    { label: 'Fundamentals Part 2', done: true, group: 'week' },
    { label: 'Development Environment', done: false, group: 'week' },
    { label: 'Mini Project', done: true, group: 'week' },
    { label: 'Clipboard Website', done: false, group: 'week' },
    { label: 'Loopstudios Website', done: true, group: 'later' },
    { label: 'Shortly Website', done: false, group: 'later' },
    { label: 'Testimonial Grid Website', done: false, group: 'later' },
    { label: 'Design of VMPlatforms', done: false, group: 'later' },
];
