/**
 * Document Service - Handles job document management and digital signatures
 * Integrates with secure document smart contract on Movement Network Bardock
 */

export type DocumentType = 'agreement' | 'terms' | 'specification';

export interface JobDocument {
  id: string;
  jobId: string;
  name: string;
  description?: string;
  documentType: DocumentType;
  clientSigned: boolean;
  handymanSigned: boolean;
  clientSignedAt?: string;
  handymanSignedAt?: string;
  contentHash: string;
  createdAt: string;
}

/**
 * Generate simple hash of document content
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
 * Create a job agreement document
 */
export function createAgreementContent(jobDetails: {
  title: string;
  amount: string;
  currency: string;
  clientName: string;
  handymanName: string;
  description?: string;
  startDate?: string;
  dueDate?: string;
}): string {
  return `
JOB AGREEMENT CONTRACT

Title: ${jobDetails.title}
Amount: ${jobDetails.amount} ${jobDetails.currency}
Date: ${new Date().toISOString()}

CLIENT INFORMATION
Name: ${jobDetails.clientName}

SERVICE PROVIDER INFORMATION  
Name: ${jobDetails.handymanName}

DESCRIPTION OF WORK
${jobDetails.description || 'As specified in the job listing'}

${jobDetails.startDate ? `Start Date: ${jobDetails.startDate}` : ''}
${jobDetails.dueDate ? `Due Date: ${jobDetails.dueDate}` : ''}

TERMS AND CONDITIONS
1. Payment will be held in escrow until completion
2. Both parties agree to the terms specified above
3. This agreement is binding and recorded on the Movement Network blockchain
4. Disputes will be resolved through the platform's dispute resolution process

DIGITAL SIGNATURES
This document is digitally signed by the parties below, confirming their agreement.
`;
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
`;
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
`;
}

/**
 * Verify document signature is valid
 */
export function verifyDocumentSignature(
  contentHash: string,
  walletAddress: string,
  signature?: string
): boolean {
  // In production, verify against blockchain
  // For now, just check if signature exists
  return !!signature && signature.length > 0;
}

/**
 * Format document for display
 */
export function formatDocumentName(type: DocumentType, jobTitle: string): string {
  const typeLabels: Record<DocumentType, string> = {
    agreement: 'Job Agreement',
    terms: 'Terms of Service',
    specification: 'Job Specification',
  };
  return `${typeLabels[type]} - ${jobTitle}`;
}

/**
 * Download document as text file
 */
export function downloadDocument(
  content: string,
  filename: string
): void {
  const element = document.createElement('a');
  element.setAttribute(
    'href',
    'data:text/plain;charset=utf-8,' + encodeURIComponent(content)
  );
  element.setAttribute('download', `${filename}.txt`);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

/**
 * Get signature status badge text
 */
export function getSignatureStatus(doc: JobDocument): {
  status: 'pending' | 'partially-signed' | 'signed';
  text: string;
  color: string;
} {
  if (doc.clientSigned && doc.handymanSigned) {
    return {
      status: 'signed',
      text: '✓ Fully Signed',
      color: 'text-green-600',
    };
  }
  if (doc.clientSigned || doc.handymanSigned) {
    return {
      status: 'partially-signed',
      text: '◐ Partially Signed',
      color: 'text-yellow-600',
    };
  }
  return {
    status: 'pending',
    text: '◯ Pending Signatures',
    color: 'text-gray-600',
  };
}
