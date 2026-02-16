'use server';
/**
 * @fileOverview This file implements a Genkit flow for crop growth monitoring.
 * It allows farmers to upload daily photos of their crops, optionally with a voice query,
 * and uses AI to detect early signs of stress or disease, suggest remedies and preventive measures,
 * and provide spoken alerts. It uses Hugging Face models via proxy tools for AI reasoning and TTS.
 *
 * - cropGrowthMonitoring - A function that handles the crop growth monitoring process.
 * - CropGrowthMonitoringInput - The input type for the cropGrowthMonitoring function.
 * - CropGrowthMonitoringOutput - The return type for the cropGrowthMonitoring function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input Schema for crop growth monitoring
const CropGrowthMonitoringInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  voiceQuery: z
    .string()
    .optional()
    .describe(
      'An optional voice query from the farmer providing additional context about the crop.'
    ),
  weatherData: z
    .string()
    .describe(
      'A summary of current weather conditions at the farmer\'s location (e.g., "sunny, 25C, light breeze").'
    ),
  primaryCrop: z
    .string()
    .optional()
    .describe('The type of the primary crop being monitored.'),
});
export type CropGrowthMonitoringInput = z.infer<
  typeof CropGrowthMonitoringInputSchema
>;

// Output Schema for crop growth monitoring
const CropGrowthMonitoringOutputSchema = z.object({
  status: z
    .string()
    .describe('The overall health status of the crop (e.g., "healthy", "early stress", "diseased").'),
  diagnosis: z
    .string()
    .describe('A detailed explanation of the crop\'s condition, including potential issues.'),
  riskAreas: z
    .array(z.string())
    .describe('Descriptions of visually identified risk areas on the crop image.'),
  remedies: z
    .array(z.string())
    .describe('Suggested actions to take to address any detected issues.'),
  preventiveMeasures: z
    .array(z.string())
    .describe('Suggested actions for future prevention of similar issues.'),
  spokenAlertAudio: z
    .string()
    .describe('Base64 encoded audio data URI for the spoken alert/summary of diagnosis.'),
  weatherSummary: z
    .string()
    .describe('The weather data provided in input, echoed back for clarity and context.'),
});
export type CropGrowthMonitoringOutput = z.infer<
  typeof CropGrowthMonitoringOutputSchema
>;

// Tool for multimodal AI diagnosis using Hugging Face (via Cloud Function proxy)
const diagnoseCropWithHuggingFace = ai.defineTool(
  {
    name: 'diagnoseCropWithHuggingFace',
    description:
      'Analyzes a crop photo and optional voice query along with environmental context to detect diseases, stress, and provide remedies and preventive measures using a Hugging Face multimodal model.',
    inputSchema: CropGrowthMonitoringInputSchema,
    outputSchema: CropGrowthMonitoringOutputSchema.omit({ spokenAlertAudio: true }),
  },
  async (input) => {
    // In a real application, this tool would make an HTTP request to a Firebase Cloud Function.
    // The Cloud Function would then securely call the Hugging Face Inference API
    // for multimodal AI reasoning (image analysis + text generation).
    // The API key would be stored in Firebase environment configuration and never exposed client-side.

    // For this implementation, we simulate the response.
    console.log(
      'Calling Hugging Face proxy for diagnosis with input:',
      input.photoDataUri.substring(0, 50) + '...',
      input.voiceQuery,
      input.weatherData,
      input.primaryCrop
    );

    // Simulate a delay for the AI processing
    await new Promise((resolve) => setTimeout(resolve, 3000));

    // Dummy data for demonstration. In a real scenario, this would be the parsed JSON
    // response from the Hugging Face model via the Cloud Function.
    const dummyOutput: Omit<CropGrowthMonitoringOutput, 'spokenAlertAudio'> = {
      status: 'early stress',
      diagnosis:
        'The crop shows early signs of nitrogen deficiency, indicated by yellowing leaves at the base. This could be exacerbated by the recent hot, dry weather.',
      riskAreas: [
        'Lower leaves showing chlorosis (yellowing).',
        'Stunted growth compared to healthy plants.',
      ],
      remedies: [
        'Apply a foliar spray rich in nitrogen.',
        'Consider organic compost application around the base of the plants.',
      ],
      preventiveMeasures: [
        'Ensure balanced fertilization next season.',
        'Monitor soil moisture levels more frequently during dry spells.',
      ],
      weatherSummary: input.weatherData,
    };
    return dummyOutput;
  }
);

// Tool for text-to-speech conversion using Hugging Face (via Cloud Function proxy)
const textToSpeechHuggingFace = ai.defineTool(
  {
    name: 'textToSpeechHuggingFace',
    description:
      'Converts a given text into natural spoken audio using a Hugging Face text-to-speech model.',
    inputSchema: z
      .string()
      .describe('The text to be converted into speech.'),
    outputSchema: z
      .string()
      .describe('Base64 encoded audio data URI (e.g., data:audio/wav;base64,...)'),
  },
  async (textToSpeak) => {
    // Similar to the diagnosis tool, this would call a Firebase Cloud Function
    // which then calls the Hugging Face TTS Inference API.

    console.log('Calling Hugging Face proxy for TTS with text:', textToSpeak.substring(0, 50) + '...');

    // Simulate a delay for the TTS processing
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Dummy audio data URI. In a real scenario, this would be the actual
    // base64 encoded audio from the TTS model.
    const dummyAudioDataUri =
      'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARJxAAABAAABAAARTgQAAAEAUmFjdGEEAAAAIHRlc3QgYXVkaW8gb2YgdGhlIGRpYWdub3Npcy4'; // A very short, dummy WAV

    return dummyAudioDataUri;
  }
);


export async function cropGrowthMonitoring(
  input: CropGrowthMonitoringInput
):
Promise<CropGrowthMonitoringOutput> {
  return cropGrowthMonitoringFlow(input);
}

const cropGrowthMonitoringFlow = ai.defineFlow(
  {
    name: 'cropGrowthMonitoringFlow',
    inputSchema: CropGrowthMonitoringInputSchema,
    outputSchema: CropGrowthMonitoringOutputSchema,
  },
  async (input) => {
    // 1. Call the Hugging Face-backed diagnosis tool
    const diagnosisResult = await diagnoseCropWithHuggingFace(input);

    // 2. Prepare the text for the spoken alert based on the diagnosis
    const speechText = `Crop Status: ${diagnosisResult.status}. Diagnosis: ${
      diagnosisResult.diagnosis
    } Risk Areas: ${diagnosisResult.riskAreas.join(
      ', '
    )}. Suggested Remedies: ${diagnosisResult.remedies.join(
      ', '
    )}. Preventive Measures: ${diagnosisResult.preventiveMeasures.join(
      ', '
    )}. Current Weather: ${diagnosisResult.weatherSummary}.`;

    // 3. Call the Hugging Face-backed text-to-speech tool
    const spokenAlertAudio = await textToSpeechHuggingFace(speechText);

    // 4. Combine all results into the final output
    return {
      ...diagnosisResult,
      spokenAlertAudio: spokenAlertAudio,
    };
  }
);
