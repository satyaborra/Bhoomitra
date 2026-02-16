'use server';
/**
 * @fileOverview A soil health analysis AI agent.
 *
 * - soilHealthAnalysis - A function that handles the soil health analysis process.
 * - SoilHealthAnalysisInput - The input type for the soilHealthAnalysis function.
 * - SoilHealthAnalysisOutput - The return type for the soilHealthAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SoilHealthAnalysisInputSchema = z.object({
  description: z.string().optional().describe('A description of the soil condition, symptoms, or any voice input about the soil health.'),
  soilPhotoDataUri: z
    .string()
    .optional()
    .describe(
      "An optional photo of the soil, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SoilHealthAnalysisInput = z.infer<typeof SoilHealthAnalysisInputSchema>;

const SoilHealthAnalysisOutputSchema = z.object({
  deficiencies: z.array(z.string()).describe('List of identified nutrient deficiencies in the soil.'),
  solutions: z.string().describe('Detailed organic and local solutions to address the identified deficiencies and improve soil health.'),
  spokenSolutionsAudio: z.string().describe('Base64 encoded WAV audio data URI of the spoken solutions.'),
});
export type SoilHealthAnalysisOutput = z.infer<typeof SoilHealthAnalysisOutputSchema>;

/**
 * Genkit Tool to simulate soil health analysis using Hugging Face models via a Cloud Function proxy.
 * This tool analyzes soil input (description and/or photo) to detect nutrient deficiencies
 * and suggest organic, local solutions.
 */
const diagnoseSoilWithHuggingFace = ai.defineTool(
  {
    name: 'diagnoseSoilWithHuggingFace',
    description: 'Uses a Hugging Face model via a Firebase Cloud Function to analyze soil health, detect nutrient deficiencies, and suggest organic and local solutions.',
    inputSchema: SoilHealthAnalysisInputSchema,
    outputSchema: z.object({
      deficiencies: z.array(z.string()).describe('List of identified nutrient deficiencies in the soil.'),
      solutions: z.string().describe('Detailed organic and local solutions to address the identified deficiencies and improve soil health.'),
    }),
  },
  async (input) => {
    console.log('Simulating call to Hugging Face via Cloud Function for soil health diagnosis:', input);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate network delay and AI processing

    let detectedDeficiencies: string[] = [];
    let suggestedSolutions: string = '';

    const lowerDescription = input.description?.toLowerCase() || '';

    if (lowerDescription.includes("yellow leaves") || lowerDescription.includes("pale plants")) {
      detectedDeficiencies.push("Nitrogen (N)");
      suggestedSolutions += "Apply nitrogen-rich organic fertilizers like well-rotted manure, compost, or blood meal. Consider planting nitrogen-fixing cover crops. ";
    }
    if (lowerDescription.includes("purple leaves") || lowerDescription.includes("stunted growth")) {
      detectedDeficiencies.push("Phosphorus (P)");
      suggestedSolutions += "Incorporate bone meal, rock phosphate, or compost into the soil. Ensure soil pH is appropriate for phosphorus availability. ";
    }
    if (lowerDescription.includes("leaf margin yellowing") || lowerDescription.includes("browning edges")) {
      detectedDeficiencies.push("Potassium (K)");
      suggestedSolutions += "Add wood ash (in moderation), greensand, or kelp meal to enrich potassium. ";
    }
    if (lowerDescription.includes("sandy") || lowerDescription.includes("quick drainage")) {
      detectedDeficiencies.push("Organic Matter");
      suggestedSolutions += "Improve soil structure and water retention by regularly adding compost, mulches, and other organic materials. ";
    }
    if (lowerDescription.includes("clay") || lowerDescription.includes("waterlogged")) {
      detectedDeficiencies.push("Aeration & Drainage");
      suggestedSolutions += "Improve soil aeration and drainage by incorporating gypsum, sand (in sandy clay), or ample organic matter. Avoid compaction. ";
    }
    if (input.soilPhotoDataUri) {
      // Simulate more detailed visual analysis based on photo presence
      if (detectedDeficiencies.length === 0) { // If no text-based deficiencies were found, assume healthy or visual cues for minor issues
        detectedDeficiencies.push("Minor Iron (Fe)");
        suggestedSolutions += "The photo suggests slight iron deficiency, common in alkaline soils. Apply chelated iron or use a foliar spray with iron. ";
      }
    }

    if (detectedDeficiencies.length === 0) {
      detectedDeficiencies.push("None identified");
      suggestedSolutions = "The soil appears healthy based on the provided information. Continue with regular organic practices like composting and crop rotation to maintain its vitality.";
    } else if (suggestedSolutions.trim() === '') { // Fallback if deficiencies detected but no specific solutions generated
        suggestedSolutions = "To address these deficiencies, focus on incorporating locally available organic amendments. A balanced organic compost can significantly improve overall soil fertility.";
    }

    return {
      deficiencies: detectedDeficiencies,
      solutions: suggestedSolutions.trim(),
    };
  }
);

