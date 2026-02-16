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
import { getCropDiagnosis } from '@/app/actions';
import type { CropDiseaseDiagnosisOutput } from '@/ai/flows/crop-disease-diagnosis';
import { AudioPlayer } from '@/components/audio-player';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/components/language-provider';

export default function CropDoctorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<CropDiseaseDiagnosisOutput | null>(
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
    if (!file || !previewUrl) {
      toast({
        variant: 'destructive',
        title: 'Missing Image',
        description: 'Please upload a photo of the crop.',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);

    const response = await getCropDiagnosis({
      photoDataUri: previewUrl,
      voiceDescriptionText: description,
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
  
  const placeholder = PlaceHolderImages.find(p => p.id === 'crop-upload-placeholder');

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Crop Doctor</CardTitle>
            <CardDescription>
              Upload a photo of the affected crop and describe the issue.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="crop-photo">Crop Photo</Label>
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
              <Label htmlFor="description">Voice Description (Transcribed)</Label>
              <Textarea
                id="description"
                placeholder="e.g., 'The leaves are turning yellow and have brown spots...'"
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
                  Get Diagnosis
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI Diagnosis</CardTitle>
          <CardDescription>
            Here are the results from your AI Farm Ally.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-muted-foreground">
                Our AI is analyzing your crop...
              </p>
            </div>
          )}
          {result && (
            <div className="space-y-4">
              <Alert>
                <AlertTitle className="font-bold">Diagnosis</AlertTitle>
                <AlertDescription>{result.diagnosis}</AlertDescription>
              </Alert>

              <Alert variant="default">
                <AlertTitle className="font-bold">Suggested Remedies</AlertTitle>
                <AlertDescription>{result.remedies}</AlertDescription>
              </Alert>

              {result.highlightedPhotoDataUri && (
                 <div className="space-y-2">
                    <Label>Highlighted Areas</Label>
                    <div className="relative h-64 w-full">
                        <Image src={result.highlightedPhotoDataUri} alt="Highlighted diagnosis" fill className="object-contain rounded-md border" />
                    </div>
                </div>
              )}

              {result.remediesAudioDataUri && (
                <div className="space-y-2">
                  <Label>Listen to Remedies</Label>
                  <AudioPlayer src={result.remediesAudioDataUri} autoPlay />
                </div>
              )}
            </div>
          )}
          {!isLoading && !result && (
            <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
              <Sparkles className="h-12 w-12 mb-4 text-primary/50" />
              <p>Your diagnosis results will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
