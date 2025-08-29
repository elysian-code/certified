'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Spinner } from '@/components/ui/spinner';

type ProtectedRouteProps = {
  children: React.ReactNode;
  requiredRole?: 'organization' | 'employee';
};

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { session, isLoading, isOrganization, isEmployee } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !session) {
      router.push('/auth/login');
      return;
    }

    if (!isLoading && session) {
      if (requiredRole === 'organization' && !isOrganization) {
        router.push('/dashboard/employee');
        return;
      }

      if (requiredRole === 'employee' && !isEmployee) {
        router.push('/dashboard/organization');
        return;
      }
    }
  }, [isLoading, session, isOrganization, isEmployee, requiredRole, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  if (requiredRole === 'organization' && !isOrganization) {
    return null;
  }

  if (requiredRole === 'employee' && !isEmployee) {
    return null;
  }

  return <>{children}</>;
}