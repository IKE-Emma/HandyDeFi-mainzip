/**
 * Server-side utility functions
 */

/**
 * Generate a simple hash of content (same algorithm as client-side document-service)
 */
export function generateContentHash(content: string): string {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

/**
 * Create job agreement content string
 */
export function createAgreementContent(jobDetails: {
  title: string;
  amount: string;
  currency: string;
  description?: string;
}): string {
  return `JOB AGREEMENT: ${jobDetails.title} - ${jobDetails.amount} ${jobDetails.currency} - ${new Date().toISOString()} - ${jobDetails.description || ''}`;
}
