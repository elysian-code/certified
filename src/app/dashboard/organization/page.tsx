'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

type Program = {
  id: string;
  name: string;
  description: string;
  duration_days: number;
  report_type: 'daily' | 'final';
  cbt_questions_count: number;
  created_at: string;
  employee_count: number;
};

export default function OrganizationDashboard() {
  const { session, signOut } = useAuth();
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This would be replaced with actual API call to fetch programs
    const fetchPrograms = async () => {
      setIsLoading(true);
      try {
        // Mock data for now
        const mockPrograms: Program[] = [
          {
            id: '1',
            name: 'Web Development Certification',
            description: 'Comprehensive web development training program',
            duration_days: 30,
            report_type: 'daily',
            cbt_questions_count: 20,
            created_at: new Date().toISOString(),
            employee_count: 12
          },
          {
            id: '2',
            name: 'Data Science Fundamentals',
            description: 'Learn the basics of data science and analytics',
            duration_days: 45,
            report_type: 'final',
            cbt_questions_count: 15,
            created_at: new Date().toISOString(),
            employee_count: 8
          }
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

  // Loading state is handled by ProtectedRoute component

  return (
    <ProtectedRoute requiredRole="organization">
      <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="container flex h-16 items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">CERTIFIED</span>
          </div>
          <nav className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => router.push('/dashboard/organization/profile')}>
              Profile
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
          <h1 className="text-3xl font-bold">Organization Dashboard</h1>
          <Link href="/dashboard/organization/programs/create">
            <Button>Create New Program</Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <p>Loading programs...</p>
          ) : programs.length > 0 ? (
            programs.map((program) => (
              <Card key={program.id} className="overflow-hidden">
                <CardHeader>
                  <CardTitle>{program.name}</CardTitle>
                  <CardDescription>{program.description}</CardDescription>
                </CardHeader>
                <CardContent>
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
                      <span className="text-sm font-medium">Employees:</span>
                      <span className="text-sm">{program.employee_count}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Created:</span>
                      <span className="text-sm">{formatDate(program.created_at)}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Link href={`/dashboard/organization/programs/${program.id}`}>
                    <Button variant="outline">View Details</Button>
                  </Link>
                  <Link href={`/dashboard/organization/programs/${program.id}/manage`}>
                    <Button>Manage</Button>
                  </Link>
                </CardFooter>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <h3 className="text-xl font-semibold mb-2">No Programs Yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first certification program to get started.  
              </p>
              <Link href="/dashboard/organization/programs/create">
                <Button>Create Program</Button>
              </Link>
            </div>
          )}
        </div>
      </main>
      </div>
    </ProtectedRoute>
  );
}