'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

const formSchema = z.object({
  name: z.string().min(3, {
    message: 'Program name must be at least 3 characters.',
  }),
  description: z.string().min(10, {
    message: 'Description must be at least 10 characters.',
  }),
  duration_days: z.coerce.number().int().min(1, {
    message: 'Duration must be at least 1 day.',
  }),
  report_type: z.enum(['daily', 'final']),
  cbt_questions_count: z.coerce.number().int().min(5, {
    message: 'Must have at least 5 CBT questions.',
  }).max(50, {
    message: 'Cannot have more than 50 CBT questions.',
  }),
});

export default function CreateProgramPage() {
  const { user, loading, isOrganization } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      duration_days: 30,
      report_type: 'daily',
      cbt_questions_count: 10,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !isOrganization) {
      toast({
        title: 'Unauthorized',
        description: 'You must be logged in as an organization to create programs.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Insert the new program into the database
      const { data, error } = await supabase
        .from('programs')
        .insert({
          name: values.name,
          description: values.description,
          duration_days: values.duration_days,
          report_type: values.report_type,
          cbt_questions_count: values.cbt_questions_count,
          organization_id: user.id,
        })
        .select();

      if (error) throw error;

      toast({
        title: 'Program Created',
        description: 'Your certification program has been created successfully.',
      });

      // Redirect to the program details page
      router.push(`/dashboard/organization/programs/${data[0].id}`);
    } catch (error: any) {
      console.error('Error creating program:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to create program. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!isOrganization) {
    router.push('/dashboard/employee');
    return null;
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
          <h1 className="text-3xl font-bold">Create New Program</h1>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Program Details</CardTitle>
            <CardDescription>
              Create a new certification program for your employees.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Program Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Web Development Certification" {...field} />
                      </FormControl>
                      <FormDescription>
                        The name of your certification program.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input placeholder="Brief description of the program" {...field} />
                      </FormControl>
                      <FormDescription>
                        A short description of what this program covers.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="duration_days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (days)</FormLabel>
                      <FormControl>
                        <Input type="number" min={1} {...field} />
                      </FormControl>
                      <FormDescription>
                        How many days will this program last?
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="report_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Report Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select report type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="daily">Daily Reports</SelectItem>
                          <SelectItem value="final">Final Report Only</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Choose whether employees need to submit daily reports or just a final report.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cbt_questions_count"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CBT Questions</FormLabel>
                      <FormControl>
                        <Input type="number" min={5} max={50} {...field} />
                      </FormControl>
                      <FormDescription>
                        How many questions should be in the final CBT test? (5-50)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Program'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}