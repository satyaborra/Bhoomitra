'use server';
/**
 * @fileOverview This file implements the voice interaction flow for Project Kisan.
 * It handles multilingual speech-to-text conversion, AI reasoning for generating
 * responses, and text-to-speech conversion using Google AI models.
 *
 * - voiceInteraction - The main function to handle voice input and return spoken responses.
 * - VoiceInteractionInput - The input type for the voiceInteraction function.
 * - VoiceInteractionOutput - The return type for the voiceInteraction function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'genkit';
import * as wav from 'wav';

// Input schema for the voice interaction flow.
const VoiceInteractionInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "The user's spoken input as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  languageCode: z
    .enum(['en', 'hi', 'ta', 'te', 'kn'])
    .describe(
      "The language code for the user's spoken input and desired response (e.g., 'en' for English, 'hi' for Hindi, 'ta' for Tamil, 'te' for Telugu, 'kn' for Kannada)."
    ),
});
export type VoiceInteractionInput = z.infer<typeof VoiceInteractionInputSchema>;

// Output schema for the voice interaction flow.
const VoiceInteractionOutputSchema = z.object({
  audioResponseUri: z
    .string()
    .describe(
      "The AI's spoken response as a data URI (e.g., 'data:audio/wav;base64,<data>')."
    ),
  textResponse: z
    .string()
    .describe("The AI's textual response, derived from the voice input."),
});
export type VoiceInteractionOutput = z.infer<
  typeof VoiceInteractionOutputSchema
>;

/**
 * Genkit Tool to perform Speech-to-Text using Hugging Face models.
 * This tool conceptually calls a Firebase Cloud Function that proxies to Hugging Face ASR API.
 */
const huggingFaceSpeechToTextTool = ai.defineTool(
  {
    name: 'huggingFaceSpeechToText',
    description:
      'Converts speech audio data (in a specific language) to text using Hugging Face ASR models via a Firebase Cloud Function proxy.',
    inputSchema: z.object({
      audioDataUri: z
        .string()
        .describe(
          "Audio input as a data URI (data:<mimetype>;base64,<encoded_data>)."
        ),
      languageCode: z.string().describe('ISO 639-1 language code (e.g., "en", "hi").'),
    }),
    outputSchema: z.string().describe('The transcribed text.'),
  },
  async (input) => {
    // In a real implementation, this would make an HTTP call to a Firebase Cloud Function.
    // The Cloud Function would then securely call the Hugging Face ASR API,
    // handle the audio data, and return the transcribed text.
    console.log(
      `Calling Hugging Face STT for language: ${input.languageCode} with audio: ${input.audioDataUri.substring(0, 50)}...`
    );
    // Placeholder for actual Hugging Face STT API call via Cloud Function
    // Example languages: 'en', 'hi', 'ta', 'te', 'kn'
    if (input.languageCode === 'en') {
      return 'Hello, how can I help you today?';
    } else if (input.languageCode === 'hi') {
      return 'नमस्ते, मैं आपकी कैसे मदद कर सकता हूँ?'; // Namaste, main aapki kaise madad kar sakta hoon?
    } else if (input.languageCode === 'ta') {
      return 'வணக்கம், நான் உங்களுக்கு எப்படி உதவ முடியும்?'; // Vanakkam, naan ungalukku eppadi uthava mudiyum?
    } else if (input.languageCode === 'te') {
      return 'నమస్కారం, నేను మీకు ఎలా సహాయపడగలను?'; // Namaskaram, nenu meeku ela sahayapada galanu?
    } else if (input.languageCode === 'kn') {
      return 'ನಮಸ್ಕಾರ, ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?'; // Namaskara, nanu nimge hege sahaya madabahudu?
    }
    return 'Transcribed text placeholder.';
  }
);

/**
 * Genkit Tool to perform Text Generation (AI reasoning) using Hugging Face models.
 * This tool conceptually calls a Firebase Cloud Function that proxies to Hugging Face LLM API.
 */
