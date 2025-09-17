'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CalendarIcon, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/components/ui/use-toast';
import AiSuggestions from '@/components/profile/ai-suggestions';
import { CompanyProfile } from '@/lib/types';
import Image from 'next/image';

const socialLinkSchema = z.string().url().optional().or(z.literal(''));
const formSchema = z.object({
  companyName: z.string().min(2, 'Company name is required.'),
  industry: z.string().min(2, 'Industry is required.'),
  foundedDate: z.date().optional(),
  address: z.string().min(5, 'Address is required.'),
  city: z.string().min(2, 'City is required.'),
  state: z.string().min(2, 'State/Province is required.'),
  country: z.string().min(2, 'Country is required.'),
  postalCode: z.string().min(4, 'Postal code is required.'),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  logo: z.any().optional(),
  banner: z.any().optional(),
  description: z.string().min(10, 'Description must be at least 10 characters.').max(500, 'Description must be less than 500 characters.'),
  socialLinks: z.object({
    linkedin: socialLinkSchema,
    twitter: socialLinkSchema,
    facebook: socialLinkSchema,
  }).optional(),
});

type FormData = z.infer<typeof formSchema>;

const steps = [
  { id: 1, title: 'Basic Information', fields: ['companyName', 'industry', 'foundedDate'] },
  { id: 2, title: 'Contact & Location', fields: ['address', 'city', 'state', 'country', 'postalCode', 'website'] },
  { id: 3, title: 'Branding & Details', fields: ['logo', 'banner', 'description', 'socialLinks'] },
];

export function CompanyFormStepper() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { companyProfile, updateCompanyProfile } = useAuth();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: companyProfile?.companyName || '',
      industry: companyProfile?.industry || '',
      foundedDate: companyProfile?.foundedDate,
      address: companyProfile?.address || '',
      city: companyProfile?.city || '',
      state: companyProfile?.state || '',
      country: companyProfile?.country || '',
      postalCode: companyProfile?.postalCode || '',
      website: companyProfile?.website || '',
      description: companyProfile?.description || '',
      socialLinks: {
        linkedin: companyProfile?.socialLinks?.linkedin || '',
        twitter: companyProfile?.socialLinks?.twitter || '',
        facebook: companyProfile?.socialLinks?.facebook || '',
      },
    },
  });

  const handleNext = async () => {
    const fields = steps[currentStep].fields;
    const isValid = await form.trigger(fields as any);
    if (isValid) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const onSubmit = (data: FormData) => {
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      const updatedProfile: Partial<CompanyProfile> = {
        ...data,
        isComplete: true,
      };
      updateCompanyProfile(updatedProfile);
      toast({
        title: 'Profile Completed!',
        description: 'Your company profile has been saved successfully.',
        variant: 'default',
        className: 'bg-green-500 text-white',
      });
      setIsSubmitting(false);
    }, 2000);
  };

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle>Complete Your Company Profile</CardTitle>
        <CardDescription>
          {steps[currentStep].title} (Step {currentStep + 1} of {steps.length})
        </CardDescription>
        <Progress value={((currentStep + 1) / steps.length) * 100} className="mt-2" />
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            {currentStep === 0 && (
              <div className="space-y-4">
                <FormField control={form.control} name="companyName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl><Input placeholder="Your Company LLC" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="industry" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Industry</FormLabel>
                     <div className="flex items-center gap-2">
                      <FormControl><Input placeholder="e.g., Technology, Finance" {...field} /></FormControl>
                      <AiSuggestions fieldName="industry" currentValue={field.value} onSuggestionSelect={(s) => form.setValue('industry', s)} />
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="foundedDate" render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Founded Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant="outline" className={cn('w-[240px] pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}>
                            {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date('1900-01-01')} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            )}
            {currentStep === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Address</FormLabel>
                    <FormControl><Input placeholder="123 Main St" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="city" render={({ field }) => (
                  <FormItem><FormLabel>City</FormLabel><FormControl><Input placeholder="New York" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="state" render={({ field }) => (
                  <FormItem><FormLabel>State / Province</FormLabel><FormControl><Input placeholder="NY" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="postalCode" render={({ field }) => (
                  <FormItem><FormLabel>Postal Code</FormLabel><FormControl><Input placeholder="10001" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="country" render={({ field }) => (
                  <FormItem><FormLabel>Country</FormLabel><FormControl><Input placeholder="USA" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="website" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Website</FormLabel>
                    <FormControl><Input placeholder="https://yourcompany.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            )}
            {currentStep === 2 && (
              <div className="space-y-4">
                 <FormField control={form.control} name="logo" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Logo</FormLabel>
                      <FormControl><Input type="file" accept="image/*" onChange={(e) => field.onChange(e.target.files?.[0])} /></FormControl>
                      <FormMessage />
                    </FormItem>
                )} />
                 <FormField control={form.control} name="banner" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Banner</FormLabel>
                      <FormControl><Input type="file" accept="image/*" onChange={(e) => field.onChange(e.target.files?.[0])} /></FormControl>
                       <FormMessage />
                    </FormItem>
                )} />
                 <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Description</FormLabel>
                    <div className="flex items-start gap-2">
                      <FormControl><Textarea placeholder="Tell us about your company..." className="resize-none" {...field} /></FormControl>
                       <AiSuggestions fieldName="company description" context={form.getValues('companyName')} onSuggestionSelect={(s) => form.setValue('description', s)} />
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />
                <div>
                  <h3 className="text-sm font-medium mb-2">Social Links</h3>
                  <div className="space-y-2">
                     <FormField control={form.control} name="socialLinks.linkedin" render={({ field }) => (
                        <FormItem><FormControl><Input placeholder="LinkedIn Profile URL" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="socialLinks.twitter" render={({ field }) => (
                        <FormItem><FormControl><Input placeholder="Twitter Profile URL" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            {currentStep > 0 && (
              <Button type="button" variant="outline" onClick={handleBack}>
                <ChevronLeft className="mr-2 h-4 w-4" /> Back
              </Button>
            )}
            {currentStep < steps.length - 1 && (
              <Button type="button" onClick={handleNext} className="ml-auto">
                Next <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            )}
            {currentStep === steps.length - 1 && (
              <Button type="submit" className="ml-auto" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Finish'}
                {!isSubmitting && <Check className="ml-2 h-4 w-4" />}
              </Button>
            )}
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
