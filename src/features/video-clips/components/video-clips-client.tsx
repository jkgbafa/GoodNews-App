'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import {
  IconVideo,
  IconLink,
  IconFileText,
  IconLoader2,
  IconCopy,
  IconRefresh,
  IconBrandYoutube,
  IconBrandInstagram,
  IconBrandTiktok,
  IconBrandFacebook,
  IconSparkles,
  IconClock,
  IconFlame,
  IconTrendingUp,
  IconCheck
} from '@tabler/icons-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible';
import {
  analyzeTranscript,
  generateClipTitles,
  type ClipSuggestion,
  type TitlePackage
} from '../actions';

interface ClipWithTitles extends ClipSuggestion {
  id: string;
  titles: TitlePackage | null;
  titlesLoading: boolean;
}

export default function VideoClipsClient() {
  const [activeTab, setActiveTab] = useState('transcript');
  const [transcript, setTranscript] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [source, setSource] = useState<'dhm' | 'flow' | 'custom'>('dhm');
  const [clipCount, setClipCount] = useState('5');
  const [clipDuration, setClipDuration] = useState('60');
  const [clips, setClips] = useState<ClipWithTitles[]>([]);
  const [historyId, setHistoryId] = useState('');
  const [isProcessing, startProcessing] = useTransition();
  const [expandedClip, setExpandedClip] = useState<string | null>(null);

  const handleProcess = () => {
    const text = activeTab === 'transcript' ? transcript : transcript;
    if (!text.trim()) {
      toast.error('Please enter a transcript to analyze.');
      return;
    }

    startProcessing(async () => {
      try {
        const result = await analyzeTranscript(
          text,
          source,
          activeTab === 'url' ? videoUrl : undefined,
          parseInt(clipCount),
          parseInt(clipDuration)
        );

        const clipsWithTitles: ClipWithTitles[] = result.clips.map(
          (clip, i) => ({
            ...clip,
            id: `clip-${i}`,
            titles: null,
            titlesLoading: false
          })
        );

        setClips(clipsWithTitles);
        setHistoryId(result.historyId);
        toast.success(`Found ${result.clips.length} clip opportunities!`);

        // Auto-generate titles for the top clip
        if (clipsWithTitles.length > 0) {
          handleGenerateTitles(clipsWithTitles[0], 0, text, result.historyId);
        }
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Failed to analyze transcript'
        );
      }
    });
  };

  const handleGenerateTitles = async (
    clip: ClipWithTitles,
    index: number,
    transcriptText?: string,
    hId?: string
  ) => {
    setClips((prev) =>
      prev.map((c, i) => (i === index ? { ...c, titlesLoading: true } : c))
    );

    try {
      const titles = await generateClipTitles(
        transcriptText || transcript,
        clip,
        hId || historyId
      );
      setClips((prev) =>
        prev.map((c, i) =>
          i === index ? { ...c, titles, titlesLoading: false } : c
        )
      );
      setExpandedClip(clip.id);
    } catch {
      setClips((prev) =>
        prev.map((c, i) => (i === index ? { ...c, titlesLoading: false } : c))
      );
      toast.error('Failed to generate titles for this clip.');
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getBadge = (score: number) => {
    if (score >= 8)
      return {
        icon: IconFlame,
        label: 'Fire',
        color: 'text-orange-400 bg-orange-400/10 border-orange-400/20'
      };
    if (score >= 6)
      return {
        icon: IconTrendingUp,
        label: 'Trending',
        color: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20'
      };
    return {
      icon: IconCheck,
      label: 'Good',
      color: 'text-green-400 bg-green-400/10 border-green-400/20'
    };
  };

  return (
    <div className='space-y-6'>
      {/* Input Section */}
      <Card className='border-zinc-800 bg-zinc-900/50'>
        <CardHeader className='pb-4'>
          <CardTitle className='flex items-center gap-2 text-base text-zinc-200'>
            <IconSparkles className='h-4 w-4 text-cyan-400' />
            Analyze Sermon
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex items-center gap-3'>
            <div className='flex-1'>
              <Label className='text-xs text-zinc-400'>Source</Label>
              <Select
                value={source}
                onValueChange={(v) => setSource(v as 'dhm' | 'flow' | 'custom')}
              >
                <SelectTrigger className='mt-1 border-zinc-700 bg-zinc-800/50'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='dhm'>DHM</SelectItem>
                  <SelectItem value='flow'>FLOW</SelectItem>
                  <SelectItem value='custom'>Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className='w-24'>
              <Label className='text-xs text-zinc-400'>Clips</Label>
              <Select value={clipCount} onValueChange={setClipCount}>
                <SelectTrigger className='mt-1 border-zinc-700 bg-zinc-800/50'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[3, 5, 7, 10].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='w-28'>
              <Label className='text-xs text-zinc-400'>Duration (s)</Label>
              <Select value={clipDuration} onValueChange={setClipDuration}>
                <SelectTrigger className='mt-1 border-zinc-700 bg-zinc-800/50'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[30, 45, 60, 90, 120].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}s
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className='bg-zinc-800'>
              <TabsTrigger value='transcript' className='gap-1.5'>
                <IconFileText className='h-3.5 w-3.5' />
                Paste Transcript
              </TabsTrigger>
              <TabsTrigger value='url' className='gap-1.5'>
                <IconLink className='h-3.5 w-3.5' />
                YouTube URL
              </TabsTrigger>
            </TabsList>

            <TabsContent value='transcript' className='mt-3'>
              <Textarea
                placeholder='Paste your sermon transcript here... The AI will identify the most engaging moments for short-form clips.'
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className='min-h-[200px] border-zinc-700 bg-zinc-800/50 text-zinc-200 placeholder:text-zinc-600'
              />
              <p className='mt-1 text-xs text-zinc-500'>
                {transcript.length.toLocaleString()} characters
              </p>
            </TabsContent>

            <TabsContent value='url' className='mt-3 space-y-3'>
              <Input
                placeholder='https://www.youtube.com/watch?v=...'
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className='border-zinc-700 bg-zinc-800/50 text-zinc-200'
              />
              <Textarea
                placeholder='Paste the video transcript here (auto-transcript extraction coming soon)...'
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                className='min-h-[160px] border-zinc-700 bg-zinc-800/50 text-zinc-200 placeholder:text-zinc-600'
              />
            </TabsContent>
          </Tabs>

          <Button
            onClick={handleProcess}
            disabled={isProcessing || !transcript.trim()}
            className='w-full bg-cyan-600 text-white hover:bg-cyan-500'
          >
            {isProcessing ? (
              <>
                <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
                Analyzing Transcript...
              </>
            ) : (
              <>
                <IconVideo className='mr-2 h-4 w-4' />
                Find Clip Opportunities
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Processing State */}
      {isProcessing && (
        <Card className='border-cyan-500/20 bg-cyan-500/5'>
          <CardContent className='flex items-center gap-3 py-6'>
            <IconLoader2 className='h-5 w-5 animate-spin text-cyan-400' />
            <div>
              <p className='text-sm font-medium text-cyan-300'>
                AI is analyzing your sermon...
              </p>
              <p className='text-xs text-cyan-400/60'>
                Finding the most engaging moments for short-form clips
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Section */}
      {clips.length > 0 && !isProcessing && (
        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <h3 className='text-sm font-medium text-zinc-300'>
              {clips.length} Clip Opportunities Found
            </h3>
            <Badge
              variant='outline'
              className='border-zinc-700 text-xs text-zinc-400'
            >
              Sorted by engagement
            </Badge>
          </div>

          {clips.map((clip, index) => {
            const badge = getBadge(clip.engagement_score);
            const BadgeIcon = badge.icon;
            const isExpanded = expandedClip === clip.id;

            return (
              <Card
                key={clip.id}
                className='border-zinc-800 bg-zinc-900/50 transition-colors hover:border-zinc-700'
              >
                <CardContent className='p-4'>
                  <div className='flex items-start justify-between'>
                    <div className='flex-1 space-y-2'>
                      <div className='flex items-center gap-2'>
                        <span className='flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-400'>
                          {index + 1}
                        </span>
                        <Badge
                          variant='outline'
                          className={`gap-1 text-xs ${badge.color}`}
                        >
                          <BadgeIcon className='h-3 w-3' />
                          {badge.label} ({clip.engagement_score}/10)
                        </Badge>
                        <div className='flex items-center gap-1 text-xs text-zinc-500'>
                          <IconClock className='h-3 w-3' />
                          {formatTime(clip.start_time)} -{' '}
                          {formatTime(clip.end_time)} (
                          {clip.end_time - clip.start_time}s)
                        </div>
                      </div>

                      <p className='text-sm font-medium text-zinc-200'>
                        &ldquo;{clip.hook_text}&rdquo;
                      </p>
                      <p className='text-xs text-zinc-400'>{clip.summary}</p>
                    </div>

                    <div className='ml-4 flex gap-2'>
                      {!clip.titles && !clip.titlesLoading && (
                        <Button
                          size='sm'
                          variant='outline'
                          className='border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10'
                          onClick={() => handleGenerateTitles(clip, index)}
                        >
                          <IconSparkles className='mr-1 h-3 w-3' />
                          Generate Titles
                        </Button>
                      )}
                      {clip.titlesLoading && (
                        <Button size='sm' variant='outline' disabled>
                          <IconLoader2 className='mr-1 h-3 w-3 animate-spin' />
                          Generating...
                        </Button>
                      )}
                      {clip.titles && (
                        <Button
                          size='sm'
                          variant='outline'
                          className='border-zinc-700 text-zinc-400 hover:text-zinc-200'
                          onClick={() =>
                            setExpandedClip(isExpanded ? null : clip.id)
                          }
                        >
                          {isExpanded ? 'Hide' : 'Show'} Titles
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Title Package Display */}
                  {clip.titles && isExpanded && (
                    <>
                      <Separator className='my-4 bg-zinc-800' />
                      <TitlePackageDisplay
                        titles={clip.titles}
                        onCopy={copyToClipboard}
                        onRegenerate={() =>
                          handleGenerateTitles(
                            { ...clip, titles: null, titlesLoading: false },
                            index
                          )
                        }
                      />
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TitlePackageDisplay({
  titles,
  onCopy,
  onRegenerate
}: {
  titles: TitlePackage;
  onCopy: (text: string, label: string) => void;
  onRegenerate: () => void;
}) {
  const [activeplatform, setActivePlatform] = useState('youtube');

  const platforms = [
    {
      key: 'youtube',
      label: 'YouTube Shorts',
      icon: IconBrandYoutube,
      color: 'text-red-400'
    },
    {
      key: 'instagram',
      label: 'Instagram Reels',
      icon: IconBrandInstagram,
      color: 'text-pink-400'
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      icon: IconBrandTiktok,
      color: 'text-zinc-200'
    },
    {
      key: 'facebook',
      label: 'Facebook',
      icon: IconBrandFacebook,
      color: 'text-blue-400'
    }
  ];

  const renderContent = () => {
    switch (activeplatform) {
      case 'youtube':
        return (
          <div className='space-y-2'>
            <TitleField
              label='Title'
              value={titles.youtube_shorts.title}
              onCopy={() =>
                onCopy(titles.youtube_shorts.title, 'YouTube title')
              }
            />
            <TitleField
              label='Description'
              value={titles.youtube_shorts.description}
              onCopy={() =>
                onCopy(titles.youtube_shorts.description, 'YouTube description')
              }
            />
            <TitleField
              label='Hashtags'
              value={titles.youtube_shorts.hashtags?.join(' ') || ''}
              onCopy={() =>
                onCopy(
                  titles.youtube_shorts.hashtags?.join(' ') || '',
                  'YouTube hashtags'
                )
              }
            />
          </div>
        );
      case 'instagram':
        return (
          <div className='space-y-2'>
            <TitleField
              label='Caption'
              value={titles.instagram_reels.caption}
              onCopy={() =>
                onCopy(titles.instagram_reels.caption, 'Instagram caption')
              }
            />
            <TitleField
              label='Hashtags'
              value={titles.instagram_reels.hashtags?.join(' ') || ''}
              onCopy={() =>
                onCopy(
                  titles.instagram_reels.hashtags?.join(' ') || '',
                  'Instagram hashtags'
                )
              }
            />
          </div>
        );
      case 'tiktok':
        return (
          <div className='space-y-2'>
            <TitleField
              label='Caption'
              value={titles.tiktok.caption}
              onCopy={() => onCopy(titles.tiktok.caption, 'TikTok caption')}
            />
            <TitleField
              label='Hashtags'
              value={titles.tiktok.hashtags?.join(' ') || ''}
              onCopy={() =>
                onCopy(
                  titles.tiktok.hashtags?.join(' ') || '',
                  'TikTok hashtags'
                )
              }
            />
          </div>
        );
      case 'facebook':
        return (
          <div className='space-y-2'>
            <TitleField
              label='Title'
              value={titles.facebook.title}
              onCopy={() => onCopy(titles.facebook.title, 'Facebook title')}
            />
            <TitleField
              label='Description'
              value={titles.facebook.description}
              onCopy={() =>
                onCopy(titles.facebook.description, 'Facebook description')
              }
            />
          </div>
        );
    }
  };

  return (
    <div className='space-y-3'>
      <div className='flex items-center justify-between'>
        <div className='flex gap-1'>
          {platforms.map((p) => (
            <button
              key={p.key}
              onClick={() => setActivePlatform(p.key)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                activeplatform === p.key
                  ? 'bg-zinc-800 text-zinc-200'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <p.icon className={`h-3.5 w-3.5 ${p.color}`} />
              {p.label}
            </button>
          ))}
        </div>
        <Button
          size='sm'
          variant='ghost'
          className='h-7 gap-1 text-xs text-zinc-500 hover:text-zinc-300'
          onClick={onRegenerate}
        >
          <IconRefresh className='h-3 w-3' />
          Regenerate
        </Button>
      </div>
      {renderContent()}
    </div>
  );
}

function TitleField({
  label,
  value,
  onCopy
}: {
  label: string;
  value: string;
  onCopy: () => void;
}) {
  return (
    <div className='group flex items-start justify-between rounded-lg bg-zinc-800/50 p-2.5'>
      <div className='flex-1'>
        <span className='text-[10px] font-medium tracking-wider text-zinc-500 uppercase'>
          {label}
        </span>
        <p className='mt-0.5 text-sm text-zinc-300'>{value}</p>
      </div>
      <button
        onClick={onCopy}
        className='mt-1 ml-2 rounded p-1 text-zinc-600 opacity-0 transition-opacity group-hover:opacity-100 hover:text-zinc-300'
      >
        <IconCopy className='h-3.5 w-3.5' />
      </button>
    </div>
  );
}
