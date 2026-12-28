# TODO

## 1. Storage
1. Decide the storage approach: tiny local server + SQLite (recommended), Django + SQLite, JSON file, or browser storage only.
2. Local storage: collect completed items, form the piece, and store the piece by month.
3. Online sync: a push/pull button, backups, and a version list, with a conflict rule.

### Storage plan (AWS, in progress)
1. Create a storage service under `src/services/` that hides where data is saved. The rest of the repo calls its functions only, so switching from S3 to DynamoDB or another store later changes just the service internals.
2. Move all save and load logic out of the components and behaviours into that service.
3. Make every saved value persist permanently, not only the MY CRM title.
4. Default content: before data loads, show a fixed static board instead of the sample data. Options to decide later: a fixed snapshot in code, or a loading placeholder until the data arrives.
5. Keep the Lambda code in the repo as the single source of truth. Today `aws/board-api/index.mjs` is copied to AWS by hand. Options to decide later: a deploy script that zips and uploads it, a GitHub Actions workflow, or infrastructure as code (AWS SAM or CDK) that also manages the bucket, role, and Function URL settings.

## 2. Layout
4. Add arrows to move and center the dashboard, and store its position.
5. Make the screen adjustable to different sizes.
