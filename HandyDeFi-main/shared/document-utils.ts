/**
 * Shared Document Utilities - Used by both client and server
 * Ensures consistent hash generation and document content across environments
 */

export type DocumentType = 'agreement' | 'terms' | 'specification';

/**
 * Generate a simple hash of content - consistent across client and server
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
 * Create job agreement content string - deterministic (no embedded timestamps)
 * Timestamp should be passed in for consistency
 */
export function createAgreementContent(jobDetails: {
  title: string;
  amount: string;
  currency: string;
  clientName?: string;
  handymanName?: string;
  description?: string;
  createdAt?: string;
}): string {
  return `
JOB AGREEMENT CONTRACT

Title: ${jobDetails.title}
Amount: ${jobDetails.amount} ${jobDetails.currency}
Date: ${jobDetails.createdAt || 'TBD'}

CLIENT INFORMATION
Name: ${jobDetails.clientName || 'Client'}

SERVICE PROVIDER INFORMATION  
Name: ${jobDetails.handymanName || 'Service Provider'}

DESCRIPTION OF WORK
${jobDetails.description || 'As specified in the job listing'}

TERMS AND CONDITIONS
1. Payment will be held in escrow until completion
2. Both parties agree to the terms specified above
3. This agreement is binding and recorded on the Movement Network blockchain
4. Disputes will be resolved through the platform's dispute resolution process

DIGITAL SIGNATURES
This document is digitally signed by the parties below, confirming their agreement.
`.trim();
}

/**
 * Create terms of service document
 */
export function createTermsDocument(): string {
  return `
TERMS OF SERVICE FOR ALL-WORK DEFI

This document outlines the terms and conditions for using the All-Work DeFi platform.

1. PLATFORM USAGE
Users agree to use the platform in accordance with all applicable laws and regulations.

2. PAYMENTS AND ESCROW
All payments are held in escrow on the Movement Network blockchain until both parties confirm completion.

3. DIGITAL SIGNATURES
By signing this document digitally, you confirm your identity and agreement to the terms.

4. LIABILITY
The platform is provided as-is. Users assume all responsibility for their transactions.

5. DISPUTE RESOLUTION
Disputes are resolved through the platform's dispute resolution process.

6. BLOCKCHAIN INTEGRATION
All transactions and signatures are recorded on Movement Network Bardock testnet.
`.trim();
}

/**
 * Create job specification document
 */
export function createSpecificationContent(specs: {
  jobTitle: string;
  requirements: string[];
  deliverables: string[];
  timeline?: string;
}): string {
  const requirements = specs.requirements
    .map((req, i) => `${i + 1}. ${req}`)
    .join('\n');
  const deliverables = specs.deliverables
    .map((del, i) => `${i + 1}. ${del}`)
    .join('\n');

  return `
JOB SPECIFICATION

Title: ${specs.jobTitle}

REQUIREMENTS
${requirements}

DELIVERABLES
${deliverables}

${specs.timeline ? `Timeline: ${specs.timeline}` : ''}
`.trim();
}
