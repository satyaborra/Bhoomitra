import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CloudSun, Leaf, Wheat } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { VoiceAlly } from '@/components/voice-ally';

const featureCards = [
  {
    title: 'Crop Doctor',
    description: 'Diagnose crop diseases with a photo and your voice.',
    href: '/crop-doctor',
    imageId: 'crop-doctor-card',
  },
  {
    title: 'Market Analyst',
    description: 'Get real-time mandi prices and AI-powered advice.',
    href: '/market-analyst',
    imageId: 'market-analyst-card',
  },
  {
    title: 'Scheme Navigator',
    description: 'Find and understand government schemes easily.',
    href: '/scheme-navigator',
    imageId: 'scheme-navigator-card',
  },
  {
    title: 'Soil Health',
    description: 'Analyze soil nutrients and get organic solutions.',
    href: '/soil-health',
    imageId: 'soil-health-card',
  },
  {
    title: 'Crop Monitoring',
    description: 'Track daily growth and get early warnings.',
    href: '/crop-monitoring',
    imageId: 'crop-monitoring-card',
  },
];

export default function DashboardPage() {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-headline">
            Welcome back, Farmer!
          </h1>
          <p className="text-muted-foreground">
            Your AI Farm Ally is here to help you.
          </p>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="col-span-1 lg:col-span-3">
          <VoiceAlly />
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Weather</CardTitle>
            <CloudSun className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">28°C</div>
            <p className="text-xs text-muted-foreground">Sunny with a light breeze in Pune</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Primary Crop</CardTitle>
            <Wheat className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">Wheat</div>
            <p className="text-xs text-muted-foreground">Growth Stage: Tillering</p>
          </CardContent>
        </Card>

      </div>
      
      <h2 className="text-xl font-bold tracking-tight font-headline">
        Your Farming Toolkit
      </h2>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {featureCards.map((feature) => {
          const image = PlaceHolderImages.find((img) => img.id === feature.imageId);
          return (
            <Card key={feature.title} className="overflow-hidden hover:shadow-lg transition-shadow">
              {image && (
                <div className="relative h-40 w-full">
                  <Image
                    src={image.imageUrl}
                    alt={feature.title}
                    fill
                    className="object-cover"
                    data-ai-hint={image.imageHint}
                  />
                </div>
              )}
              <CardHeader>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription className="line-clamp-2 min-h-[40px]">{feature.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full">
                  <Link href={feature.href}>
                    Open <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
