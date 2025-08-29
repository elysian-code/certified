'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function VerifyPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [certificateId, setCertificateId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!certificateId.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a certificate ID',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Navigate to the verification result page
      router.push(`/verify/${certificateId}`);
    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong',
        variant: 'destructive',
      });
      setIsSubmitting(false);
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
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Verify Certificate</CardTitle>
              <CardDescription>
                Enter the certificate ID to verify its authenticity
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleVerify}>
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="certificateId">Certificate ID</Label>
                    <Input
                      id="certificateId"
                      placeholder="Enter certificate ID"
                      value={certificateId}
                      onChange={(e) => setCertificateId(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Spinner className="mr-2" size="sm" />
                        Verifying...
                      </>
                    ) : (
                      'Verify Certificate'
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col items-center justify-center text-center text-sm text-muted-foreground">
              <p>
                This verification tool allows you to check the authenticity of certificates issued through our platform.
              </p>
            </CardFooter>
          </Card>

          <div className="mt-8 space-y-4">
            <div className="rounded-lg border p-4">
              <h3 className="text-lg font-medium mb-2">How to Verify a Certificate</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                <li>Enter the certificate ID found on the certificate</li>
                <li>Click the "Verify Certificate" button</li>
                <li>View the verification results showing certificate details and validity</li>
              </ol>
            </div>

            <div className="rounded-lg border p-4">
              <h3 className="text-lg font-medium mb-2">About Our Certificates</h3>
              <p className="text-sm text-muted-foreground">
                Our certificates are securely issued with unique identifiers and can be verified at any time using this tool. 
                Each certificate contains information about the recipient, issuing organization, program details, and validity period.
              </p>
            </div>
          </div>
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