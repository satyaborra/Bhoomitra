'use client';

import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Mic, Sparkles } from 'lucide-react';
import { getVoiceResponse } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from './language-provider';
import { cn } from '@/lib/utils';
import { AudioPlayer } from './audio-player';

type Status = 'idle' | 'recording' | 'processing' | 'speaking';

export function VoiceAlly() {
  const [status, setStatus] = useState<Status>('idle');
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [responseText, setResponseText] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();
  const { language } = useLanguage();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        setStatus('processing');
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result as string;
          const response = await getVoiceResponse({
            audioDataUri: base64Audio,
            languageCode: language,
          });

          if (response.error) {
            toast({
              variant: 'destructive',
              title: 'Voice Ally Error',
              description: response.error,
            });
            setStatus('idle');
          } else if (response.data) {
            setAudioSrc(response.data.audioResponseUri);
            setResponseText(response.data.textResponse);
            setStatus('speaking');
          }
        };
      };

      mediaRecorder.start();
      setStatus('recording');
    } catch (err) {
      console.error('Error accessing microphone:', err);
      toast({
        variant: 'destructive',
        title: 'Microphone Error',
        description: 'Could not access the microphone. Please check your browser permissions.',
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleMicClick = () => {
    if (status === 'idle') {
      startRecording();
    } else if (status === 'recording') {
      stopRecording();
    } else if (status === 'speaking') {
      setStatus('idle');
      setAudioSrc(null);
      setResponseText('');
    }
  };

  const getButtonContent = () => {
    switch (status) {
      case 'recording':
        return <Mic className="h-8 w-8 animate-pulse text-red-500" />;
      case 'processing':
        return <Loader2 className="h-8 w-8 animate-spin" />;
      case 'speaking':
        return <Sparkles className="h-8 w-8" />;
      case 'idle':
      default:
        return <Mic className="h-8 w-8" />;
    }
  };
  
  const getCardDescription = () => {
    switch (status) {
      case 'recording':
        return 'I am listening... Tap again to stop.';
      case 'processing':
        return 'Thinking...';
      case 'speaking':
        return 'Here is my response:';
      case 'idle':
      default:
        return "Tap the microphone and ask me anything about your farm.";
    }
  }
  
  useEffect(() => {
    // Clean up stream on component unmount
    return () => {
      mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  return (
    <Card className="bg-gradient-to-br from-primary/20 to-primary/5">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div>
          <CardTitle>AI Voice Ally</CardTitle>
          <p className="text-muted-foreground pt-1 text-sm">{getCardDescription()}</p>
        </div>
        <Button
          size="lg"
          className={cn(
            'rounded-full h-16 w-16 shadow-lg transition-all',
            status === 'recording' && 'bg-destructive/20 hover:bg-destructive/30'
          )}
          onClick={handleMicClick}
          disabled={status === 'processing'}
        >
          {getButtonContent()}
          <span className="sr-only">Start Voice Interaction</span>
        </Button>
      </CardHeader>
      <CardContent>
        {status === 'speaking' && audioSrc && (
          <div className="space-y-4 pt-4">
             <AudioPlayer src={audioSrc} autoPlay />
             <p className="text-sm text-muted-foreground italic">"{responseText}"</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
