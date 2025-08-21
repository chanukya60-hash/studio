// This file holds the Genkit flow for generating responses from a selected LLM based on user prompts and configurations.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateResponseInputSchema = z.object({
  prompt: z.string().describe('The prompt to send to the LLM.'),
  temperature: z.number().min(0).max(1).default(0.7).describe('The temperature to use for sampling.'),
  top_p: z.number().min(0).max(1).default(0.95).describe('The top_p value to use for sampling.'),
  modelName: z.string().default('googleai/gemini-2.0-flash').describe('The model name to use for generating the response.'),
});
export type GenerateResponseInput = z.infer<typeof GenerateResponseInputSchema>;

const GenerateResponseOutputSchema = z.object({
  response: z.string().describe('The response from the LLM.'),
});
export type GenerateResponseOutput = z.infer<typeof GenerateResponseOutputSchema>;

export async function generateResponse(input: GenerateResponseInput): Promise<GenerateResponseOutput> {
  return generateResponseFlow(input);
}

const generateResponsePrompt = ai.definePrompt({
  name: 'generateResponsePrompt',
  input: {schema: GenerateResponseInputSchema},
  output: {schema: GenerateResponseOutputSchema},
  prompt: `{{prompt}}`,
  config: {
    temperature: '{{temperature}}',
    topP: '{{top_p}}',
  },
});

const generateResponseFlow = ai.defineFlow(
  {
    name: 'generateResponseFlow',
    inputSchema: GenerateResponseInputSchema,
    outputSchema: GenerateResponseOutputSchema,
  },
  async input => {
    const {modelName, ...rest} = input;
    const {output} = await generateResponsePrompt({
      ...rest,
      config: {
        model: modelName,
      },
    });
    return output!;
  }
);