const huggingFaceTextGenerationTool = ai.defineTool(
  {
    name: 'huggingFaceTextGeneration',
    description:
      'Generates a textual response based on input text using Hugging Face LLM models via a Firebase Cloud Function proxy.',
    inputSchema: z.object({
      inputText: z.string().describe('The input text for the LLM.'),
      languageCode: z.string().describe('The desired response language.'),
    }),
    outputSchema: z.string().describe('The generated text response.'),
  },
  async (input) => {
    // In a real implementation, this would make an HTTP call to a Firebase Cloud Function.
    // The Cloud Function would then securely call the Hugging Face LLM API
    // and return the generated text response.
    console.log(
      `Calling Hugging Face Text Generation for language: ${input.languageCode} with text: "${input.inputText}"`
    );
    // Placeholder for actual Hugging Face LLM API call via Cloud Function.
    // This simple logic simulates a response based on the input text.
    let responseText = `You said "${input.inputText}". As your AI Farm Ally, I am here to assist you.`;
    if (input.languageCode === 'hi') {
      responseText = `आपने कहा "${input.inputText}"। आपके एआई फार्म सहयोगी के रूप में, मैं आपकी सहायता के लिए यहाँ हूँ।`;
    } else if (input.languageCode === 'ta') {
      responseText = `நீங்கள் "${input.inputText}" என்று கூறினீர்கள். உங்கள் AI விவசாய கூட்டாளியாக, நான் உங்களுக்கு உதவ இங்கு இருக்கிறேன்.`;
    } else if (input.languageCode === 'te') {
      responseText = `మీరు "${input.inputText}" అని అన్నారు. మీ AI ఫార్మ్ మిత్రుడిగా, నేను మీకు సహాయం చేయడానికి ఇక్కడ ఉన్నాను.`;
    } else if (input.languageCode === 'kn') {
      responseText = `ನೀವು "${input.inputText}" ಎಂದು ಹೇಳಿದ್ದೀರಿ. ನಿಮ್ಮ AI ಫಾರ್ಮ್ ಮಿತ್ರನಾಗಿ, ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ಇಲ್ಲಿದ್ದೇನೆ.`;
    }

    return responseText;
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', (d: Buffer) => {
      bufs.push(d);
    });
    writer.on('end', () => {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const languageToVoice: Record<string, string> = {
    en: 'Algenib',
    hi: 'Achernar',
    ta: 'Canopus',
    te: 'Deneb',
    kn: 'Elnath',
};

/**
 * Genkit Tool to perform Text-to-Speech using Google AI.
 */
export const huggingFaceTextToSpeechTool = ai.defineTool(
  {
    name: 'huggingFaceTextToSpeech',
    description:
      'Converts text to speech audio data (in a specific language) using Google AI TTS models.',
    inputSchema: z.object({
      text: z.string().describe('The text to convert to speech.'),
      languageCode: z.string().describe('ISO 639-1 language code (e.g., "en", "hi").'),
    }),
    outputSchema: z
      .string()
      .describe(
        'The generated audio as a data URI (data:audio/wav;base64,<data>).'
      ),
  },
  async (input) => {
    const { media } = await ai.generate({
        model: googleAI.model('gemini-2.5-flash-preview-tts'),
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: languageToVoice[input.languageCode] || 'Algenib' },
            },
          },
        },
        prompt: input.text,
      });
  
      if (!media) {
        throw new Error('Text-to-speech generation failed to return media.');
      }
      
      const pcmDataBuffer = Buffer.from(
        media.url.substring(media.url.indexOf(',') + 1),
        'base64'
      );
      
      const wavBase64 = await toWav(pcmDataBuffer);
      
      return `data:audio/wav;base64,${wavBase64}`;
  }
);

/**
 * Genkit flow for handling multilingual voice interactions.
 * It orchestrates Speech-to-Text, AI reasoning, and Text-to-Speech
 * using a mix of mocked and real AI tools.
 */
const voiceInteractionFlow = ai.defineFlow(
  {
    name: 'voiceInteractionFlow',
    inputSchema: VoiceInteractionInputSchema,
    outputSchema: VoiceInteractionOutputSchema,
  },
  async (input) => {
    // Step 1: Convert spoken audio to text using Hugging Face STT tool.
    const transcribedText = await huggingFaceSpeechToTextTool({
      audioDataUri: input.audioDataUri,
      languageCode: input.languageCode,
    });
    console.log('Transcribed Text:', transcribedText);

    // Step 2: Generate an AI response based on the transcribed text using Hugging Face LLM tool.
    const aiResponseText = await huggingFaceTextGenerationTool({
      inputText: transcribedText,
      languageCode: input.languageCode,
    });
    console.log('AI Response Text:', aiResponseText);

    // Step 3: Convert the AI's textual response back to speech using the TTS tool.
    const audioResponseUri = await huggingFaceTextToSpeechTool({
      text: aiResponseText,
      languageCode: input.languageCode,
    });
    console.log('Audio Response URI:', audioResponseUri.substring(0, 50), '...');

    return {
      audioResponseUri,
      textResponse: aiResponseText,
    };
  }
);

/**
 * Handles multilingual voice interaction, converting user's speech to text,
 * processing it with an AI model, and converting the AI's response back to speech.
 *
 * @param input - Contains the user's spoken audio as a data URI and their preferred language code.
 * @returns An object containing the AI's spoken response as a data URI and its textual equivalent.
 */
export async function voiceInteraction(
  input: VoiceInteractionInput
): Promise<VoiceInteractionOutput> {
  return voiceInteractionFlow(input);
}
