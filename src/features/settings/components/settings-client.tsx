'use client';

import { useState, useEffect, useTransition } from 'react';
import { toast } from 'sonner';
import {
  IconSettings,
  IconVideo,
  IconQuote,
  IconLoader2,
  IconCheck,
  IconX,
  IconPlayerPlay,
  IconCommand,
  IconDeviceLaptop,
  IconFolder,
  IconHelpCircle
} from '@tabler/icons-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { testGroqConnection, getConfigStatus } from '../actions';

export default function SettingsClient() {
  const [configStatus, setConfigStatus] = useState<{
    groqConfigured: boolean;
    appwriteConfigured: boolean;
    defaultModel: string;
    fastModel: string;
  } | null>(null);
  const [connectionTest, setConnectionTest] = useState<{
    success: boolean;
    model: string;
    message: string;
    latencyMs: number;
  } | null>(null);
  const [isTesting, startTesting] = useTransition();
  const [isLoadingConfig, startLoadingConfig] = useTransition();

  useEffect(() => {
    startLoadingConfig(async () => {
      const status = await getConfigStatus();
      setConfigStatus(status);
    });
  }, []);

  const handleTestConnection = () => {
    setConnectionTest(null);
    startTesting(async () => {
      try {
        const result = await testGroqConnection();
        setConnectionTest(result);
        if (result.success) {
          toast.success('Groq API connection successful!');
        } else {
          toast.error(`Connection failed: ${result.message}`);
        }
      } catch (error) {
        toast.error('Failed to test connection');
      }
    });
  };

  return (
    <div className='space-y-6'>
      <Tabs defaultValue='api'>
        <TabsList className='bg-zinc-800'>
          <TabsTrigger value='api' className='gap-1.5'>
            <IconSettings className='h-3.5 w-3.5' />
            API Configuration
          </TabsTrigger>
          <TabsTrigger value='video' className='gap-1.5'>
            <IconVideo className='h-3.5 w-3.5' />
            Video Clips
          </TabsTrigger>
          <TabsTrigger value='quotes' className='gap-1.5'>
            <IconQuote className='h-3.5 w-3.5' />
            Quotes
          </TabsTrigger>
          <TabsTrigger value='about' className='gap-1.5'>
            <IconHelpCircle className='h-3.5 w-3.5' />
            About
          </TabsTrigger>
        </TabsList>

        {/* API Configuration Tab */}
        <TabsContent value='api' className='mt-4 space-y-4'>
          <Card className='border-zinc-800 bg-zinc-900/50'>
            <CardHeader className='pb-3'>
              <CardTitle className='flex items-center gap-2 text-base text-zinc-200'>
                <IconCommand className='h-4 w-4 text-cyan-400' />
                Groq LLM (AI Engine)
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm text-zinc-300'>API Key Status</p>
                  <p className='text-xs text-zinc-500'>
                    Free tier: 30 req/min, 14,400 req/day
                  </p>
                </div>
                {configStatus?.groqConfigured ? (
                  <Badge className='gap-1 bg-green-500/10 text-green-400'>
                    <IconCheck className='h-3 w-3' />
                    Configured
                  </Badge>
                ) : (
                  <Badge className='gap-1 bg-red-500/10 text-red-400'>
                    <IconX className='h-3 w-3' />
                    Not Set
                  </Badge>
                )}
              </div>

              <Separator className='bg-zinc-800' />

              <div className='grid grid-cols-2 gap-4'>
                <div className='rounded-lg bg-zinc-800/50 p-3'>
                  <div className='flex items-center gap-2'>
                    <IconCommand className='h-4 w-4 text-cyan-400' />
                    <span className='text-xs text-zinc-400'>Default Model</span>
                  </div>
                  <p className='mt-1 text-sm font-medium text-zinc-200'>
                    {configStatus?.defaultModel || '...'}
                  </p>
                  <p className='text-[10px] text-zinc-600'>
                    Best quality, general purpose
                  </p>
                </div>
                <div className='rounded-lg bg-zinc-800/50 p-3'>
                  <div className='flex items-center gap-2'>
                    <IconPlayerPlay className='h-4 w-4 text-amber-400' />
                    <span className='text-xs text-zinc-400'>Fast Model</span>
                  </div>
                  <p className='mt-1 text-sm font-medium text-zinc-200'>
                    {configStatus?.fastModel || '...'}
                  </p>
                  <p className='text-[10px] text-zinc-600'>
                    Quick tasks, lower latency
                  </p>
                </div>
              </div>

              <Button
                onClick={handleTestConnection}
                disabled={isTesting}
                variant='outline'
                className='w-full border-zinc-700'
              >
                {isTesting ? (
                  <>
                    <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
                    Testing Connection...
                  </>
                ) : (
                  <>
                    <IconPlayerPlay className='mr-2 h-4 w-4' />
                    Test Connection
                  </>
                )}
              </Button>

              {connectionTest && (
                <div
                  className={`rounded-lg p-3 ${connectionTest.success ? 'border border-green-500/20 bg-green-500/5' : 'border border-red-500/20 bg-red-500/5'}`}
                >
                  <div className='flex items-center gap-2'>
                    {connectionTest.success ? (
                      <IconCheck className='h-4 w-4 text-green-400' />
                    ) : (
                      <IconX className='h-4 w-4 text-red-400' />
                    )}
                    <span
                      className={`text-sm font-medium ${connectionTest.success ? 'text-green-300' : 'text-red-300'}`}
                    >
                      {connectionTest.success
                        ? 'Connection Successful'
                        : 'Connection Failed'}
                    </span>
                  </div>
                  <div className='mt-2 space-y-1 text-xs text-zinc-400'>
                    {connectionTest.model && (
                      <p>Model: {connectionTest.model}</p>
                    )}
                    <p>Latency: {connectionTest.latencyMs}ms</p>
                    <p>Response: {connectionTest.message}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className='border-zinc-800 bg-zinc-900/50'>
            <CardHeader className='pb-3'>
              <CardTitle className='flex items-center gap-2 text-base text-zinc-200'>
                <IconFolder className='h-4 w-4 text-cyan-400' />
                Appwrite (Database & Storage)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm text-zinc-300'>API Key Status</p>
                  <p className='text-xs text-zinc-500'>Self-hosted on VPS</p>
                </div>
                {configStatus?.appwriteConfigured ? (
                  <Badge className='gap-1 bg-green-500/10 text-green-400'>
                    <IconCheck className='h-3 w-3' />
                    Configured
                  </Badge>
                ) : (
                  <Badge className='gap-1 bg-red-500/10 text-red-400'>
                    <IconX className='h-3 w-3' />
                    Not Set
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Video Clips Settings Tab */}
        <TabsContent value='video' className='mt-4 space-y-4'>
          <Card className='border-zinc-800 bg-zinc-900/50'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base text-zinc-200'>
                Video Clips Defaults
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <SettingRow
                label='Default Clip Count'
                value='5 clips'
                description='How many clip suggestions to generate per analysis'
              />
              <Separator className='bg-zinc-800' />
              <SettingRow
                label='Default Clip Duration'
                value='60 seconds'
                description='Target duration for each suggested clip'
              />
              <Separator className='bg-zinc-800' />
              <SettingRow
                label='Default Source'
                value='DHM'
                description='Pre-selected source when opening Video Clips'
              />
              <Separator className='bg-zinc-800' />
              <SettingRow
                label='AI Temperature'
                value='0.4 (Balanced)'
                description='Controls creativity vs consistency of clip suggestions'
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Quotes Settings Tab */}
        <TabsContent value='quotes' className='mt-4 space-y-4'>
          <Card className='border-zinc-800 bg-zinc-900/50'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base text-zinc-200'>
                Quotes Defaults
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <SettingRow
                label='Default Quote Count'
                value='10 quotes'
                description='How many quotes to extract per analysis'
              />
              <Separator className='bg-zinc-800' />
              <SettingRow
                label='AI Temperature'
                value='0.3 (Conservative)'
                description='Lower temperature for more faithful quote extraction'
              />
              <Separator className='bg-zinc-800' />
              <SettingRow
                label='Max Text Length'
                value='12,000 characters'
                description='Maximum book text sent to AI per extraction'
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* About Tab */}
        <TabsContent value='about' className='mt-4 space-y-4'>
          <Card className='border-zinc-800 bg-zinc-900/50'>
            <CardHeader className='pb-3'>
              <CardTitle className='text-base text-zinc-200'>
                GoodNews Platform
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <SettingRow
                label='Version'
                value='1.0.0'
                description='Phase 2 — Core AI Modules'
              />
              <Separator className='bg-zinc-800' />
              <SettingRow
                label='Stack'
                value='Next.js 16 + Appwrite + Groq'
                description='React 19, TypeScript, Tailwind CSS 4, shadcn/ui'
              />
              <Separator className='bg-zinc-800' />
              <SettingRow
                label='AI Engine'
                value='Llama 3.3 70B (via Groq)'
                description='Open-source model, free tier'
              />
              <Separator className='bg-zinc-800' />
              <SettingRow
                label='Database'
                value='Appwrite (Self-hosted)'
                description='Docker on VPS, 8 collections, 6 storage buckets'
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SettingRow({
  label,
  value,
  description
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className='flex items-center justify-between'>
      <div>
        <p className='text-sm text-zinc-300'>{label}</p>
        <p className='text-xs text-zinc-600'>{description}</p>
      </div>
      <span className='text-sm font-medium text-zinc-400'>{value}</span>
    </div>
  );
}
