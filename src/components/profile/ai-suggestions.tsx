'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sparkles, LoaderCircle, AlertTriangle } from 'lucide-react';
import { getSuggestionsAction } from '@/lib/actions';
import { useToast } from '@/components/ui/use-toast';

interface AiSuggestionsProps {
  fieldName: string;
  context?: string;
  onSuggestionSelect: (suggestion: string) => void;
  currentValue?: string;
}

export default function AiSuggestions({
  fieldName,
  context,
  onSuggestionSelect,
}: AiSuggestionsProps) {
  const [isPending, startTransition] = useTransition();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleFetchSuggestions = () => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append('field', fieldName);
      if (context) {
        formData.append('context', context);
      }
      
      const result = await getSuggestionsAction(formData);

      if (result.error) {
        setError(result.error);
        toast({
          title: 'AI Assistant Error',
          description: result.error,
          variant: 'destructive'
        })
      } else {
        setSuggestions(result.suggestions);
        setError(null);
      }
    });
  };

  const handleSelect = (suggestion: string) => {
    onSuggestionSelect(suggestion);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleFetchSuggestions}
          title={`Get AI suggestions for ${fieldName}`}
        >
          {isPending ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-accent-foreground fill-accent" />
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>AI Suggestions for {fieldName}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-72 w-full rounded-md border p-4">
          {isPending && (
            <div className="flex justify-center items-center h-full">
              <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          {error && !isPending && (
             <div className="flex flex-col justify-center items-center h-full text-destructive">
              <AlertTriangle className="h-8 w-8 mb-2" />
              <p>{error}</p>
            </div>
          )}
          {!isPending && !error && suggestions.length > 0 && (
            <ul className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <li key={index}>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-left h-auto whitespace-normal"
                    onClick={() => handleSelect(suggestion)}
                  >
                    {suggestion}
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {!isPending && !error && suggestions.length === 0 && (
             <div className="flex justify-center items-center h-full">
              <p>No suggestions available. Try providing more context.</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
