import { config } from 'dotenv';
config();

import '@/ai/flows/crop-disease-diagnosis.ts';
import '@/ai/flows/crop-growth-monitoring.ts';
import '@/ai/flows/market-price-prediction.ts';
import '@/ai/flows/soil-health-analysis-flow.ts';
import '@/ai/flows/voice-interaction.ts';