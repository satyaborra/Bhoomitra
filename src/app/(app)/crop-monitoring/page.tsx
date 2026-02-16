'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Sparkles, Upload } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getCropGrowthMonitoring } from '@/app/actions';
import type { CropGrowthMonitoringOutput } from '@/ai/flows/crop-growth-monitoring';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { AudioPlayer } from '@/components/audio-player';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/components/language-provider';

export default function CropMonitoringPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [voiceQuery, setVoiceQuery] = useState('');
  const [weatherData, setWeatherData] = useState('Sunny, 28°C, light breeze');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<CropGrowthMonitoringOutput | null>(null);
  const { toast } = useToast();
  const { language } = useLanguage();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !previewUrl) {
      toast({
        variant: 'destructive',
        title: 'Missing Image',
        description: 'Please upload a daily photo of the crop.',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);

    const response = await getCropGrowthMonitoring({
      photoDataUri: previewUrl,
      voiceQuery,
      weatherData,
      primaryCrop: 'Wheat',
      languageCode: language,
    });

    if (response.error) {
      toast({
        variant: 'destructive',
        title: 'Monitoring Failed',
        description: response.error,
      });
    } else if (response.data) {
      setResult(response.data);
    }
    setIsLoading(false);
  };
  
  const placeholder = PlaceHolderImages.find(p => p.id === 'crop-upload-placeholder');

  const getStatusColor = (status: string) => {
    if (status.toLowerCase().includes('healthy')) return 'bg-green-500';
    if (status.toLowerCase().includes('stress')) return 'bg-yellow-500';
    if (status.toLowerCase().includes('diseased')) return 'bg-red-500';
    return 'bg-gray-500';
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Daily Crop Monitoring</CardTitle>
            <CardDescription>
              Upload a daily photo to track growth and get AI alerts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="crop-photo">Today's Crop Photo</Label>
               <div className="relative flex justify-center items-center border-2 border-dashed border-muted-foreground/50 rounded-lg p-4 h-64 bg-card">
                {previewUrl ? (
                  <Image
                    src={previewUrl}
                    alt="Crop preview"
                    fill
                    className="object-contain rounded-md"
                  />
                ) : placeholder && (
                  <Image
                    src={placeholder.imageUrl}
                    alt="Placeholder"
                    fill
                    className="object-cover rounded-md opacity-20"
                    data-ai-hint={placeholder.imageHint}
                  />
                )}
                <div className="absolute flex flex-col items-center text-center text-muted-foreground z-10 p-4 rounded-lg bg-background/80 pointer-events-none">
                  <Upload className="h-8 w-8 mb-2" />
                  <p className="text-sm">{ file ? file.name : 'Click to upload or drag and drop'}</p>
                </div>
                 <Input
                  id="crop-photo"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                  required
                />
              </div>
            </div>
             <div className="space-y-2">
              <Label htmlFor="weather">Weather Today</Label>
              <Input
                id="weather"
                placeholder="e.g., Sunny, 28°C"
                value={weatherData}
                onChange={(e) => setWeatherData(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="voice-query">Voice Query (Optional)</Label>
              <Textarea
                id="voice-query"
                placeholder="e.g., 'Noticed some wilting on the lower leaves today...'"
                value={voiceQuery}
                onChange={(e) => setVoiceQuery(e.target.value)}
                rows={2}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Day's Growth...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Monitor Crop
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>AI Growth Report</CardTitle>
          <CardDescription>
            Today's analysis from your AI Farm Ally.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-muted-foreground">Generating daily report...</p>
            </div>
          )}
          {result && (
            <div className="space-y-4">
               <div className="space-y-2">
                <h4 className="font-semibold">Overall Status</h4>
                <div className="flex items-center gap-2">
                  <div className={cn("h-3 w-3 rounded-full", getStatusColor(result.status))}></div>
                  <span className="capitalize font-medium">{result.status}</span>
                </div>
              </div>
               <div className="space-y-2">
                <h4 className="font-semibold">Diagnosis</h4>
                <p className="text-sm text-muted-foreground">{result.diagnosis}</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold">Risk Areas</h4>
                <div className="flex flex-wrap gap-2">
                    {result.riskAreas.map((area, index) => <Badge key={index} variant="destructive">{area}</Badge>)}
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold">Suggested Remedies</h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                    {result.remedies.map((remedy, index) => <li key={index}>{remedy}</li>)}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold">Spoken Alert</h4>
                <AudioPlayer src={result.spokenAlertAudio} autoPlay />
              </div>
            </div>
          )}
          {!isLoading && !result && (
             <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
              <Sparkles className="h-12 w-12 mb-4 text-primary/50" />
              <p>Your daily monitoring report will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
