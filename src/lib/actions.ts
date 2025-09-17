'use server';

import { getAssistance } from '@/ai/flows/company-profile-assistance';
import { z } from 'zod';

const suggestionSchema = z.object({
  field: z.string(),
  context: z.string().optional(),
});

export async function getSuggestionsAction(formData: FormData) {
  const validatedFields = suggestionSchema.safeParse({
    field: formData.get('field'),
    context: formData.get('context'),
  });

  if (!validatedFields.success) {
    return {
      error: 'Invalid input.',
      suggestions: [],
    };
  }

  try {
    const result = await getAssistance(validatedFields.data);
    return {
      suggestions: result.suggestions,
    };
  } catch (error) {
    console.error(error);
    return {
      error: 'Failed to get suggestions from AI.',
      suggestions: [],
    };
  }
}
