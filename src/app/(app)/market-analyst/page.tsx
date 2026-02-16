'use client';

import { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  marketData,
  historicalMarketData,
  type Region,
} from '@/lib/data';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { getMarketPrediction } from '@/app/actions';
import { type MarketPricePredictionOutput } from '@/ai/flows/market-price-prediction';
import { AudioPlayer } from '@/components/audio-player';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/components/language-provider';

const chartConfig = {
  price: {
    label: 'Price',
  },
  Wheat: {
    label: 'Wheat',
    color: 'hsl(var(--chart-1))',
  },
  Rice: {
    label: 'Rice',
    color: 'hsl(var(--chart-2))',
  },
} satisfies ChartConfig;

export default function MarketAnalystPage() {
  const [selectedRegion, setSelectedRegion] =
    useState<Region>('Maharashtra');
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] =
    useState<MarketPricePredictionOutput | null>(null);
  const { toast } = useToast();
  const { language } = useLanguage();

  const currentMarketData = useMemo(
    () => marketData[selectedRegion],
    [selectedRegion]
  );

  const handleGetAdvice = async (crop: string, price: number) => {
    setIsLoading(true);
    setPrediction(null);
    const response = await getMarketPrediction({
      cropType: crop,
      region: selectedRegion,
      currentMarketPrice: price,
      historicalPriceData:
        'Prices have been steadily increasing over the past few months.',
      languageCode: language,
    });

    if (response.error) {
      toast({
        variant: 'destructive',
        title: 'Prediction Failed',
        description: response.error,
      });
    } else if (response.data) {
      setPrediction(response.data);
    }
    setIsLoading(false);
  };

  const TrendIcon = ({ trend }: { trend: 'up' | 'down' | 'stable' }) => {
    if (trend === 'up')
      return <ArrowUp className="h-4 w-4 text-green-500" />;
    if (trend === 'down')
      return <ArrowDown className="h-4 w-4 text-red-500" />;
    return <ArrowRight className="h-4 w-4 text-gray-500" />;
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Market Analyst</CardTitle>
          <CardDescription>
            Real-time Mandi prices and AI-powered advice.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <label htmlFor="region-select">Select Region:</label>
            <Select
              value={selectedRegion}
              onValueChange={(value) => setSelectedRegion(value as Region)}
            >
              <SelectTrigger className="w-[180px]" id="region-select">
                <SelectValue placeholder="Select a region" />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(marketData).map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Prices in {selectedRegion}</CardTitle>
            <CardDescription>
              Current prices per quintal. Click a crop for AI advice.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Crop</TableHead>
                  <TableHead className="text-right">Price (₹)</TableHead>
                  <TableHead className="text-center">Trend</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(currentMarketData).map(
                  ([crop, { price, trend }]) => (
                    <TableRow
                      key={crop}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleGetAdvice(crop, price)}
                    >
                      <TableCell className="font-medium">{crop}</TableCell>
                      <TableCell className="text-right font-mono">
                        {price.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="flex justify-center items-center gap-1">
                        <TrendIcon trend={trend} />
                        <span className="capitalize">{trend}</span>
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Sell/Hold Advice</CardTitle>
            <CardDescription>
              Our AI's recommendation for your selected crop.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            {isLoading && (
              <div className="flex flex-col items-center justify-center h-48 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-muted-foreground">Generating advice...</p>
              </div>
            )}
            {prediction && (
              <div className="w-full space-y-4 text-center">
                <div
                  className={cn(
                    'text-5xl font-bold uppercase tracking-widest',
                    prediction.advice === 'sell'
                      ? 'text-green-500'
                      : 'text-amber-500'
                  )}
                >
                  {prediction.advice}
                </div>
                <p className="text-muted-foreground">{prediction.reasoning}</p>
                <AudioPlayer src={prediction.spokenAdviceAudio} autoPlay />
              </div>
            )}
            {!isLoading && !prediction && (
              <div className="flex flex-col items-center justify-center h-48 text-center text-muted-foreground">
                <Sparkles className="h-12 w-12 mb-4 text-primary/50" />
                <p>Select a crop to get personalized advice.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historical Price Trends</CardTitle>
          <CardDescription>
            Price trends for major crops over the last 6 months.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart
              accessibilityLayer
              data={historicalMarketData}
              margin={{ top: 20 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="name"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                tickFormatter={(value) => `₹${value / 1000}k`}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="Wheat" fill="var(--color-Wheat)" radius={4} />
              <Bar dataKey="Rice" fill="var(--color-Rice)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
