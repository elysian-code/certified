'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';

type Program = {
  id: string;
  name: string;
  organization_name: string;
  report_type: 'daily' | 'final';
  progress_percentage: number;
  status: 'in_progress' | 'completed' | 'failed';
  end_date: string;
};

const reportSchema = z.object({
  content: z.string()
    .min(50, { message: 'Report must be at least 50 characters' })
    .max(5000, { message: 'Report must not exceed 5000 characters' }),
});

type ReportFormValues = z.infer<typeof reportSchema>;

export default function ReportSubmissionPage({ params }: { params: { id: string } }) {
  const { user, loading, isOrganization } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentReports, setRecentReports] = useState<{ date: string; content: string }[]>([]);

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      content: '',
    },
  });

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
          report_type: 'daily',
          progress_percentage: 65,
          status: 'in_progress',
          end_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days from now
        };

        setProgram(mockProgram);

        // Mock recent reports
        const mockRecentReports = [
          {
            date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
            content: 'Continued development of the e-commerce application, implementing product listing and cart functionality.',
          },
          {
            date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
            content: 'Deployment and hosting options for web applications.',
          },
          {
            date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
            content: 'Authentication and authorization in web applications.',
          },
        ];

        setRecentReports(mockRecentReports);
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

  const onSubmit = async (values: ReportFormValues) => {
    if (!user || !program) return;

    setIsSubmitting(true);
    try {
      // In a real implementation, you would submit this to the database
      // For now, we'll just simulate a successful submission
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: 'Report Submitted',
        description: 'Your report has been submitted successfully.',
      });

      // Reset the form
      form.reset();

      // Redirect to the program details page
      router.push(`/dashboard/employee/programs/${params.id}`);
    } catch (error: any) {
      console.error('Error submitting report:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit report',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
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
            onClick={() => router.push(`/dashboard/employee/programs/${params.id}`)}
          >
            ← Back
          </Button>
          <h1 className="text-3xl font-bold">Submit Report</h1>
        </div>

        {program && (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>{program.report_type === 'daily' ? 'Daily Report' : 'Final Report'}</CardTitle>
                  <CardDescription>
                    {program.report_type === 'daily' 
                      ? 'Submit your daily progress report for this program.'
                      : 'Submit your final report summarizing your experience and learnings from this program.'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <FormField
                        control={form.control}
                        name="content"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Report Content</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Describe what you've learned, challenges faced, and progress made..."
                                className="min-h-[200px]"
                                {...field} 
                              />
                            </FormControl>
                            <FormDescription>
                              {form.watch('content').length}/5000 characters
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end">
                        <Button type="submit" disabled={isSubmitting}>
                          {isSubmitting ? 'Submitting...' : 'Submit Report'}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Program Information</CardTitle>
                  <CardDescription>{program.organization_name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-medium">{program.name}</h3>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Progress:</span>
                      <span className="text-sm">{program.progress_percentage}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full">
                      <div 
                        className={`h-full rounded-full bg-blue-600`} 
                        style={{ width: `${program.progress_percentage}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Report Type:</span>
                      <span className="text-sm capitalize">{program.report_type}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {recentReports.length > 0 && (
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Recent Reports</CardTitle>
                    <CardDescription>Your last {recentReports.length} reports</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {recentReports.map((report, index) => (
                        <div key={index} className="p-3 border rounded-lg">
                          <h3 className="font-medium text-sm mb-1">{formatDate(report.date)}</h3>
                          <p className="text-xs text-muted-foreground line-clamp-3">{report.content}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}