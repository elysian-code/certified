'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

type Profile = {
  id: string;
  email: string;
  organization_name: string;
  industry: string;
  website: string;
  phone: string;
  address: string;
  description: string;
};

const profileSchema = z.object({
  organization_name: z.string().min(2, { message: 'Organization name must be at least 2 characters' }),
  industry: z.string().min(2, { message: 'Industry must be at least 2 characters' }),
  website: z.string().url({ message: 'Please enter a valid URL' }).optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  description: z.string().max(500, { message: 'Description must not exceed 500 characters' }).optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function OrganizationProfilePage() {
  const { user, loading, isOrganization } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      organization_name: '',
      industry: '',
      website: '',
      phone: '',
      address: '',
      description: '',
    },
  });

  useEffect(() => {
    if (!loading && !isOrganization) {
      router.push('/dashboard/employee');
    }
  }, [loading, isOrganization, router]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      
      setIsLoading(true);
      try {
        // In a real implementation, you would fetch this from the database
        // For now, we'll use mock data
        const mockProfile: Profile = {
          id: user.id,
          email: user.email || 'info@techacademy.com',
          organization_name: 'Tech Academy',
          industry: 'Education',
          website: 'https://techacademy.example.com',
          phone: '+1 (555) 987-6543',
          address: '123 Tech Street, San Francisco, CA 94105',
          description: 'Tech Academy is a leading provider of technology education and certification programs, specializing in web development, data science, and cybersecurity training.',
        };

        setProfile(mockProfile);
        form.reset({
          organization_name: mockProfile.organization_name,
          industry: mockProfile.industry,
          website: mockProfile.website,
          phone: mockProfile.phone,
          address: mockProfile.address,
          description: mockProfile.description,
        });
      } catch (error: any) {
        console.error('Error fetching profile:', error);
        toast({
          title: 'Error',
          description: error.message || 'Failed to load profile',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    }
  }, [user, form, toast]);

  const onSubmit = async (values: ProfileFormValues) => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      // In a real implementation, you would update this in the database
      // For now, we'll just simulate a successful update
      await new Promise(resolve => setTimeout(resolve, 1000));

      setProfile(prev => {
        if (!prev) return null;
        return {
          ...prev,
          ...values,
        };
      });

      toast({
        title: 'Profile Updated',
        description: 'Your organization profile has been updated successfully.',
      });
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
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
          <h1 className="text-3xl font-bold">Organization Profile</h1>
        </div>

        {profile && (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Organization Profile</CardTitle>
                <CardDescription>Update your organization's information</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-4">
                      <div className="p-4 border rounded-lg bg-gray-50">
                        <div className="text-sm font-medium">Email Address</div>
                        <div className="text-sm text-muted-foreground">{profile.email}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Email address cannot be changed
                        </div>
                      </div>

                      <FormField
                        control={form.control}
                        name="organization_name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Organization Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Tech Academy" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="industry"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Industry</FormLabel>
                            <FormControl>
                              <Input placeholder="Education" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="website"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website</FormLabel>
                            <FormControl>
                              <Input placeholder="https://example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input placeholder="+1 (555) 987-6543" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Address</FormLabel>
                            <FormControl>
                              <Input placeholder="123 Tech Street, San Francisco, CA 94105" {...field} />
                            </FormControl>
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
                              <textarea 
                                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="Tell us about your organization"
                                {...field} 
                              />
                            </FormControl>
                            <FormDescription>
                              {form.watch('description')?.length || 0}/500 characters
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>Manage your organization account settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Change Password</h3>
                  <p className="text-sm text-muted-foreground">
                    Update your password to keep your account secure
                  </p>
                  <Button variant="outline" onClick={() => {
                    // Password change logic would go here
                    toast({
                      title: 'Password Reset Email Sent',
                      description: 'Check your email for instructions to reset your password.',
                    });
                  }}>
                    Change Password
                  </Button>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Billing Information</h3>
                  <p className="text-sm text-muted-foreground">
                    Manage your subscription and payment methods
                  </p>
                  <Button variant="outline" onClick={() => {
                    // Billing management logic would go here
                    router.push('/dashboard/organization/billing');
                  }}>
                    Manage Billing
                  </Button>
                </div>

                <div className="space-y-2 pt-4 border-t">
                  <h3 className="text-sm font-medium text-red-600">Danger Zone</h3>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete your organization account and all associated data
                  </p>
                  <Button variant="destructive" onClick={() => {
                    // Account deletion logic would go here
                    const confirmed = window.confirm('Are you sure you want to delete your organization account? This action cannot be undone and will delete all programs, certificates, and data.');
                    if (confirmed) {
                      toast({
                        title: 'Account Deletion Requested',
                        description: 'Your organization account deletion request has been submitted.',
                      });
                    }
                  }}>
                    Delete Organization Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}