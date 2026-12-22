// Sanity project and dataset identifiers are public, not credentials.
// Environment variables can override these defaults for alternate deployments.
export const projectId=process.env.NEXT_PUBLIC_SANITY_PROJECT_ID||"r7aknjtw";
export const dataset=process.env.NEXT_PUBLIC_SANITY_DATASET||"production";
