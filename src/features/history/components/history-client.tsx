'use client';

import { useState, useEffect, useTransition } from 'react';
import { toast } from 'sonner';
import {
  IconHistory,
  IconVideo,
  IconQuote,
  IconBrush,
  IconPhoto,
  IconLoader2,
  IconRefresh,
  IconClock,
  IconChevronRight,
  IconX,
  IconCheck,
  IconAlertTriangle,
  IconPlayerPlay
} from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import {
  getGenerationHistory,
  getGenerationDetails,
  type HistoryEntry
} from '../actions';

const moduleIcons: Record<string, typeof IconVideo> = {
  video_clips: IconVideo,
  quotes: IconQuote,
  graphics: IconBrush,
  thumbnails: IconPhoto
};

const moduleLabels: Record<string, string> = {
  video_clips: 'Video Clips',
  quotes: 'Quotes',
  graphics: 'Graphics',
  thumbnails: 'Thumbnails'
};

const moduleColors: Record<string, string> = {
  video_clips: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  quotes: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  graphics: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  thumbnails: 'text-green-400 bg-green-400/10 border-green-400/20'
};

const statusConfig: Record<
  string,
  { icon: typeof IconCheck; color: string; label: string }
> = {
  completed: {
    icon: IconCheck,
    color: 'text-green-400 bg-green-400/10 border-green-400/20',
    label: 'Completed'
  },
  processing: {
    icon: IconLoader2,
    color: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    label: 'Processing'
  },
  failed: {
    icon: IconAlertTriangle,
    color: 'text-red-400 bg-red-400/10 border-red-400/20',
    label: 'Failed'
  },
  pending: {
    icon: IconClock,
    color: 'text-zinc-400 bg-zinc-400/10 border-zinc-400/20',
    label: 'Pending'
  }
};

