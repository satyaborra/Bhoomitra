'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { schemes } from '@/lib/data';
import { SchemeAudioPlayer } from '@/components/scheme-audio-player';

export default function SchemeNavigatorPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Scheme Navigator</CardTitle>
        <CardDescription>
          Understand government schemes with simple explanations and audio
          guides.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {schemes.map((scheme) => (
            <AccordionItem key={scheme.id} value={scheme.id}>
              <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                {scheme.title}
              </AccordionTrigger>
              <AccordionContent className="space-y-4 px-2">
                <div className="space-y-1">
                  <h4 className="font-semibold">Description</h4>
                  <p className="text-muted-foreground">{scheme.description}</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold">Eligibility</h4>
                  <p className="text-muted-foreground">{scheme.eligibility}</p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold">How to Apply Guide</h4>
                  <p className="text-muted-foreground">{scheme.guide}</p>
                  <SchemeAudioPlayer textToSpeak={scheme.guide} />
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
