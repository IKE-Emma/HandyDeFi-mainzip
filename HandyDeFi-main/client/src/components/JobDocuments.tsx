import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { FileText, Download, CheckCircle, Clock } from 'lucide-react';
import type { JobDocument } from '@shared/schema';

function formatTimeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const seconds = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

interface JobDocumentsProps {
  jobId: string;
  userRole: 'client' | 'handyman';
  userId: string;
}

export default function JobDocuments({ jobId, userRole, userId }: JobDocumentsProps) {
  const [documents, setDocuments] = useState<JobDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchDocuments();
  }, [jobId]);

  const fetchDocuments = async () => {
    try {
      const response = await fetch(`/api/job-documents/job/${jobId}`);
      if (!response.ok) throw new Error('Failed to fetch documents');
      const docs = await response.json();
      setDocuments(docs);
    } catch (error) {
      console.error('Error fetching documents:', error);
      toast({ title: 'Error', description: 'Failed to load documents' });
    } finally {
      setLoading(false);
    }
  };

  const handleSign = async (docId: string) => {
    setSigning(docId);
    try {
      const response = await fetch(`/api/job-documents/${docId}/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, userRole }),
      });

      if (!response.ok) throw new Error('Failed to sign document');
      const result = await response.json();
      setDocuments(docs => docs.map(d => d.id === docId ? result.document : d));
      toast({ title: 'Success', description: 'Document signed successfully' });
    } catch (error) {
      console.error('Error signing document:', error);
      toast({ title: 'Error', description: 'Failed to sign document' });
    } finally {
      setSigning(null);
    }
  };

  const handleDownload = (doc: JobDocument) => {
    const element = document.createElement('a');
    const content = `
JOB DOCUMENT - ${doc.name.toUpperCase()}

Type: ${doc.documentType}
Created: ${new Date(doc.createdAt).toLocaleString()}
Content Hash: ${doc.contentHash}

${doc.description || 'No description provided'}

SIGNATURES:
Client: ${doc.clientSigned ? `✓ Signed at ${new Date(doc.clientSignedAt!).toLocaleString()}` : '○ Pending'}
Handyman: ${doc.handymanSigned ? `✓ Signed at ${new Date(doc.handymanSignedAt!).toLocaleString()}` : '○ Pending'}
    `;
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', `${doc.name.replace(/\s+/g, '_')}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const getSignatureStatus = (doc: JobDocument) => {
    if (doc.clientSigned && doc.handymanSigned) {
      return { status: '✓ Fully Signed', color: 'text-green-600', bg: 'bg-green-50' };
    }
    if (doc.clientSigned || doc.handymanSigned) {
      return { status: '◐ Partially Signed', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    }
    return { status: '◯ Pending Signatures', color: 'text-gray-600', bg: 'bg-gray-50' };
  };

  const userHasSigned = (doc: JobDocument) => {
    return userRole === 'client' ? doc.clientSigned : doc.handymanSigned;
  };

  if (loading) {
    return <div className="text-center py-8">Loading documents...</div>;
  }

  if (documents.length === 0) {
    return (
      <Card className="border-2 border-border/50">
        <CardContent className="pt-6 text-center text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No documents yet for this job</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <FileText className="w-5 h-5" />
        Job Documents
      </h3>

      {documents.map(doc => {
        const status = getSignatureStatus(doc);
        const signed = userHasSigned(doc);

        return (
          <Card key={doc.id} className={`border-2 ${status.bg}`}>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-base">{doc.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {doc.documentType} • Created {formatTimeAgo(doc.createdAt)}
                    </p>
                  </div>
                  <div className={`text-sm font-semibold ${status.color}`}>
                    {status.status}
                  </div>
                </div>

                {/* Signature Status */}
                <div className="grid grid-cols-2 gap-3 text-sm bg-white/50 p-3 rounded-lg">
                  <div className="flex items-center gap-2">
                    {doc.clientSigned ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-gray-400" />
                    )}
                    <span>Client: {doc.clientSigned ? 'Signed' : 'Pending'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {doc.handymanSigned ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-gray-400" />
                    )}
                    <span>Handyman: {doc.handymanSigned ? 'Signed' : 'Pending'}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(doc)}
                    className="flex-1"
                    data-testid={`button-download-doc-${doc.id}`}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  {!signed && (
                    <Button
                      size="sm"
                      onClick={() => handleSign(doc.id)}
                      disabled={signing === doc.id}
                      className="flex-1"
                      data-testid={`button-sign-doc-${doc.id}`}
                    >
                      {signing === doc.id ? 'Signing...' : 'Sign Document'}
                    </Button>
                  )}
                  {signed && (
                    <Button
                      size="sm"
                      disabled
                      className="flex-1 bg-green-600 hover:bg-green-600"
                    >
                      ✓ Signed
                    </Button>
                  )}
                </div>

                {doc.description && (
                  <p className="text-sm text-muted-foreground bg-white/50 p-2 rounded">
                    {doc.description}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