/**
 * Genkit Tool to perform Text-to-Speech using Hugging Face models.
 * This tool conceptually calls a Firebase Cloud Function that proxies to Hugging Face TTS API.
 * (Copied from src/ai/flows/voice-interaction.ts for consistency with Hugging Face proxy pattern)
 */
const huggingFaceTextToSpeechTool = ai.defineTool(
  {
    name: 'huggingFaceTextToSpeech',
    description:
      'Converts text to speech audio data (in a specific language) using Hugging Face TTS models via a Firebase Cloud Function proxy.',
    inputSchema: z.object({
      text: z.string().describe('The text to convert to speech.'),
      // The original `voice-interaction.ts` had languageCode. For this flow, we assume English for simplicity for now,
      // but in a real app, this would be passed.
      languageCode: z.string().optional().describe('ISO 639-1 language code (e.g., "en", "hi").'),
    }),
    outputSchema: z
      .string()
      .describe(
        'The generated audio as a data URI (data:audio/wav;base64,<data>).'
      ),
  },
  async (input) => {
    console.log(
      `Calling Hugging Face TTS for language: ${input.languageCode || 'default'} with text: "${input.text.substring(0, 50)}..."`
    );
    // Placeholder for actual Hugging Face TTS API call via Cloud Function.
    // Returns a dummy base64 encoded string representing a short WAV file.
    // This is a minimal valid WAV header + some silent audio data.
    const dummyWavBase64 =
      'data:audio/wav;base64,UklGRiX/AQBXQVZFZm10IBIAAAABAAEARKwAAEWsAAwFAAEACABkYXRhAAAAAA=='; // A very short, silent WAV
    return dummyWavBase64;
  }
);

export async function soilHealthAnalysis(input: SoilHealthAnalysisInput): Promise<SoilHealthAnalysisOutput> {
  return soilHealthAnalysisFlow(input);
}

const soilHealthAnalysisFlow = ai.defineFlow(
  {
    name: 'soilHealthAnalysisFlow',
    inputSchema: SoilHealthAnalysisInputSchema,
    outputSchema: SoilHealthAnalysisOutputSchema,
  },
  async input => {
    if (!input.description && !input.soilPhotoDataUri) {
        throw new Error("Either 'description' or 'soilPhotoDataUri' must be provided.");
    }

    // 1. Diagnose soil health using the Hugging Face proxy tool
    const { deficiencies, solutions } = await diagnoseSoilWithHuggingFace(input);

    // 2. Convert the suggested solutions text to speech using the Hugging Face TTS tool
    const spokenSolutionsAudio = await huggingFaceTextToSpeechTool({ text: solutions });

    // 3. Return the combined output
    return {
      deficiencies,
      solutions,
      spokenSolutionsAudio,
    };
  }
);
