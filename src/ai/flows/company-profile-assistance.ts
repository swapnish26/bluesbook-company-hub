'use server';

/**
 * @fileOverview Provides AI assistance for completing company profile fields, such as company description and industry.
 *
 * - `getAssistance` - A function that provides suggestions for company profile fields.
 * - `AssistanceInput` - The input type for the `getAssistance` function.
 * - `AssistanceOutput` - The return type for the `getAssistance` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssistanceInputSchema = z.object({
  field: z
    .string()
    .describe("The specific field for which assistance is requested (e.g., 'company description', 'industry')."),
  context: z
    .string()
    .optional()
    .describe("Additional context or information relevant to the field, such as a brief company overview."),
});
export type AssistanceInput = z.infer<typeof AssistanceInputSchema>;

const AssistanceOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe("An array of suggested values for the specified field."),
});
export type AssistanceOutput = z.infer<typeof AssistanceOutputSchema>;

export async function getAssistance(input: AssistanceInput): Promise<AssistanceOutput> {
  return assistanceFlow(input);
}

const assistancePrompt = ai.definePrompt({
  name: 'assistancePrompt',
  input: {schema: AssistanceInputSchema},
  output: {schema: AssistanceOutputSchema},
  prompt: `You are an AI assistant designed to help users complete their company profiles by providing suggestions for specific fields.

  The user is requesting assistance with the following field: {{{field}}}
  {{#if context}}
  Here is some additional context that may be helpful:
  {{{context}}}
  {{/if}}

  Provide a list of suggestions that are suitable and SEO optimized. The suggestions should be concise and professional.

  Format your response as a JSON object with a "suggestions" array containing the suggested values.
  `,
});

const assistanceFlow = ai.defineFlow(
  {
    name: 'assistanceFlow',
    inputSchema: AssistanceInputSchema,
    outputSchema: AssistanceOutputSchema,
  },
  async input => {
    const {output} = await assistancePrompt(input);
    return output!;
  }
);
