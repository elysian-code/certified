'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

type Program = {
  id: string;
  name: string;
  organization_name: string;
  cbt_questions_count: number;
};

type Question = {
  id: string;
  question: string;
  options: string[];
  correctOption: number;
};

export default function CBTTestPage({ params }: { params: { id: string } }) {
  const { user, loading, isOrganization } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [program, setProgram] = useState<Program | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(30 * 60); // 30 minutes in seconds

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
          cbt_questions_count: 20,
        };

        setProgram(mockProgram);

        // Mock questions data
        const mockQuestions: Question[] = [
          {
            id: '1',
            question: 'Which of the following is NOT a JavaScript data type?',
            options: ['String', 'Boolean', 'Float', 'Symbol'],
            correctOption: 2, // Float
          },
          {
            id: '2',
            question: 'What does CSS stand for?',
            options: [
              'Computer Style Sheets',
              'Creative Style Sheets',
              'Cascading Style Sheets',
              'Colorful Style Sheets',
            ],
            correctOption: 2, // Cascading Style Sheets
          },
          {
            id: '3',
            question: 'Which HTML tag is used to define an internal style sheet?',
            options: ['<css>', '<script>', '<style>', '<link>'],
            correctOption: 2, // <style>
          },
          {
            id: '4',
            question: 'Which property is used to change the background color in CSS?',
            options: ['color', 'bgcolor', 'background-color', 'background'],
            correctOption: 2, // background-color
          },
          {
            id: '5',
            question: 'What is the correct HTML element for inserting a line break?',
            options: ['<lb>', '<break>', '<br>', '<newline>'],
            correctOption: 2, // <br>
          },
          {
            id: '6',
            question: 'Which method is used to add an element at the end of an array in JavaScript?',
            options: ['push()', 'append()', 'addToEnd()', 'insert()'],
            correctOption: 0, // push()
          },
          {
            id: '7',
            question: 'What does the "P" stand for in the MERN stack?',
            options: ['Python', 'PHP', 'PostgreSQL', 'None of the above'],
            correctOption: 3, // None of the above (MERN = MongoDB, Express, React, Node.js)
          },
          {
            id: '8',
            question: 'Which of the following is a CSS framework?',
            options: ['React', 'jQuery', 'Bootstrap', 'Node.js'],
            correctOption: 2, // Bootstrap
          },
          {
            id: '9',
            question: 'What is the purpose of the `useState` hook in React?',
            options: [
              'To fetch data from an API',
              'To manage component state',
              'To create custom hooks',
              'To handle routing in React applications',
            ],
            correctOption: 1, // To manage component state
          },
          {
            id: '10',
            question: 'Which of the following is NOT a valid way to declare a variable in JavaScript?',
            options: ['var x = 5;', 'let x = 5;', 'const x = 5;', 'int x = 5;'],
            correctOption: 3, // int x = 5;
          },
          {
            id: '11',
            question: 'What is the purpose of the `map` method in JavaScript?',
            options: [
              'To create a new array with the results of calling a function on every element',
              'To filter out elements from an array',
              'To find a specific element in an array',
              'To sort the elements of an array',
            ],
            correctOption: 0, // To create a new array with the results of calling a function on every element
          },
          {
            id: '12',
            question: 'Which HTTP method is used to request data from a specified resource?',
            options: ['GET', 'POST', 'PUT', 'DELETE'],
            correctOption: 0, // GET
          },
          {
            id: '13',
            question: 'What is the purpose of the `useEffect` hook in React?',
            options: [
              'To handle form submissions',
              'To perform side effects in function components',
              'To create custom hooks',
              'To manage component state',
            ],
            correctOption: 1, // To perform side effects in function components
          },
          {
            id: '14',
            question: 'Which of the following is a NoSQL database?',
            options: ['MySQL', 'PostgreSQL', 'MongoDB', 'Oracle'],
            correctOption: 2, // MongoDB
          },
          {
            id: '15',
            question: 'What is the purpose of the `async` and `await` keywords in JavaScript?',
            options: [
              'To create asynchronous functions and wait for promises',
              'To handle errors in JavaScript',
              'To create loops in JavaScript',
              'To define variables with block scope',
            ],
            correctOption: 0, // To create asynchronous functions and wait for promises
          },
          {
            id: '16',
            question: 'Which of the following is NOT a JavaScript framework or library?',
            options: ['React', 'Angular', 'Vue', 'Java'],
            correctOption: 3, // Java
          },
          {
            id: '17',
            question: 'What is the purpose of the `npm` command in Node.js?',
            options: [
              'To run JavaScript files',
              'To manage packages and dependencies',
              'To create new Node.js projects',
              'To test Node.js applications',
            ],
            correctOption: 1, // To manage packages and dependencies
          },
          {
            id: '18',
            question: 'Which CSS property is used to control the spacing between elements?',
            options: ['spacing', 'margin', 'padding', 'gap'],
            correctOption: 1, // margin
          },
          {
            id: '19',
            question: 'What does API stand for?',
            options: [
              'Application Programming Interface',
              'Application Process Integration',
              'Automated Programming Interface',
              'Application Protocol Interface',
            ],
            correctOption: 0, // Application Programming Interface
          },
          {
            id: '20',
            question: 'Which of the following is used to make a website responsive?',
            options: [
              'JavaScript',
              'Media Queries',
              'APIs',
              'Server-side rendering',
            ],
            correctOption: 1, // Media Queries
          },
        ];

        setQuestions(mockQuestions);
        // Initialize selectedOptions array with -1 (no selection) for each question
        setSelectedOptions(new Array(mockQuestions.length).fill(-1));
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

  // Timer effect
  useEffect(() => {
    if (!testStarted || testCompleted) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [testStarted, testCompleted]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  const handleStartTest = () => {
    setTestStarted(true);
  };

  const handleOptionSelect = (optionIndex: number) => {
    const newSelectedOptions = [...selectedOptions];
    newSelectedOptions[currentQuestionIndex] = optionIndex;
    setSelectedOptions(newSelectedOptions);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitTest = () => {
    setIsSubmitting(true);

    // Calculate score
    let correctAnswers = 0;
    for (let i = 0; i < questions.length; i++) {
      if (selectedOptions[i] === questions[i].correctOption) {
        correctAnswers++;
      }
    }

    const finalScore = Math.round((correctAnswers / questions.length) * 100);
    setScore(finalScore);
    setTestCompleted(true);
    setIsSubmitting(false);

    // In a real implementation, you would submit this to the database
    toast({
      title: 'Test Completed',
      description: `Your score: ${finalScore}%`,
    });
  };

  const handleFinish = () => {
    router.push(`/dashboard/employee/programs/${params.id}`);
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
          {!testStarted && (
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
          )}
          {testStarted && !testCompleted && (
            <div className="flex items-center gap-4">
              <div className="text-sm font-medium">
                Question {currentQuestionIndex + 1} of {questions.length}
              </div>
              <div className="text-sm font-medium">
                Time Remaining: <span className={timeRemaining < 300 ? 'text-red-500' : ''}>{formatTime(timeRemaining)}</span>
              </div>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1 container py-8">
        {!testStarted && (
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center mb-8">
              <Button 
                variant="ghost" 
                className="mr-2" 
                onClick={() => router.push(`/dashboard/employee/programs/${params.id}`)}
              >
                ← Back
              </Button>
              <h1 className="text-3xl font-bold">CBT Test</h1>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>{program?.name} - CBT Test</CardTitle>
                <CardDescription>{program?.organization_name}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <h3 className="font-medium">Test Instructions</h3>
                  <ul className="list-disc pl-5 space-y-1 text-sm">
                    <li>This test contains {questions.length} multiple-choice questions.</li>
                    <li>You have 30 minutes to complete the test.</li>
                    <li>Each question has only one correct answer.</li>
                    <li>You can navigate between questions using the Previous and Next buttons.</li>
                    <li>You can review and change your answers before submitting.</li>
                    <li>The test will be automatically submitted when the time expires.</li>
                    <li>You need to score at least 70% to pass the test.</li>
                    <li>Once you start the test, you cannot pause or exit until completion.</li>
                  </ul>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleStartTest} className="w-full">
                  Start Test
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}

        {testStarted && !testCompleted && (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Question {currentQuestionIndex + 1}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-lg font-medium">
                  {questions[currentQuestionIndex].question}
                </div>
                <div className="space-y-3">
                  {questions[currentQuestionIndex].options.map((option, index) => (
                    <div 
                      key={index} 
                      className={`p-3 border rounded-lg cursor-pointer hover:bg-gray-100 ${selectedOptions[currentQuestionIndex] === index ? 'border-blue-500 bg-blue-50' : ''}`}
                      onClick={() => handleOptionSelect(index)}
                    >
                      <div className="flex items-center">
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center mr-3 ${selectedOptions[currentQuestionIndex] === index ? 'border-blue-500 bg-blue-500 text-white' : ''}`}>
                          {selectedOptions[currentQuestionIndex] === index && (
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                          )}
                        </div>
                        <span>{option}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button 
                  variant="outline" 
                  onClick={handlePreviousQuestion}
                  disabled={currentQuestionIndex === 0}
                >
                  Previous
                </Button>
                <div className="flex gap-2">
                  {currentQuestionIndex === questions.length - 1 ? (
                    <Button onClick={handleSubmitTest} disabled={isSubmitting}>
                      {isSubmitting ? 'Submitting...' : 'Submit Test'}
                    </Button>
                  ) : (
                    <Button onClick={handleNextQuestion}>
                      Next
                    </Button>
                  )}
                </div>
              </CardFooter>
            </Card>

            <div className="mt-6">
              <div className="grid grid-cols-10 gap-2">
                {questions.map((_, index) => (
                  <Button
                    key={index}
                    variant={selectedOptions[index] === -1 ? 'outline' : 'default'}
                    className={`h-10 w-10 p-0 ${currentQuestionIndex === index ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`}
                    onClick={() => setCurrentQuestionIndex(index)}
                  >
                    {index + 1}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {testCompleted && (
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Test Results</CardTitle>
                <CardDescription>{program?.name} - CBT Test</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center py-6">
                  <div className="text-6xl font-bold mb-2">{score}%</div>
                  <div className="text-lg font-medium">
                    {score >= 70 ? (
                      <span className="text-green-600">Passed</span>
                    ) : (
                      <span className="text-red-600">Failed</span>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">
                    {score >= 70 
                      ? 'Congratulations! You have passed the test.'
                      : 'Unfortunately, you did not pass the test. You need to score at least 70% to pass.'}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-medium">Test Summary</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>Total Questions:</div>
                    <div>{questions.length}</div>
                    <div>Correct Answers:</div>
                    <div>{Math.round((score / 100) * questions.length)}</div>
                    <div>Incorrect Answers:</div>
                    <div>{questions.length - Math.round((score / 100) * questions.length)}</div>
                    <div>Passing Score:</div>
                    <div>70%</div>
                    <div>Your Score:</div>
                    <div className={score >= 70 ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>{score}%</div>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleFinish} className="w-full">
                  Return to Program
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}