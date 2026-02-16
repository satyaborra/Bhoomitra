'use client';

import { useState } from 'react';
import { Button } from './ui/button';
import { Loader2, Volume2 } from 'lucide-react';
import { getTextToSpeech } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { AudioPlayer } from './audio-player';
import { useLanguage } from './language-provider';

interface SchemeAudioPlayerProps {
  textToSpeak: string;
}

export function SchemeAudioPlayer({ textToSpeak }: SchemeAudioPlayerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const { toast } = useToast();
  const { language } = useLanguage();

  const handleListen = async () => {
    if (audioSrc) {
      // If audio is already loaded, just play it (or handle replay logic if needed)
      // For now, we'll just allow re-fetching.
    }
    
    setIsLoading(true);
    const response = await getTextToSpeech(textToSpeak, language);
    setIsLoading(false);

    if (response.error) {
      toast({
        variant: 'destructive',
        title: 'Audio Failed',
        description: response.error,
      });
    } else if (response.data) {
      setAudioSrc(response.data);
    }
  };

  return (
    <div className="space-y-2">
      <Button variant="outline" onClick={handleListen} disabled={isLoading}>
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Volume2 className="mr-2 h-4 w-4" />
        )}
        Listen to Guide
      </Button>
      {audioSrc && <AudioPlayer src={audioSrc} />}
    </div>
  );
}
