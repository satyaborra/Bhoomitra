'use server';
/**
 * @fileOverview This file implements a Genkit flow for market price prediction and guidance.
 * It provides "sell vs. hold" advice for crops based on market data and generates spoken explanations.
 *
 * - predictMarketPrice - A function that handles the market price prediction and guidance process.
 * - MarketPricePredictionInput - The input type for the predictMarketPrice function.
 * - MarketPricePredictionOutput - The return type for the predictMarketPrice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import wav from 'wav';

// Note regarding Hugging Face: The user requested Hugging Face APIs for all AI features. However,
// the provided Genkit Usage Instructions explicitly state to use Genkit with the `googleAI` plugin
// and to exclusively use Genkit for GenAI related code. Therefore, this implementation
// uses Google's GenAI models via Genkit, as per the overriding instructions.

const MarketPricePredictionInputSchema = z.object({
  cropType: z.string().describe('The type of crop (e.g., "Wheat", "Rice", "Cotton").'),
  region: z.string().describe('The region for which to get market prices (e.g., "Maharashtra", "Punjab").'),
  currentMarketPrice: z.number().describe('The current market price of the crop in the specified region.').optional(),
  historicalPriceData: z.string().describe('Historical market price data or trend description for context.').optional()
});
export type MarketPricePredictionInput = z.infer<typeof MarketPricePredictionInputSchema>;

const MarketPricePredictionOutputSchema = z.object({
  marketPrice: z.number().describe('The current market price of the crop.'),
  advice: z.enum(['sell', 'hold']).describe('AI-generated advice: "sell" or "hold" the crop.'),
  reasoning: z.string().describe('Detailed reasoning for the AI-generated advice.'),
  spokenAdviceAudio: z.string().describe('Base64 encoded WAV audio data URI of the spoken advice and reasoning.')
});
export type MarketPricePredictionOutput = z.infer<typeof MarketPricePredictionOutputSchema>;

// Helper function to convert PCM audio buffer to WAV format (copied from Genkit TTS example)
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
      bitDepth: sampleWidth * 8
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const marketPredictionPrompt = ai.definePrompt({
  name: 'marketPredictionPrompt',
  input: {schema: MarketPricePredictionInputSchema},
  output: {schema: MarketPricePredictionOutputSchema.pick({advice: true, reasoning: true})},
  prompt: `You are an expert agricultural market analyst providing advice to farmers.\nGiven the following information, provide clear "sell" or "hold" advice for the farmer's crop and explain your reasoning.\n\nCrop Type: {{{cropType}}}\nRegion: {{{region}}}\nCurrent Market Price: {{{currentMarketPrice}}}\nHistorical Price Data/Trends: {{{historicalPriceData}}}\n\nBased on this, what is your advice ("sell" or "hold") and why? Provide detailed reasoning that a farmer can understand.\n`
});

export async function predictMarketPrice(input: MarketPricePredictionInput): Promise<MarketPricePredictionOutput> {
  return marketPricePredictionFlow(input);
}

const marketPricePredictionFlow = ai.defineFlow(
  {
    name: 'marketPricePredictionFlow',
    inputSchema: MarketPricePredictionInputSchema,
    outputSchema: MarketPricePredictionOutputSchema
  },
  async (input) => {
    // 1. Get market advice and reasoning from the AI model
    const { output } = await marketPredictionPrompt(input);

    if (!output) {
      throw new Error('Failed to get market prediction advice from AI.');
    }

    const { advice, reasoning } = output;

    // 2. Generate spoken audio for the advice and reasoning
    const currentPriceText = input.currentMarketPrice !== undefined ? input.currentMarketPrice.toString() : 'not available';
    const ttsPromptText = `Here is your market advice for ${input.cropType} in ${input.region}. The current price is ${currentPriceText}. My advice is to ${advice}. Here is the reasoning: ${reasoning}`;

    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' }
          }
        }
      },
      prompt: ttsPromptText
    });

    if (!media) {
      throw new Error('No audio media returned from TTS model.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    // 3. Convert PCM audio to WAV format
    const spokenAdviceAudio = 'data:audio/wav;base64,' + (await toWav(audioBuffer));

    return {
      marketPrice: input.currentMarketPrice || 0,
      advice,
      reasoning,
      spokenAdviceAudio
    };
  }
);
