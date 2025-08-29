'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

type Program = {
  id: string;
  name: string;
  organization_name: string;
  description: string;
  duration_days: number;
  report_type: 'daily' | 'final';
  progress_percentage: number;
  status: 'in_progress' | 'completed' | 'failed';
  start_date: string;
  end_date: string;
  cbt_questions_count: number;
  cbt_status: 'not_started' | 'in_progress' | 'completed';
  cbt_score?: number;
};

type Report = {
  id: string;
  date: string;
  content: string;
  status: 'submitted' | 'approved' | 'rejected';
};

export default function ProgramDetailsPage({ params }: { params: { id: string } }) {
  const { user, loading, isOrganization } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && isOrganization) {
      router.push('/dashboard/organization');
    }
  }, [loading, isOrganization, router]);

  useEffect(() => {
    const fetchProgramDetails = async () => {
      if (!user) return;
      
      setIsLoading(true);
      try {
        // In a real implementation, you would fetch this from the database
        // For now, we'll use mock data
        const mockProgram: Program = {
          id: params.id,
          name: 'Web Development Certification',
          organization_name: 'Tech Academy',
          description: 'This comprehensive program covers front-end and back-end web development technologies, including HTML, CSS, JavaScript, React, Node.js, and database integration. Participants will build real-world projects and learn industry best practices.',
          duration_days: 30,
          report_type: 'daily',
          progress_percentage: 65,
          status: 'in_progress',
          start_date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
          end_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days from now
          cbt_questions_count: 20,
          cbt_status: 'not_started',
        };

        setProgram(mockProgram);

        // Mock reports data
        const mockReports: Report[] = [
          {
            id: '1',
            date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days ago
            content: 'Completed HTML and CSS fundamentals. Created a responsive landing page.',
            status: 'approved',
          },
          {
            id: '2',
            date: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000).toISOString(), // 13 days ago
            content: 'Learned JavaScript basics, variables, functions, and DOM manipulation.',
            status: 'approved',
          },
          {
            id: '3',
            date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), // 12 days ago
            content: 'Built a simple calculator app using JavaScript.',
            status: 'approved',
          },
          {
            id: '4',
            date: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000).toISOString(), // 11 days ago
            content: 'Introduction to React, components, and props.',
            status: 'approved',
          },
          {
            id: '5',
            date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
            content: 'Worked with React state and lifecycle methods.',
            status: 'approved',
          },
          {
            id: '6',
            date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(), // 9 days ago
            content: 'Built a todo list application with React.',
            status: 'rejected',
          },
          {
            id: '7',
            date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), // 8 days ago
            content: 'Revised and improved the todo list application with better state management.',
            status: 'approved',
          },
          {
            id: '8',
            date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
            content: 'Learned about React hooks and functional components.',
            status: 'approved',
          },
          {
            id: '9',
            date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), // 6 days ago
            content: 'Introduction to Node.js and Express.',
            status: 'approved',
          },
          {
            id: '10',
            date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
            content: 'Built a simple REST API with Express.',
            status: 'approved',
          },
          {
            id: '11',
            date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
            content: 'Database integration with MongoDB.',
            status: 'approved',
          },
          {
            id: '12',
            date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
            content: 'Authentication and authorization in web applications.',
            status: 'approved',
          },
          {
            id: '13',
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
            content: 'Deployment and hosting options for web applications.',
            status: 'approved',
          },
          {
            id: '14',
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
            content: 'Started working on the final project: a full-stack e-commerce application.',
            status: 'approved',
          },
          {
            id: '15',
            date: new Date().toISOString(), // today
            content: 'Continued development of the e-commerce application, implementing product listing and cart functionality.',
            status: 'submitted',
          },
        ];

        setReports(mockReports.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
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
  }, [user, params.id, toast]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'approved':
        return 'text-green-600';
      case 'failed':
      case 'rejected':
        return 'text-red-600';
      case 'submitted':
        return 'text-amber-600';
      default:
        return 'text-blue-600';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-600';
    if (progress >= 40) return 'bg-blue-600';
    return 'bg-amber-600';
  };

  const getDaysRemaining = () => {
    if (!program) return 0;
    const endDate = new Date(program.end_date);
    const today = new Date();
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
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
          <h1 className="text-3xl font-bold">{program?.name || 'Program Details'}</h1>
        </div>

        {program && (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Program Information</CardTitle>
                  <CardDescription>{program.organization_name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-medium">Description</h3>
                    <p className="text-sm text-muted-foreground">{program.description}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Progress:</span>
                      <span className="text-sm">{program.progress_percentage}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full">
                      <div 
                        className={`h-full rounded-full ${getProgressColor(program.progress_percentage)}`} 
                        style={{ width: `${program.progress_percentage}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Status:</span>
                      <span className={`text-sm capitalize ${getStatusColor(program.status)}`}>
                        {program.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Report Type:</span>
                      <span className="text-sm capitalize">{program.report_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Started:</span>
                      <span className="text-sm">{formatDate(program.start_date)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Ends:</span>
                      <span className="text-sm">{formatDate(program.end_date)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Days Remaining:</span>
                      <span className="text-sm">{getDaysRemaining()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">CBT Status:</span>
                      <span className="text-sm capitalize">{program.cbt_status.replace('_', ' ')}</span>
                    </div>
                    {program.cbt_score !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">CBT Score:</span>
                        <span className="text-sm">{program.cbt_score}%</span>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-2">
                  {program.status === 'in_progress' && (
                    <Link href={`/dashboard/employee/programs/${program.id}/reports`} className="w-full">
                      <Button className="w-full">Submit Report</Button>
                    </Link>
                  )}
                  {program.status === 'in_progress' && program.cbt_status === 'not_started' && (
                    <Link href={`/dashboard/employee/programs/${program.id}/cbt`} className="w-full">
                      <Button variant="outline" className="w-full">Take CBT Test</Button>
                    </Link>
                  )}
                  {program.status === 'completed' && (
                    <Link href={`/dashboard/employee/certificates/${program.id}`} className="w-full">
                      <Button className="w-full">View Certificate</Button>
                    </Link>
                  )}
                </CardFooter>
              </Card>
            </div>

            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Report History</CardTitle>
                  <CardDescription>
                    {reports.length} reports submitted
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {reports.length > 0 ? (
                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                      {reports.map((report) => (
                        <div key={report.id} className="p-4 border rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-medium">{formatDate(report.date)}</h3>
                              <span className={`text-xs font-medium capitalize ${getStatusColor(report.status)}`}>
                                {report.status}
                              </span>
                            </div>
                            {report.status === 'rejected' && (
                              <Link href={`/dashboard/employee/programs/${program.id}/reports/edit/${report.id}`}>
                                <Button variant="outline" size="sm">Edit</Button>
                              </Link>
                            )}
                          </div>
                          <p className="text-sm">{report.content}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No reports submitted yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}