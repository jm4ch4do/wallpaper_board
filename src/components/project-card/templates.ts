export type CardTone = 'blue' | 'cyan' | 'purple' | 'amber' | 'green' | 'gray';

// Main colour of each template: hexagon, meta line and filled squares.
// Blues are placeholders until the exact colour is provided.
export const cardTemplates: Record<CardTone, string> = {
    blue: '#3b82f6',
    cyan: '#22d3ee',
    purple: '#c084fc',
    amber: '#d4a85a',
    green: '#6ab87a',
    gray: '#868D9D',
};

// Every colour offered by the card palette popup
export const paletteColors: readonly string[] = [
    cardTemplates.blue,
    cardTemplates.cyan,
    cardTemplates.purple,
    cardTemplates.amber,
    cardTemplates.green,
    cardTemplates.gray,
];
