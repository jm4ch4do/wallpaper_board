export type CompletedGroup = 'week' | 'month' | 'earlier';

export interface CompletedTask {
    label: string;
    /** Display date, e.g. 'Nov 08'. */
    date: string;
    group: CompletedGroup;
}

// Completed tasks shown in the COMPLETED TASKS panel, grouped by when they were finished.
export const completedTasks: CompletedTask[] = [
    { label: 'Introduction', date: 'Nov 08', group: 'week' },
    { label: 'Fundamentals Part 1', date: 'Nov 08', group: 'week' },
    { label: 'Fundamentals Part 2', date: 'Nov 03', group: 'month' },
    { label: 'Development Environment', date: 'Nov 01', group: 'month' },
    { label: 'Mini Project', date: 'Nov 01', group: 'month' },
    { label: 'Clipboard Website', date: 'Nov 01', group: 'month' },
    { label: 'Loopstudios Website', date: 'Oct 28', group: 'earlier' },
    { label: 'Shortly Website', date: 'Oct 25', group: 'earlier' },
    { label: 'Testimonial Grid Website', date: 'Oct 24', group: 'earlier' },
    { label: 'Design of VMPlatforms', date: 'Oct 20', group: 'earlier' },
];
