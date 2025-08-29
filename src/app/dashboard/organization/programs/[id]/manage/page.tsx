'use client';

import { useEffect, useState } from 'react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

type Program = {
  id: string;
  name: string;
  description: string;
  duration_days: number;
  report_type: 'daily' | 'final';
  cbt_questions_count: number;
  created_at: string;
  organization_id: string;
};

type CBTQuestion = {
  id: string;
  program_id: string;
  question_text: string;
  options: string[];
  correct_option: number;
  created_at: string;
};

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

const questionFormSchema = z.object({
  question_text: z.string().min(10, {
    message: 'Question must be at least 10 characters.',
  }),
  option_1: z.string().min(1, { message: 'Option is required' }),
  option_2: z.string().min(1, { message: 'Option is required' }),
  option_3: z.string().min(1, { message: 'Option is required' }),
  option_4: z.string().min(1, { message: 'Option is required' }),
  correct_option: z.enum(['0', '1', '2', '3']),
});

export default function ManageProgramPage({ params }: { params: { id: string } }) {
  const { user, loading, isOrganization } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [cbtQuestions, setCbtQuestions] = useState<CBTQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('details');
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);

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

  const questionForm = useForm<z.infer<typeof questionFormSchema>>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: {
      question_text: '',
      option_1: '',
      option_2: '',
      option_3: '',
      option_4: '',
      correct_option: '0',
    },
  });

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
        
        // Set form default values
        form.reset({
          name: programData.name,
          description: programData.description,
          duration_days: programData.duration_days,
          report_type: programData.report_type,
          cbt_questions_count: programData.cbt_questions_count,
        });

        // For now, we'll use mock data for CBT questions
        // In a real implementation, you would fetch this from the database
        const mockQuestions: CBTQuestion[] = [
          {
            id: '1',
            program_id: params.id,
            question_text: 'What is the primary purpose of HTML in web development?',
            options: [
              'To style web pages',
              'To define the structure of web content',
              'To program web application logic',
              'To manage database connections'
            ],
            correct_option: 1,
            created_at: new Date().toISOString(),
          },
          {
            id: '2',
            program_id: params.id,
            question_text: 'Which of the following is NOT a JavaScript framework or library?',
            options: [
              'React',
              'Angular',
              'Vue',
              'Python'
            ],
            correct_option: 3,
            created_at: new Date().toISOString(),
          },
        ];

        setCbtQuestions(mockQuestions);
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
  }, [user, params.id, router, toast, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !isOrganization || !program) {
      toast({
        title: 'Unauthorized',
        description: 'You must be logged in as an organization to update programs.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Update the program in the database
      const { error } = await supabase
        .from('programs')
        .update({
          name: values.name,
          description: values.description,
          duration_days: values.duration_days,
          report_type: values.report_type,
          cbt_questions_count: values.cbt_questions_count,
        })
        .eq('id', program.id)
        .eq('organization_id', user.id);

      if (error) throw error;

      // Update local state
      setProgram({
        ...program,
        name: values.name,
        description: values.description,
        duration_days: values.duration_days,
        report_type: values.report_type,
        cbt_questions_count: values.cbt_questions_count,
      });

      toast({
        title: 'Program Updated',
        description: 'Your certification program has been updated successfully.',
      });
    } catch (error: any) {
      console.error('Error updating program:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update program. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function onAddQuestion(values: z.infer<typeof questionFormSchema>) {
    if (!user || !isOrganization || !program) {
      toast({
        title: 'Unauthorized',
        description: 'You must be logged in as an organization to add questions.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // In a real implementation, you would insert the question into the database
      // For now, we'll just update the local state
      const newQuestion: CBTQuestion = {
        id: Date.now().toString(), // This would be a UUID in a real implementation
        program_id: program.id,
        question_text: values.question_text,
        options: [
          values.option_1,
          values.option_2,
          values.option_3,
          values.option_4,
        ],
        correct_option: parseInt(values.correct_option),
        created_at: new Date().toISOString(),
      };

      setCbtQuestions([...cbtQuestions, newQuestion]);

      // Reset the form
      questionForm.reset({
        question_text: '',
        option_1: '',
        option_2: '',
        option_3: '',
        option_4: '',
        correct_option: '0',
      });

      toast({
        title: 'Question Added',
        description: 'Your CBT question has been added successfully.',
      });
    } catch (error: any) {
      console.error('Error adding question:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to add question. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleDeleteQuestion = (questionId: string) => {
    // In a real implementation, you would delete the question from the database
    // For now, we'll just update the local state
    setCbtQuestions(cbtQuestions.filter(q => q.id !== questionId));
    
    toast({
      title: 'Question Deleted',
      description: 'The CBT question has been deleted successfully.',
    });
  };

  const handleGenerateQuestions = async () => {
    if (!program) return;
    
    setIsGeneratingQuestions(true);
    
    try {
      // In a real implementation, you would call an API to generate questions using OpenAI
      // For now, we'll just simulate a delay and add some mock questions
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockGeneratedQuestions: CBTQuestion[] = [
        {
          id: 'gen1',
          program_id: program.id,
          question_text: 'Which CSS property is used to control the spacing between elements?',
          options: ['margin', 'padding', 'border', 'position'],
          correct_option: 0,
          created_at: new Date().toISOString(),
        },
        {
          id: 'gen2',
          program_id: program.id,
          question_text: 'What does API stand for in web development?',
          options: [
            'Application Programming Interface',
            'Advanced Programming Integration',
            'Automated Program Interaction',
            'Application Process Integration'
          ],
          correct_option: 0,
          created_at: new Date().toISOString(),
        },
        {
          id: 'gen3',
          program_id: program.id,
          question_text: 'Which of the following is a NoSQL database?',
          options: ['MySQL', 'PostgreSQL', 'MongoDB', 'Oracle'],
          correct_option: 2,
          created_at: new Date().toISOString(),
        },
      ];
      
      setCbtQuestions([...cbtQuestions, ...mockGeneratedQuestions]);
      
      toast({
        title: 'Questions Generated',
        description: `${mockGeneratedQuestions.length} questions have been generated successfully.`,
      });
    } catch (error: any) {
      console.error('Error generating questions:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to generate questions. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingQuestions(false);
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
            onClick={() => router.push(`/dashboard/organization/programs/${params.id}`)}
          >
            ← Back
          </Button>
          <h1 className="text-3xl font-bold">Manage Program: {program?.name}</h1>
        </div>

        {program && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full md:w-auto grid-cols-3">
              <TabsTrigger value="details">Program Details</TabsTrigger>
              <TabsTrigger value="questions">CBT Questions</TabsTrigger>
              <TabsTrigger value="invites">Employee Invites</TabsTrigger>
            </TabsList>
            
            <TabsContent value="details" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Edit Program Details</CardTitle>
                  <CardDescription>
                    Update your certification program information.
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
                              <Input {...field} />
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
                              <Input {...field} />
                            </FormControl>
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
                        {isSubmitting ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="questions" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Add CBT Question</CardTitle>
                    <CardDescription>
                      Create a new question for the CBT test.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form {...questionForm}>
                      <form onSubmit={questionForm.handleSubmit(onAddQuestion)} className="space-y-6">
                        <FormField
                          control={questionForm.control}
                          name="question_text"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Question</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter your question here" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={questionForm.control}
                          name="option_1"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Option 1</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={questionForm.control}
                          name="option_2"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Option 2</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={questionForm.control}
                          name="option_3"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Option 3</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={questionForm.control}
                          name="option_4"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Option 4</FormLabel>
                              <FormControl>
                                <Input {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={questionForm.control}
                          name="correct_option"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Correct Answer</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select correct option" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="0">Option 1</SelectItem>
                                  <SelectItem value="1">Option 2</SelectItem>
                                  <SelectItem value="2">Option 3</SelectItem>
                                  <SelectItem value="3">Option 4</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                          {isSubmitting ? 'Adding...' : 'Add Question'}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      onClick={handleGenerateQuestions}
                      disabled={isGeneratingQuestions}
                    >
                      {isGeneratingQuestions ? 'Generating...' : 'Generate Questions with AI'}
                    </Button>
                  </CardFooter>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Existing Questions</CardTitle>
                    <CardDescription>
                      {cbtQuestions.length} questions in this program
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {cbtQuestions.length > 0 ? (
                      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                        {cbtQuestions.map((question, index) => (
                          <div key={question.id} className="p-4 border rounded-lg">
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-medium">Question {index + 1}</h3>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 px-2 text-red-500 hover:text-red-700"
                                onClick={() => handleDeleteQuestion(question.id)}
                              >
                                Delete
                              </Button>
                            </div>
                            <p className="mb-2">{question.question_text}</p>
                            <div className="space-y-1">
                              {question.options.map((option, optIndex) => (
                                <div 
                                  key={optIndex} 
                                  className={`p-2 rounded text-sm ${optIndex === question.correct_option ? 'bg-green-100 border-green-300 border' : 'bg-gray-50'}`}
                                >
                                  {optIndex === question.correct_option && (
                                    <span className="font-medium mr-1">✓</span>
                                  )}
                                  {option}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No questions added yet</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="invites" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Invite Employees</CardTitle>
                  <CardDescription>
                    Send invitations to employees to join this program.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid gap-4">
                      <div>
                        <FormLabel htmlFor="email">Email Address</FormLabel>
                        <div className="flex mt-1">
                          <Input id="email" placeholder="employee@example.com" className="rounded-r-none" />
                          <Button className="rounded-l-none">Send Invite</Button>
                        </div>
                      </div>
                      
                      <div>
                        <FormLabel htmlFor="bulk-emails">Bulk Invite</FormLabel>
                        <Input id="bulk-emails" placeholder="Enter multiple email addresses separated by commas" />
                        <p className="text-sm text-muted-foreground mt-1">
                          Enter multiple email addresses separated by commas.
                        </p>
                      </div>
                    </div>
                    
                    <Button className="w-full mt-4">Send Bulk Invites</Button>
                    
                    <div className="mt-6">
                      <h3 className="text-lg font-medium mb-2">Invitation Link</h3>
                      <div className="flex">
                        <Input 
                          readOnly 
                          value={`https://certified-platform.com/join/${program.id}/${btoa(program.name)}`} 
                          className="rounded-r-none" 
                        />
                        <Button className="rounded-l-none">Copy</Button>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Share this link with employees to join this program.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Pending Invitations</CardTitle>
                  <CardDescription>
                    Employees who have been invited but haven't joined yet.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No pending invitations</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}