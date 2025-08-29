'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type Program = {
  id: string;
  name: string;
  description: string;
  duration_days: number;
  report_type: 'daily' | 'final';
  cbt_questions_count: number;
  created_at: string;
};

type Employee = {
  id: string;
  full_name: string;
  email: string;
  status: 'in_progress' | 'completed' | 'failed';
  progress_percentage: number;
  joined_at: string;
};

export default function ProgramDetailsPage({ params }: { params: { id: string } }) {
  const { user, loading, isOrganization } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
          .select('*')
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

        // For now, we'll use mock data for employees
        // In a real implementation, you would fetch this from the database
        const mockEmployees: Employee[] = [
          {
            id: '1',
            full_name: 'John Doe',
            email: 'john.doe@example.com',
            status: 'in_progress',
            progress_percentage: 65,
            joined_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
          },
          {
            id: '2',
            full_name: 'Jane Smith',
            email: 'jane.smith@example.com',
            status: 'completed',
            progress_percentage: 100,
            joined_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days ago
          },
          {
            id: '3',
            full_name: 'Bob Johnson',
            email: 'bob.johnson@example.com',
            status: 'in_progress',
            progress_percentage: 30,
            joined_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
          },
        ];

        setEmployees(mockEmployees);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'failed':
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
            onClick={() => router.push('/dashboard/organization')}
          >
            ← Back
          </Button>
          <h1 className="text-3xl font-bold">{program?.name || 'Program Details'}</h1>
        </div>

        {program && (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Program Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-medium">Description</h3>
                    <p className="text-sm text-muted-foreground">{program.description}</p>
                  </div>
                  <div className="grid gap-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Duration:</span>
                      <span className="text-sm">{program.duration_days} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Report Type:</span>
                      <span className="text-sm capitalize">{program.report_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">CBT Questions:</span>
                      <span className="text-sm">{program.cbt_questions_count}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Created:</span>
                      <span className="text-sm">{formatDate(program.created_at)}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button 
                    className="w-full" 
                    onClick={() => router.push(`/dashboard/organization/programs/${program.id}/manage`)}
                  >
                    Manage Program
                  </Button>
                </CardFooter>
              </Card>
            </div>

            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Enrolled Employees</CardTitle>
                  <CardDescription>
                    {employees.length} employees enrolled in this program
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {employees.length > 0 ? (
                    <div className="space-y-4">
                      {employees.map((employee) => (
                        <div key={employee.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <h3 className="font-medium">{employee.full_name}</h3>
                            <p className="text-sm text-muted-foreground">{employee.email}</p>
                            <div className="flex items-center mt-1">
                              <span className={`text-xs font-medium capitalize ${getStatusColor(employee.status)}`}>
                                {employee.status.replace('_', ' ')}
                              </span>
                              <span className="text-xs text-muted-foreground ml-2">
                                Joined {formatDate(employee.joined_at)}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-sm font-medium">{employee.progress_percentage}%</span>
                            <div className="w-24 h-2 bg-gray-200 rounded-full mt-1">
                              <div 
                                className="h-full bg-blue-600 rounded-full" 
                                style={{ width: `${employee.progress_percentage}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No employees enrolled yet</p>
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => router.push(`/dashboard/organization/programs/${program.id}/invite`)}
                  >
                    Invite Employees
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}