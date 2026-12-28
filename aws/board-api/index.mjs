// Answers GET and PUT /board by reading and writing one JSON object in the S3 bucket.
// Requires the BOARD_BUCKET, BOARD_KEY and BOARD_TOKEN environment variables. Not part of the site build.
// PUT must send the same value in the x-board-token header; GET stays open because it only reads the title.
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client({});
const Bucket = process.env.BOARD_BUCKET;
const Key = process.env.BOARD_KEY ?? 'board.json';
const Token = process.env.BOARD_TOKEN;

export const handler = async (event) => {
    const method = event.requestContext?.http?.method ?? 'UNKNOWN';
    console.log(`Received ${method} /board`);

    if (method === 'GET') {
        try {
            const res = await s3.send(new GetObjectCommand({ Bucket, Key }));
            const data = JSON.parse(await res.Body.transformToString());
            return json(200, { title: data.title ?? null, message: 'Loaded from S3' });
        } catch (err) {
            if (err.name === 'NoSuchKey') {
                return json(200, { title: null, message: 'No saved board yet' });
            }
            throw err;
        }
    }

    if (method === 'PUT') {
        // Fails closed: if BOARD_TOKEN is missing, no save is accepted.
        const sent = event.headers?.['x-board-token'];
        if (!Token || sent !== Token) {
            return json(401, { message: 'Invalid or missing token' });
        }
        const body = event.body ? JSON.parse(event.body) : {};
        if (typeof body.title !== 'string') {
            return json(400, { message: 'title must be a string' });
        }
        await s3.send(new PutObjectCommand({
            Bucket,
            Key,
            Body: JSON.stringify({ title: body.title }),
            ContentType: 'application/json',
        }));
        console.log(`Saved title to ${Bucket}/${Key}`);
        return json(200, { ok: true, message: 'Saved to S3', title: body.title });
    }

    return json(405, { message: `Method ${method} not allowed` });
};

const json = (statusCode, payload) => ({
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
});
