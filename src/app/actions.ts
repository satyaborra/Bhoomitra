'use server';

import {
  cropDiseaseDiagnosis,
  type CropDiseaseDiagnosisInput,
} from '@/ai/flows/crop-disease-diagnosis';
import {
  cropGrowthMonitoring,
  type CropGrowthMonitoringInput,
} from '@/ai/flows/crop-growth-monitoring';
import {
  marketPricePrediction,
  type MarketPricePredictionInput,
} from '@/ai/flows/market-price-prediction';
import {
  soilHealthAnalysis,
  type SoilHealthAnalysisInput,
} from '@/ai/flows/soil-health-analysis-flow';
import {
  voiceInteraction,
  type VoiceInteractionInput,
  huggingFaceTextToSpeechTool,
} from '@/ai/flows/voice-interaction';

// A generic error handler for AI flows
async function handleFlow<TInput, TOutput>(
  flow: (input: TInput) => Promise<TOutput>,
  input: TInput,
  flowName: string
): Promise<{ data?: TOutput; error?: string }> {
  try {
    const data = await flow(input);
    return { data };
  } catch (e) {
    console.error(`Error in ${flowName} flow:`, e);
    const message = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `AI analysis failed: ${message}` };
  }
}

export async function getCropDiagnosis(input: CropDiseaseDiagnosisInput) {
  return handleFlow(cropDiseaseDiagnosis, input, 'Crop Disease Diagnosis');
}

export async function getSoilHealthAnalysis(input: SoilHealthAnalysisInput) {
  return handleFlow(soilHealthAnalysis, input, 'Soil Health Analysis');
}

export async function getMarketPrediction(input: MarketPricePredictionInput) {
  return handleFlow(marketPricePrediction, input, 'Market Price Prediction');
}

export async function getCropGrowthMonitoring(
  input: CropGrowthMonitoringInput
) {
  return handleFlow(cropGrowthMonitoring, input, 'Crop Growth Monitoring');
}

export async function getVoiceResponse(input: VoiceInteractionInput) {
  return handleFlow(voiceInteraction, input, 'Voice Interaction');
}

export async function getTextToSpeech(text: string, languageCode: string) {
  try {
    const audioDataUri = await huggingFaceTextToSpeechTool({ text, languageCode });
    return { data: audioDataUri };
  } catch (e) {
    console.error(`Error in getTextToSpeech:`, e);
    const message = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { error: `TTS failed: ${message}` };
  }
}
