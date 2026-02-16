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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Sparkles, Upload } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getSoilHealthAnalysis } from '@/app/actions';
import type { SoilHealthAnalysisOutput } from '@/ai/flows/soil-health-analysis-flow';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { AudioPlayer } from '@/components/audio-player';
import { useLanguage } from '@/components/language-provider';

export default function SoilHealthPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SoilHealthAnalysisOutput | null>(
    null
  );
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
    if (!file && !description) {
      toast({
        variant: 'destructive',
        title: 'Missing Input',
        description: 'Please upload a photo or provide a description of the soil.',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);

    const response = await getSoilHealthAnalysis({
      soilPhotoDataUri: previewUrl ?? undefined,
      description: description,
      languageCode: language,
    });

    if (response.error) {
       toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: response.error,
      });
    } else if (response.data) {
      setResult(response.data);
    }
    setIsLoading(false);
  };

  const placeholder = PlaceHolderImages.find(p => p.id === 'soil-upload-placeholder');

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Soil Health Analysis</CardTitle>
            <CardDescription>
              Upload a soil photo or describe its condition for an AI analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="soil-photo">Soil Photo (Optional)</Label>
               <div className="relative flex justify-center items-center border-2 border-dashed border-muted-foreground/50 rounded-lg p-4 h-64 bg-card">
                {previewUrl ? (
                  <Image
                    src={previewUrl}
                    alt="Soil preview"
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
                  id="soil-photo"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Voice/Text Description</Label>
              <Textarea
                id="description"
                placeholder="e.g., 'The soil is light brown, dry, and crumbly. My crops are not growing well...'"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Analyze Soil Health
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Analysis Results</CardTitle>
          <CardDescription>
            Nutrient deficiencies and organic solutions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-muted-foreground">
                Our AI is analyzing your soil...
              </p>
            </div>
          )}
          {result && (
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold">Nutrient Deficiencies</h4>
                {result.deficiencies && result.deficiencies.length > 0 && result.deficiencies[0] !== "None identified" ? (
                  <div className="flex flex-wrap gap-2">
                    {result.deficiencies.map((def, index) => (
                      <Badge key={index} variant="secondary">
                        {def}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No specific deficiencies identified. Soil appears healthy.</p>
                )}
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold">Organic Solutions</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-line">{result.solutions}</p>
              </div>

              {result.spokenSolutionsAudio && (
                 <div className="space-y-2">
                  <h4 className="font-semibold">Listen to Solutions</h4>
                  <AudioPlayer src={result.spokenSolutionsAudio} autoPlay />
                </div>
              )}
            </div>
          )}
          {!isLoading && !result && (
            <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
              <Sparkles className="h-12 w-12 mb-4 text-primary/50" />
              <p>Your soil analysis results will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
