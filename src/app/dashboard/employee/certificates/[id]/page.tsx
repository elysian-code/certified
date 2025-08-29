'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

type Certificate = {
  id: string;
  program_name: string;
  organization_name: string;
  employee_name: string;
  issue_date: string;
  expiry_date: string;
  certificate_id: string;
};

export default function CertificateViewPage({ params }: { params: { id: string } }) {
  const { user, loading, isOrganization } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && isOrganization) {
      router.push('/dashboard/organization');
    }
  }, [loading, isOrganization, router]);

  useEffect(() => {
    const fetchCertificateDetails = async () => {
      if (!user) return;
      
      setIsLoading(true);
      try {
        // In a real implementation, you would fetch this from the database
        // For now, we'll use mock data
        const mockCertificate: Certificate = {
          id: params.id,
          program_name: 'Web Development Certification',
          organization_name: 'Tech Academy',
          employee_name: 'John Doe',
          issue_date: new Date().toISOString(),
          expiry_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year from now
          certificate_id: 'CERT-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        };

        setCertificate(mockCertificate);
      } catch (error: any) {
        console.error('Error fetching certificate details:', error);
        toast({
          title: 'Error',
          description: error.message || 'Failed to load certificate details',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchCertificateDetails();
    }
  }, [user, params.id, toast]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  const handleDownloadCertificate = () => {
    // In a real implementation, you would generate and download a PDF certificate
    toast({
      title: 'Download Started',
      description: 'Your certificate is being downloaded.',
    });
  };

  const handleShareCertificate = () => {
    // In a real implementation, you would generate a shareable link or email
    navigator.clipboard.writeText(`https://certified.example.com/verify/${certificate?.certificate_id}`);
    toast({
      title: 'Link Copied',
      description: 'Certificate verification link copied to clipboard.',
    });
  };

  if (loading || isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">CERTIFIED</span>
          </div>
          <nav className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push('/dashboard/employee')}>
              Dashboard
            </Button>
            <Button variant="ghost" onClick={() => router.push('/dashboard/employee/profile')}>
              Profile
            </Button>
            <Button variant="ghost" onClick={() => {
              // Sign out logic would go here
              router.push('/');
            }}>
              Sign Out
            </Button>
          </nav>
        </div>
      </header>
      <main className="flex-1 container py-8">
        <div className="flex items-center mb-8">
          <Button 
            variant="ghost" 
            className="mr-2" 
            onClick={() => router.push('/dashboard/employee')}
          >
            ← Back
          </Button>
          <h1 className="text-3xl font-bold">Certificate</h1>
        </div>

        {certificate && (
          <div className="max-w-4xl mx-auto">
            <div className="mb-6 flex justify-end gap-2">
              <Button variant="outline" onClick={handleShareCertificate}>
                Share Certificate
              </Button>
              <Button onClick={handleDownloadCertificate}>
                Download Certificate
              </Button>
            </div>

            <div className="border rounded-lg overflow-hidden bg-white">
              <div className="p-8 relative">
                {/* Certificate Header */}
                <div className="text-center mb-8">
                  <div className="text-3xl font-bold text-blue-800 mb-2">CERTIFIED</div>
                  <div className="text-lg text-gray-600">Certificate of Completion</div>
                </div>

                {/* Certificate Body */}
                <div className="text-center mb-8">
                  <div className="text-lg mb-6">This is to certify that</div>
                  <div className="text-3xl font-bold mb-6">{certificate.employee_name}</div>
                  <div className="text-lg mb-6">has successfully completed the</div>
                  <div className="text-2xl font-bold mb-6">{certificate.program_name}</div>
                  <div className="text-lg mb-6">offered by</div>
                  <div className="text-xl font-semibold mb-8">{certificate.organization_name}</div>
                </div>

                {/* Certificate Footer */}
                <div className="flex justify-between items-end mt-12">
                  <div className="text-left">
                    <div className="border-t border-gray-400 pt-2 w-48">
                      <div className="text-sm font-semibold">Date Issued</div>
                      <div className="text-sm">{formatDate(certificate.issue_date)}</div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-semibold mb-1">Certificate ID</div>
                    <div className="text-sm">{certificate.certificate_id}</div>
                  </div>
                  <div className="text-right">
                    <div className="border-t border-gray-400 pt-2 w-48 text-right">
                      <div className="text-sm font-semibold">Valid Until</div>
                      <div className="text-sm">{formatDate(certificate.expiry_date)}</div>
                    </div>
                  </div>
                </div>

                {/* Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
                  <div className="text-9xl font-bold text-gray-300 rotate-45">CERTIFIED</div>
                </div>
              </div>
            </div>

            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Certificate Information</CardTitle>
                <CardDescription>Details about your certificate</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-medium">Certificate ID</div>
                      <div className="text-sm">{certificate.certificate_id}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-medium">Issue Date</div>
                      <div className="text-sm">{formatDate(certificate.issue_date)}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-medium">Expiry Date</div>
                      <div className="text-sm">{formatDate(certificate.expiry_date)}</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-medium">Verification Link</div>
                    <div className="text-sm break-all">
                      https://certified.example.com/verify/{certificate.certificate_id}
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <div className="text-sm text-muted-foreground">
                  This certificate can be verified by visiting the link above or scanning the QR code on the downloaded certificate.
                </div>
              </CardFooter>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}