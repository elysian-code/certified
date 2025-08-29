'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { formatDate, generateOrganizationCode } from '@/lib/utils';

type Program = {
  id: string;
  name: string;
  organization_id: string;
};

type Invitation = {
  id: string;
  email: string;
  status: 'pending' | 'accepted' | 'expired';
  created_at: string;
};

export default function InviteEmployeesPage({ params }: { params: { id: string } }) {
  const { user, loading, isOrganization } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [bulkEmails, setBulkEmails] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!loading && !isOrganization) {
      router.push('/dashboard/employee');
    }
  }, [loading, isOrganization, router]);

  useEffect(() => {
    const fetchProgramDetails = async () => {
      if (!user) return;
      
      setIsLoading(true);
      try {
        // Fetch program details
        const { data: programData, error: programError } = await supabase
          .from('programs')
          .select('id, name, organization_id')
          .eq('id', params.id)
          .eq('organization_id', user.id)
          .single();

        if (programError) throw programError;
        if (!programData) {
          toast({
            title: 'Program not found',
            description: 'The requested program does not exist or you do not have access to it.',
            variant: 'destructive',
          });
          router.push('/dashboard/organization');
          return;
        }

        setProgram(programData as Program);
        
        // Generate invite link
        const code = generateOrganizationCode(6);
        setInviteLink(`${window.location.origin}/join/${programData.id}/${code}`);

        // For now, we'll use mock data for invitations
        // In a real implementation, you would fetch this from the database
        const mockInvitations: Invitation[] = [
          {
            id: '1',
            email: 'john.doe@example.com',
            status: 'pending',
            created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
          },
          {
            id: '2',
            email: 'jane.smith@example.com',
            status: 'accepted',
            created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
          },
          {
            id: '3',
            email: 'bob.johnson@example.com',
            status: 'expired',
            created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
          },
        ];

        setInvitations(mockInvitations);
      } catch (error: any) {
        console.error('Error fetching program details:', error);
        toast({
          title: 'Error',
          description: error.message || 'Failed to load program details',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchProgramDetails();
    }
  }, [user, params.id, router, toast]);

  const handleSendInvite = async () => {
    if (!email.trim() || !program) return;
    
    setIsSending(true);
    
    try {
      // In a real implementation, you would send an invitation email and store the invitation in the database
      // For now, we'll just simulate a delay and add a mock invitation
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newInvitation: Invitation = {
        id: Date.now().toString(),
        email: email.trim(),
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      
      setInvitations([newInvitation, ...invitations]);
      setEmail('');
      
      toast({
        title: 'Invitation Sent',
        description: `Invitation has been sent to ${email.trim()}.`,
      });
    } catch (error: any) {
      console.error('Error sending invitation:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to send invitation. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleSendBulkInvites = async () => {
    if (!bulkEmails.trim() || !program) return;
    
    const emails = bulkEmails
      .split(',')
      .map(email => email.trim())
      .filter(email => email.length > 0);
    
    if (emails.length === 0) return;
    
    setIsSending(true);
    
    try {
      // In a real implementation, you would send invitation emails and store the invitations in the database
      // For now, we'll just simulate a delay and add mock invitations
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newInvitations: Invitation[] = emails.map(email => ({
        id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
        email,
        status: 'pending',
        created_at: new Date().toISOString(),
      }));
      
      setInvitations([...newInvitations, ...invitations]);
      setBulkEmails('');
      
      toast({
        title: 'Invitations Sent',
        description: `${emails.length} invitations have been sent.`,
      });
    } catch (error: any) {
      console.error('Error sending bulk invitations:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to send invitations. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setIsCopied(true);
    
    toast({
      title: 'Link Copied',
      description: 'Invitation link has been copied to clipboard.',
    });
    
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleResendInvite = (invitationId: string) => {
    // In a real implementation, you would resend the invitation email
    // For now, we'll just show a toast
    const invitation = invitations.find(inv => inv.id === invitationId);
    
    if (invitation) {
      toast({
        title: 'Invitation Resent',
        description: `Invitation has been resent to ${invitation.email}.`,
      });
    }
  };

  const handleCancelInvite = (invitationId: string) => {
    // In a real implementation, you would delete the invitation from the database
    // For now, we'll just update the local state
    setInvitations(invitations.filter(inv => inv.id !== invitationId));
    
    toast({
      title: 'Invitation Cancelled',
      description: 'The invitation has been cancelled.',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'text-green-600';
      case 'expired':
        return 'text-red-600';
      default:
        return 'text-blue-600';
    }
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
            <Button variant="ghost" onClick={() => router.push('/dashboard/organization')}>
              Dashboard
            </Button>
            <Button variant="ghost" onClick={() => router.push('/dashboard/organization/profile')}>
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
            onClick={() => router.push(`/dashboard/organization/programs/${params.id}`)}
          >
            ← Back
          </Button>
          <h1 className="text-3xl font-bold">Invite Employees: {program?.name}</h1>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Send Invitations</CardTitle>
                <CardDescription>
                  Invite employees to join this certification program.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <div className="flex mt-1">
                    <Input 
                      id="email" 
                      placeholder="employee@example.com" 
                      className="rounded-r-none" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <Button 
                      className="rounded-l-none" 
                      onClick={handleSendInvite}
                      disabled={isSending || !email.trim()}
                    >
                      {isSending ? 'Sending...' : 'Send'}
                    </Button>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="bulk-emails">Bulk Invite</Label>
                  <Input 
                    id="bulk-emails" 
                    placeholder="Enter multiple email addresses separated by commas" 
                    value={bulkEmails}
                    onChange={(e) => setBulkEmails(e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Enter multiple email addresses separated by commas.
                  </p>
                </div>
                
                <Button 
                  className="w-full" 
                  onClick={handleSendBulkInvites}
                  disabled={isSending || !bulkEmails.trim()}
                >
                  {isSending ? 'Sending...' : 'Send Bulk Invites'}
                </Button>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Invitation Link</CardTitle>
                <CardDescription>
                  Share this link with employees to join this program.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex">
                  <Input 
                    readOnly 
                    value={inviteLink} 
                    className="rounded-r-none" 
                  />
                  <Button 
                    className="rounded-l-none" 
                    onClick={handleCopyLink}
                  >
                    {isCopied ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  This link will allow employees to join the program without an email invitation.
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Invitation History</CardTitle>
              <CardDescription>
                Track the status of sent invitations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {invitations.length > 0 ? (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {invitations.map((invitation) => (
                    <div key={invitation.id} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium">{invitation.email}</h3>
                          <div className="flex items-center mt-1">
                            <span className={`text-xs font-medium capitalize ${getStatusColor(invitation.status)}`}>
                              {invitation.status}
                            </span>
                            <span className="text-xs text-muted-foreground ml-2">
                              Sent {formatDate(invitation.created_at)}
                            </span>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          {invitation.status === 'pending' && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 px-2 text-blue-500 hover:text-blue-700"
                                onClick={() => handleResendInvite(invitation.id)}
                              >
                                Resend
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 px-2 text-red-500 hover:text-red-700"
                                onClick={() => handleCancelInvite(invitation.id)}
                              >
                                Cancel
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No invitations sent yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}