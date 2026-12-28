// Syncs the board's saved text with the AWS Lambda Function URL. The token comes from .env.local at build time (see scripts/build-client.mjs).
// The API answers GET with { "title": string } and PUT with the same JSON body plus the x-board-token header.

declare const __BOARD_TOKEN__: string;

export const BOARD_API_URL = 'https://oma3h57tyzi3dy23quiddm4hvu0umojf.lambda-url.us-east-1.on.aws/board';

const isConfigured = (): boolean => !BOARD_API_URL.includes('REPLACE-ME');

export const loadTitle = async (): Promise<string | null> => {
    if (!isConfigured()) throw new Error('Board API URL is not configured');

    const response = await fetch(BOARD_API_URL, { method: 'GET' });
    if (!response.ok) throw new Error(`Load failed: ${response.status}`);

    const data = (await response.json()) as { title?: unknown };
    return typeof data.title === 'string' ? data.title : null;
};

export const saveTitle = async (title: string): Promise<void> => {
    if (!isConfigured()) throw new Error('Board API URL is not configured');

    const response = await fetch(BOARD_API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-board-token': __BOARD_TOKEN__ },
        body: JSON.stringify({ title }),
    });
    if (!response.ok) throw new Error(`Save failed: ${response.status}`);
};
