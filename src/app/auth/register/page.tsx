'use client';

import { AuthForm } from "@/components/auth/AuthForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function RegisterPage() {
  const searchParams = useSearchParams();
  const type = searchParams.get('type') || 'employee';
  
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="absolute left-4 top-4">
        <Link href="/" className="text-xl font-bold">
          CERTIFIED
        </Link>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
          <CardDescription>
            Register to start using CERTIFIED
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={type} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="organization">Organization</TabsTrigger>
              <TabsTrigger value="employee">Employee</TabsTrigger>
            </TabsList>
            <TabsContent value="organization">
              <AuthForm mode="register" userType="organization" />
            </TabsContent>
            <TabsContent value="employee">
              <AuthForm mode="register" userType="employee" />
            </TabsContent>
          </Tabs>
          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-medium text-primary hover:underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}