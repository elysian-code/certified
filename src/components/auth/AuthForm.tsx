'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import Link from 'next/link';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerOrgSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

const registerEmpSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  organizationCode: z.string().min(6, 'Organization code must be at least 6 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterOrgFormValues = z.infer<typeof registerOrgSchema>;
type RegisterEmpFormValues = z.infer<typeof registerEmpSchema>;

type AuthFormProps = {
  mode: 'login' | 'register';
  userType?: 'organization' | 'employee';
};

export function AuthForm({ mode, userType = 'organization' }: AuthFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>(mode);
  const [userTypeState, setUserTypeState] = useState<'organization' | 'employee'>(userType);
  const { toast } = useToast();

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const registerOrgForm = useForm<RegisterOrgFormValues>({
    resolver: zodResolver(registerOrgSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const registerEmpForm = useForm<RegisterEmpFormValues>({
    resolver: zodResolver(registerEmpSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      organizationCode: '',
    },
  });

  const onLoginSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        throw error;
      }

      toast({
        title: 'Success',
        description: 'You have been logged in successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to login',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onRegisterOrgSubmit = async (data: RegisterOrgFormValues) => {
    setIsLoading(true);
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        throw authError;
      }

      if (authData.user) {
        // Create organization record
        const { error: orgError } = await supabase.from('organizations').insert({
          name: data.name,
          email: data.email,
        });

        if (orgError) {
          throw orgError;
        }
      }

      toast({
        title: 'Success',
        description: 'Your organization account has been created. Please check your email for verification.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to register organization',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onRegisterEmpSubmit = async (data: RegisterEmpFormValues) => {
    setIsLoading(true);
    try {
      // Verify organization code
      const { data: orgData, error: orgError } = await supabase
        .from('organizations')
        .select('id')
        .eq('id', data.organizationCode)
        .single();

      if (orgError || !orgData) {
        throw new Error('Invalid organization code');
      }

      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        throw authError;
      }

      if (authData.user) {
        // Create employee record
        const { error: empError } = await supabase.from('employees').insert({
          first_name: data.firstName,
          last_name: data.lastName,
          email: data.email,
          organization_id: orgData.id,
        });

        if (empError) {
          throw empError;
        }
      }

      toast({
        title: 'Success',
        description: 'Your employee account has been created. Please check your email for verification.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to register employee',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 space-y-6 bg-white rounded-lg shadow-md">
      {mode === 'login' ? (
        <div className="space-y-4">
          <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                {...loginForm.register('email')}
              />
              {loginForm.formState.errors.email && (
                <p className="text-sm text-red-500">{loginForm.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...loginForm.register('password')}
              />
              {loginForm.formState.errors.password && (
                <p className="text-sm text-red-500">{loginForm.formState.errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
            <div className="text-sm text-center mt-2">
              <Link href="/auth/reset-password" className="text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {userTypeState === 'organization' ? (
              <form onSubmit={registerOrgForm.handleSubmit(onRegisterOrgSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="org-name">Organization Name</Label>
                  <Input
                    id="org-name"
                    placeholder="Acme Inc."
                    {...registerOrgForm.register('name')}
                  />
                  {registerOrgForm.formState.errors.name && (
                    <p className="text-sm text-red-500">{registerOrgForm.formState.errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="org-email">Email</Label>
                  <Input
                    id="org-email"
                    type="email"
                    placeholder="contact@example.com"
                    {...registerOrgForm.register('email')}
                  />
                  {registerOrgForm.formState.errors.email && (
                    <p className="text-sm text-red-500">{registerOrgForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="org-password">Password</Label>
                  <Input
                    id="org-password"
                    type="password"
                    placeholder="••••••••"
                    {...registerOrgForm.register('password')}
                  />
                  {registerOrgForm.formState.errors.password && (
                    <p className="text-sm text-red-500">{registerOrgForm.formState.errors.password.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="org-confirm-password">Confirm Password</Label>
                  <Input
                    id="org-confirm-password"
                    type="password"
                    placeholder="••••••••"
                    {...registerOrgForm.register('confirmPassword')}
                  />
                  {registerOrgForm.formState.errors.confirmPassword && (
                    <p className="text-sm text-red-500">{registerOrgForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Registering...' : 'Register Organization'}
                </Button>
            </form>
          ) : (
              <form onSubmit={registerEmpForm.handleSubmit(onRegisterEmpSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="emp-first-name">First Name</Label>
                  <Input
                    id="emp-first-name"
                    placeholder="John"
                    {...registerEmpForm.register('firstName')}
                  />
                  {registerEmpForm.formState.errors.firstName && (
                    <p className="text-sm text-red-500">{registerEmpForm.formState.errors.firstName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-last-name">Last Name</Label>
                  <Input
                    id="emp-last-name"
                    placeholder="Doe"
                    {...registerEmpForm.register('lastName')}
                  />
                  {registerEmpForm.formState.errors.lastName && (
                    <p className="text-sm text-red-500">{registerEmpForm.formState.errors.lastName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-email">Email</Label>
                  <Input
                    id="emp-email"
                    type="email"
                    placeholder="john.doe@example.com"
                    {...registerEmpForm.register('email')}
                  />
                  {registerEmpForm.formState.errors.email && (
                    <p className="text-sm text-red-500">{registerEmpForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-password">Password</Label>
                  <Input
                    id="emp-password"
                    type="password"
                    placeholder="••••••••"
                    {...registerEmpForm.register('password')}
                  />
                  {registerEmpForm.formState.errors.password && (
                    <p className="text-sm text-red-500">{registerEmpForm.formState.errors.password.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-confirm-password">Confirm Password</Label>
                  <Input
                    id="emp-confirm-password"
                    type="password"
                    placeholder="••••••••"
                    {...registerEmpForm.register('confirmPassword')}
                  />
                  {registerEmpForm.formState.errors.confirmPassword && (
                    <p className="text-sm text-red-500">{registerEmpForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emp-org-code">Organization Code</Label>
                  <Input
                    id="emp-org-code"
                    placeholder="Enter your organization code"
                    {...registerEmpForm.register('organizationCode')}
                  />
                  {registerEmpForm.formState.errors.organizationCode && (
                    <p className="text-sm text-red-500">{registerEmpForm.formState.errors.organizationCode.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Registering...' : 'Register Employee'}
                </Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}