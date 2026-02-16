'use server';
/**
 * @fileOverview A flow for diagnosing crop diseases using multimodal input (image and voice description)
 * and providing spoken remedies.
 *
 * - cropDiseaseDiagnosis - A function that handles the crop disease diagnosis process.
 * - CropDiseaseDiagnosisInput - The input type for the cropDiseaseDiagnosis function.
 * - CropDiseaseDiagnosisOutput - The return type for the cropDiseaseDiagnosis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { huggingFaceTextToSpeechTool } from '@/ai/flows/voice-interaction';

// Input Schema
const CropDiseaseDiagnosisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  voiceDescriptionText: z
    .string()
    .describe("The farmer's voice description of the crop's issues, transcribed into text."),
  languageCode: z.enum(['en', 'hi', 'ta', 'te', 'kn']).describe("The language for the audio response."),
});
export type CropDiseaseDiagnosisInput = z.infer<typeof CropDiseaseDiagnosisInputSchema>;

// Output Schema
const CropDiseaseDiagnosisOutputSchema = z.object({
  diagnosis: z.string().describe("AI detected disease and severity."),
  remedies: z.string().describe("Affordable local remedies."),
  highlightedPhotoDataUri: z
    .string()
    .nullable()
    .optional()
    .describe(
      "Optional: Image with highlighted affected areas, as a data URI (e.g., 'data:image/png;base64,...')."
    ),
  remediesAudioDataUri: z
    .string()
    .describe(
      "The spoken remedies as a data URI (e.g., 'data:audio/wav;base64,...')."
    ),
});
export type CropDiseaseDiagnosisOutput = z.infer<typeof CropDiseaseDiagnosisOutputSchema>;


const diagnoseCropTool = ai.defineTool(
    {
      name: 'diagnoseCropTool',
      description: 'Analyzes a crop photo and text description to identify diseases and suggest remedies.',
      inputSchema: CropDiseaseDiagnosisInputSchema.omit({ languageCode: true }),
      outputSchema: CropDiseaseDiagnosisOutputSchema.omit({ remediesAudioDataUri: true }),
    },
    async (input) => {
        console.log('Simulating crop diagnosis with Hugging Face...', input.photoDataUri.substring(0,50), input.voiceDescriptionText);
        await new Promise(resolve => setTimeout(resolve, 2500));

        // Simulate a diagnosis based on the description
        const lowerDescription = input.voiceDescriptionText.toLowerCase();
        let diagnosis = 'Healthy';
        let remedies = 'No action needed. Keep monitoring the crop.';
        
        if (lowerDescription.includes('yellow')) {
            diagnosis = 'Nitrogen deficiency detected.';
            remedies = 'Apply a nitrogen-rich organic fertilizer. Consider using compost tea as a foliar spray.';
        } else if (lowerDescription.includes('spots') || lowerDescription.includes('brown')) {
            diagnosis = 'Fungal infection suspected (Leaf Spot).';
            remedies = 'Remove and destroy affected leaves. Apply a neem oil-based fungicide. Ensure good air circulation around the plants.';
        }

        return {
            diagnosis,
            remedies,
            highlightedPhotoDataUri: null, // For now, we don't simulate image highlighting.
        };
    }
);


export async function cropDiseaseDiagnosis(
  input: CropDiseaseDiagnosisInput
): Promise<CropDiseaseDiagnosisOutput> {
  return cropDiseaseDiagnosisFlow(input);
}


const cropDiseaseDiagnosisFlow = ai.defineFlow(
  {
    name: 'cropDiseaseDiagnosisFlow',
    inputSchema: CropDiseaseDiagnosisInputSchema,
    outputSchema: CropDiseaseDiagnosisOutputSchema,
  },
  async (input) => {
    // 1. Get diagnosis and text remedies from the diagnosis tool
    const diagnosisResult = await diagnoseCropTool({
        photoDataUri: input.photoDataUri,
        voiceDescriptionText: input.voiceDescriptionText,
    });

    // 2. Prepare text for TTS
    const textToSpeak = `Diagnosis: ${diagnosisResult.diagnosis}. Suggested Remedies: ${diagnosisResult.remedies}`;

    // 3. Convert remedies to speech
    const remediesAudioDataUri = await huggingFaceTextToSpeechTool({ text: textToSpeak, languageCode: input.languageCode });

    // 4. Combine results
    return {
      ...diagnosisResult,
      remediesAudioDataUri,
    };
  }
);