export default function HistoryClient() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [moduleFilter, setModuleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, startLoading] = useTransition();
  const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null);
  const [detailData, setDetailData] = useState<Record<string, unknown> | null>(
    null
  );
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  const fetchHistory = () => {
    startLoading(async () => {
      const result = await getGenerationHistory({
        module: moduleFilter,
        status: statusFilter,
        limit: 50
      });
      setEntries(result.entries);
      setTotal(result.total);
    });
  };

  useEffect(() => {
    fetchHistory();
  }, [moduleFilter, statusFilter]);

  const handleViewDetails = async (entry: HistoryEntry) => {
    setSelectedEntry(entry);
    setDetailData(null);
    setIsDetailLoading(true);
    try {
      const details = await getGenerationDetails(entry.id, entry.module);
      setDetailData(details);
    } catch {
      toast.error('Failed to load details');
    } finally {
      setIsDetailLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  const getSettingsSummary = (entry: HistoryEntry) => {
    const s = entry.settings;
    if (entry.module === 'video_clips') {
      return `Source: ${(s.source as string) || 'unknown'}, ${(s.clipCount as number) || '?'} clips requested`;
    }
    if (entry.module === 'quotes') {
      return `Book: "${(s.bookTitle as string) || 'unknown'}", ${(s.count as number) || '?'} quotes`;
    }
    return JSON.stringify(s).slice(0, 100);
  };

  return (
    <div className='space-y-6'>
      {/* Filters */}
      <div className='flex items-center gap-3'>
        <Select value={moduleFilter} onValueChange={setModuleFilter}>
          <SelectTrigger className='w-40 border-zinc-700 bg-zinc-800/50'>
            <SelectValue placeholder='Module' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All Modules</SelectItem>
            <SelectItem value='video_clips'>Video Clips</SelectItem>
            <SelectItem value='quotes'>Quotes</SelectItem>
            <SelectItem value='graphics'>Graphics</SelectItem>
            <SelectItem value='thumbnails'>Thumbnails</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className='w-40 border-zinc-700 bg-zinc-800/50'>
            <SelectValue placeholder='Status' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All Statuses</SelectItem>
            <SelectItem value='completed'>Completed</SelectItem>
            <SelectItem value='processing'>Processing</SelectItem>
            <SelectItem value='failed'>Failed</SelectItem>
            <SelectItem value='pending'>Pending</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant='outline'
          size='sm'
          onClick={fetchHistory}
          disabled={isLoading}
          className='gap-1 border-zinc-700'
        >
          <IconRefresh
            className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
          />
          Refresh
        </Button>

        <span className='ml-auto text-xs text-zinc-500'>
          {total} total generation{total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Loading */}
      {isLoading && entries.length === 0 && (
        <div className='flex items-center justify-center py-12'>
          <IconLoader2 className='h-6 w-6 animate-spin text-cyan-400' />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && entries.length === 0 && (
        <Card className='border-zinc-800 bg-zinc-900/50'>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <IconHistory className='h-10 w-10 text-zinc-600' />
            <p className='mt-3 text-sm text-zinc-400'>
              No generation history yet
            </p>
            <p className='text-xs text-zinc-600'>
              Process videos or extract quotes to see your history here.
            </p>
          </CardContent>
        </Card>
      )}

      {/* History List */}
      {entries.length > 0 && (
        <div className='space-y-2'>
          {entries.map((entry) => {
            const ModuleIcon = moduleIcons[entry.module] || IconHistory;
            const status = statusConfig[entry.status] || statusConfig.pending;
            const StatusIcon = status.icon;

            return (
              <Card
                key={entry.id}
                className='cursor-pointer border-zinc-800 bg-zinc-900/50 transition-colors hover:border-zinc-700'
                onClick={() => handleViewDetails(entry)}
              >
                <CardContent className='flex items-center gap-4 p-4'>
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${moduleColors[entry.module] || 'bg-zinc-800'}`}
                  >
                    <ModuleIcon className='h-4 w-4' />
                  </div>

                  <div className='flex-1'>
                    <div className='flex items-center gap-2'>
                      <span className='text-sm font-medium text-zinc-200'>
                        {moduleLabels[entry.module] || entry.module}
                      </span>
                      <Badge
                        variant='outline'
                        className={`gap-1 text-[10px] ${status.color}`}
                      >
                        <StatusIcon
                          className={`h-2.5 w-2.5 ${entry.status === 'processing' ? 'animate-spin' : ''}`}
                        />
                        {status.label}
                      </Badge>
                    </div>
                    <p className='mt-0.5 text-xs text-zinc-500'>
                      {getSettingsSummary(entry)}
                    </p>
                  </div>

                  <div className='text-right'>
                    <p className='text-xs text-zinc-500'>
                      {formatDate(entry.createdAt)}
                    </p>
                    {entry.outputMeta &&
                      typeof entry.outputMeta === 'object' && (
                        <p className='text-[10px] text-zinc-600'>
                          {(entry.outputMeta.clipCount as number)
                            ? `${entry.outputMeta.clipCount} clips`
                            : ''}
                          {(entry.outputMeta.quoteCount as number)
                            ? `${entry.outputMeta.quoteCount} quotes`
                            : ''}
                        </p>
                      )}
                  </div>

                  <IconChevronRight className='h-4 w-4 text-zinc-600' />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog
        open={!!selectedEntry}
        onOpenChange={(open) => {
          if (!open) setSelectedEntry(null);
        }}
      >
        <DialogContent className='max-h-[80vh] max-w-2xl overflow-y-auto border-zinc-800 bg-zinc-900'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2 text-zinc-200'>
              {selectedEntry && (
                <>
                  {(() => {
                    const Icon =
                      moduleIcons[selectedEntry.module] || IconHistory;
                    return <Icon className='h-4 w-4 text-cyan-400' />;
                  })()}
                  {moduleLabels[selectedEntry.module] || selectedEntry.module}{' '}
                  Generation
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedEntry && (
            <div className='space-y-4'>
              {/* Meta Info */}
              <div className='grid grid-cols-2 gap-3 text-sm'>
                <div>
                  <span className='text-xs text-zinc-500'>Status</span>
                  <p className='text-zinc-300'>{selectedEntry.status}</p>
                </div>
                <div>
                  <span className='text-xs text-zinc-500'>Created</span>
                  <p className='text-zinc-300'>
                    {formatDate(selectedEntry.createdAt)}
                  </p>
                </div>
                <div className='col-span-2'>
                  <span className='text-xs text-zinc-500'>Settings</span>
                  <p className='text-zinc-300'>
                    {getSettingsSummary(selectedEntry)}
                  </p>
                </div>
              </div>

              <Separator className='bg-zinc-800' />

              {/* Detail Content */}
              {isDetailLoading && (
                <div className='flex items-center justify-center py-8'>
                  <IconLoader2 className='h-5 w-5 animate-spin text-cyan-400' />
                </div>
              )}

              {!isDetailLoading && detailData && (
                <DetailContent data={detailData} />
              )}

              {!isDetailLoading && !detailData && (
                <p className='text-sm text-zinc-500'>
                  No output data found for this generation.
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DetailContent({ data }: { data: Record<string, unknown> }) {
  const type = data.type as string | undefined;

  if (type === 'clips' && Array.isArray(data.items)) {
    const clips = data.items as Array<Record<string, unknown>>;
    return (
      <div className='space-y-3'>
        {clips.map((clip, i) => {
          const tp = clip.titlePackage as
            | Record<string, Record<string, string>>
            | undefined;
          return (
            <div key={i} className='rounded-lg bg-zinc-800/50 p-3'>
              <div className='flex items-center gap-2'>
                <Badge variant='outline' className='text-xs text-cyan-400'>
                  Clip {i + 1}
                </Badge>
                <span className='text-xs text-zinc-500'>
                  {String(clip.startTime)}s - {String(clip.endTime)}s (
                  {String(clip.duration)}s)
                </span>
                <span className='text-xs text-zinc-500'>
                  Score: {String(clip.heatmapScore)}/10
                </span>
              </div>
              {tp?.youtube_shorts?.title && (
                <p className='mt-2 text-xs text-zinc-400'>
                  YT: {tp.youtube_shorts.title}
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (type === 'quotes' && Array.isArray(data.quotes)) {
    const quotes = data.quotes as Array<{
      quote: string;
      category: string;
      impact_score: number;
    }>;
    return (
      <div className='space-y-3'>
        {quotes.map((q, i) => (
          <div key={i} className='rounded-lg bg-zinc-800/50 p-3'>
            <p className='text-sm text-zinc-300'>&ldquo;{q.quote}&rdquo;</p>
            <div className='mt-1 flex items-center gap-2'>
              <Badge variant='outline' className='text-[10px] text-zinc-400'>
                {q.category}
              </Badge>
              <span className='text-[10px] text-zinc-500'>
                Impact: {q.impact_score}/10
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <p className='text-sm text-zinc-500'>
      No detailed output data available for this generation.
    </p>
  );
}
