'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate } from '@/lib/utils';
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
};

export default function EmployeeDashboard() {
  const { session, signOut } = useAuth();
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This would be replaced with actual API call to fetch enrolled programs
    const fetchPrograms = async () => {
      setIsLoading(true);
      try {
        // Mock data for now
        const mockPrograms: Program[] = [
          {
            id: '1',
            name: 'Web Development Certification',
            organization_name: 'Tech Academy',
            description: 'Comprehensive web development training program',
            duration_days: 30,
            report_type: 'daily',
            progress_percentage: 65,
            status: 'in_progress',
            start_date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
            end_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days from now
          },
          {
            id: '2',
            name: 'Data Science Fundamentals',
            organization_name: 'Data Insights Inc.',
            description: 'Learn the basics of data science and analytics',
            duration_days: 45,
            report_type: 'final',
            progress_percentage: 100,
            status: 'completed',
            start_date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(), // 60 days ago
            end_date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
          },
          {
            id: '3',
            name: 'Project Management Professional',
            organization_name: 'Business Solutions Ltd.',
            description: 'Professional certification for project managers',
            duration_days: 20,
            report_type: 'daily',
            progress_percentage: 10,
            status: 'in_progress',
            start_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
            end_date: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(), // 18 days from now
          },
        ];
        setPrograms(mockPrograms);
      } catch (error) {
        console.error('Error fetching programs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (session) {
      fetchPrograms();
    }
  }, [session]);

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

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-600';
    if (progress >= 40) return 'bg-blue-600';
    return 'bg-amber-600';
  };

  // Loading state is handled by ProtectedRoute component

  return (
    <ProtectedRoute requiredRole="employee">
      <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">CERTIFIED</span>
          </div>
          <nav className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push('/dashboard/employee/profile')}>
              Profile
            </Button>
            <Button variant="ghost" onClick={() => router.push('/dashboard/employee/certificates')}>
              Certificates
            </Button>
            <Button variant="ghost" onClick={async () => {
              await signOut();
              router.push('/');
            }}>
              Sign Out
            </Button>
          </nav>
        </div>
      </header>
      <main className="flex-1 container py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Programs</h1>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <p>Loading programs...</p>
          ) : programs.length > 0 ? (
            programs.map((program) => (
              <Card key={program.id} className="overflow-hidden">
                <CardHeader>
                  <CardTitle>{program.name}</CardTitle>
                  <CardDescription>{program.organization_name}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm">{program.description}</p>
                    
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
                    
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="font-medium">Status:</span>
                        <span className={`ml-1 capitalize ${getStatusColor(program.status)}`}>
                          {program.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Reports:</span>
                        <span className="ml-1 capitalize">{program.report_type}</span>
                      </div>
                      <div>
                        <span className="font-medium">Started:</span>
                        <span className="ml-1">{formatDate(program.start_date)}</span>
                      </div>
                      <div>
                        <span className="font-medium">Ends:</span>
                        <span className="ml-1">{formatDate(program.end_date)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Link href={`/dashboard/employee/programs/${program.id}`}>
                    <Button variant="outline">View Details</Button>
                  </Link>
                  {program.status === 'in_progress' && (
                    <Link href={`/dashboard/employee/programs/${program.id}/reports`}>
                      <Button>Submit Report</Button>
                    </Link>
                  )}
                  {program.status === 'completed' && (
                    <Link href={`/dashboard/employee/certificates/${program.id}`}>
                      <Button>View Certificate</Button>
                    </Link>
                  )}
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <h3 className="text-xl font-semibold mb-2">No Programs Yet</h3>
              <p className="text-muted-foreground mb-4">
                You are not enrolled in any certification programs yet.
              </p>
            </div>
          )}
        </div>
      </main>
      </div>
    </ProtectedRoute>
  );
}