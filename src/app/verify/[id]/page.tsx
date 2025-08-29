'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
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
  status: 'valid' | 'expired' | 'revoked';
};

export default function VerifyCertificatePage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { toast } = useToast();
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  useEffect(() => {
    const verifyCertificate = async () => {      
      setIsLoading(true);
      try {
        // In a real implementation, you would verify this with the database
        // For now, we'll use mock data
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call

        // For demo purposes, we'll consider the certificate valid if the ID has an even length
        const isValidCertificate = params.id.length % 2 === 0;
        setIsValid(isValidCertificate);

        if (isValidCertificate) {
          const mockCertificate: Certificate = {
            id: params.id,
            program_name: 'Web Development Certification',
            organization_name: 'Tech Academy',
            employee_name: 'John Doe',
            issue_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
            expiry_date: new Date(Date.now() + 335 * 24 * 60 * 60 * 1000).toISOString(), // 335 days from now
            certificate_id: params.id,
            status: 'valid',
          };

          setCertificate(mockCertificate);
        }
      } catch (error: any) {
        console.error('Error verifying certificate:', error);
        toast({
          title: 'Error',
          description: error.message || 'Failed to verify certificate',
          variant: 'destructive',
        });
        setIsValid(false);
      } finally {
        setIsLoading(false);
      }
    };

    verifyCertificate();
  }, [params.id, toast]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'valid':
        return 'text-green-600';
      case 'expired':
        return 'text-amber-600';
      case 'revoked':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <Link href="/" className="text-xl font-bold">CERTIFIED</Link>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/auth/register">
              <Button>Register</Button>
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 container py-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-8 text-center">Certificate Verification</h1>

          {isLoading ? (
            <div className="text-center py-12">
              <Spinner size="lg" />
              <p className="mt-4 text-lg">Verifying certificate...</p>
            </div>
          ) : isValid === false ? (
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-red-600">Invalid Certificate</CardTitle>
                <CardDescription>
                  The certificate ID {params.id} could not be verified in our system.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <p className="text-muted-foreground">
                  This certificate ID is not valid or may have been tampered with. Please check the ID and try again, or contact the issuing organization for assistance.
                </p>
              </CardContent>
              <CardFooter className="flex justify-center">
                <Link href="/">
                  <Button>Return to Home</Button>
                </Link>
              </CardFooter>
            </Card>
          ) : certificate ? (
            <div className="space-y-6">
              <Card>
                <CardHeader className="text-center">
                  <CardTitle className="text-green-600">Valid Certificate</CardTitle>
                  <CardDescription>
                    Certificate ID: {certificate.certificate_id}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-6 text-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1">
                      <div className="text-sm font-medium">Certificate Status</div>
                      <div className={`text-sm font-semibold capitalize ${getStatusColor(certificate.status)}`}>
                        {certificate.status}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-medium">Program</div>
                      <div className="text-sm font-semibold">{certificate.program_name}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-medium">Recipient</div>
                      <div className="text-sm font-semibold">{certificate.employee_name}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm font-medium">Issuing Organization</div>
                      <div className="text-sm font-semibold">{certificate.organization_name}</div>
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
                </CardContent>
                <CardFooter className="flex justify-center">
                  <Link href="/">
                    <Button>Return to Home</Button>
                  </Link>
                </CardFooter>
              </Card>

              <div className="text-center text-sm text-muted-foreground">
                <p>
                  This verification page confirms the authenticity of the certificate issued by {certificate.organization_name}.
                  If you have any questions, please contact the issuing organization directly.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </main>
      <footer className="border-t py-6">
        <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} CERTIFIED. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-sm text-muted-foreground hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-sm text-muted-foreground hover:underline">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}