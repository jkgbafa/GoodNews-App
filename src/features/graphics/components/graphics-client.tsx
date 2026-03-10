'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import { toPng } from 'html-to-image';
import {
  IconBrush,
  IconUpload,
  IconPhoto,
  IconLoader2,
  IconDownload,
  IconCheck,
  IconPlus,
  IconX,
  IconArrowRight,
  IconChevronLeft,
  IconChevronRight
} from '@tabler/icons-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TEMPLATES, type QuoteTemplate } from '../lib/templates';
import { getAvailableQuotes, type SavedQuote } from '../actions';

interface QuoteItem {
  text: string;
  author: string;
  selected: boolean;
}

export default function GraphicsClient() {
  // Template & photo state
  const [selectedTemplate, setSelectedTemplate] = useState<QuoteTemplate>(
    TEMPLATES[0]
  );
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [authorName, setAuthorName] = useState('Dag Heward-Mills');

  // Quotes state
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [customQuote, setCustomQuote] = useState('');
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([]);
  const [isLoadingQuotes, setIsLoadingQuotes] = useState(false);

  // Batch generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<
    { quoteText: string; dataUrl: string }[]
  >([]);
  const [previewIndex, setPreviewIndex] = useState(0);

  // Ref for the hidden render container
  const renderRef = useRef<HTMLDivElement>(null);

  // Load saved quotes from Appwrite on mount
  useEffect(() => {
    setIsLoadingQuotes(true);
    getAvailableQuotes()
      .then((q) => {
        setSavedQuotes(q);
      })
      .finally(() => setIsLoadingQuotes(false));
  }, []);

  // Handle photo upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    toast.success('Photo loaded!');
  };

  // Add a custom quote to the batch list
  const addCustomQuote = () => {
    if (!customQuote.trim()) return;
    setQuotes((prev) => [
      ...prev,
      { text: customQuote.trim(), author: authorName, selected: true }
    ]);
    setCustomQuote('');
  };

  // Add a saved quote to the batch list
  const addSavedQuote = (sq: SavedQuote) => {
    // Don't add duplicates
    if (quotes.some((q) => q.text === sq.quote)) {
      toast.error('Quote already added');
      return;
    }
    setQuotes((prev) => [
      ...prev,
      { text: sq.quote, author: authorName, selected: true }
    ]);
    toast.success('Quote added to batch');
  };

  // Add all saved quotes at once
  const addAllSavedQuotes = () => {
    const existing = new Set(quotes.map((q) => q.text));
    const newQuotes = savedQuotes
      .filter((sq) => !existing.has(sq.quote))
      .map((sq) => ({
        text: sq.quote,
        author: authorName,
        selected: true
      }));
    setQuotes((prev) => [...prev, ...newQuotes]);
    toast.success(`Added ${newQuotes.length} quotes to batch`);
  };

  // Remove a quote from the batch
  const removeQuote = (index: number) => {
    setQuotes((prev) => prev.filter((_, i) => i !== index));
  };

  // Toggle selection
  const toggleQuote = (index: number) => {
    setQuotes((prev) =>
      prev.map((q, i) => (i === index ? { ...q, selected: !q.selected } : q))
    );
  };

  // Batch generate all selected quotes
  const handleBatchGenerate = useCallback(async () => {
    const selected = quotes.filter((q) => q.selected);
    if (selected.length === 0) {
      toast.error('Select at least one quote to generate');
      return;
    }
    if (!photoUrl) {
      toast.error('Please upload a speaker photo first');
      return;
    }

    setIsGenerating(true);
    setGeneratedImages([]);
    const results: { quoteText: string; dataUrl: string }[] = [];

    for (let i = 0; i < selected.length; i++) {
      const quote = selected[i];
      toast.loading(`Generating ${i + 1} of ${selected.length}...`, {
        id: 'batch-gen'
      });

      try {
        // Wait for render to update
        await new Promise((r) => setTimeout(r, 200));

        // Update the preview with current quote
        setPreviewIndex(i);

        // Wait for DOM to paint
        await new Promise((r) => setTimeout(r, 300));

        if (renderRef.current) {
          const dataUrl = await toPng(renderRef.current, {
            width: selectedTemplate.width,
            height: selectedTemplate.height,
            pixelRatio: 1,
            cacheBust: true
          });
          results.push({ quoteText: quote.text, dataUrl });
        }
      } catch (err) {
        console.error('Failed to generate image for quote:', quote.text, err);
      }
    }

    setGeneratedImages(results);
    setIsGenerating(false);
    toast.dismiss('batch-gen');
    toast.success(`Generated ${results.length} graphics!`);
  }, [quotes, photoUrl, selectedTemplate]);

  // Download a single image
  const downloadImage = (dataUrl: string, index: number) => {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `dhm-quote-${index + 1}.png`;
    a.click();
  };

  // Download all images
  const downloadAll = () => {
    generatedImages.forEach((img, i) => {
      setTimeout(() => downloadImage(img.dataUrl, i), i * 300);
    });
    toast.success(`Downloading ${generatedImages.length} images...`);
  };

  const selectedQuotes = quotes.filter((q) => q.selected);
  const currentPreviewQuote = selectedQuotes[previewIndex] || quotes[0];

  return (
    <div className='space-y-6'>
      {/* Step 1: Setup */}
      <div className='grid gap-4 md:grid-cols-2'>
        {/* Template Selection */}
        <Card className='border-zinc-800 bg-zinc-900/50'>
          <CardHeader className='pb-3'>
            <CardTitle className='flex items-center gap-2 text-base text-zinc-200'>
              <IconBrush className='h-4 w-4 text-cyan-400' />
              Template Style
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div className='grid grid-cols-2 gap-2'>
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTemplate(t)}
                  className={`rounded-lg border p-3 text-left transition-all ${
                    selectedTemplate.id === t.id
                      ? 'border-cyan-500 bg-cyan-500/10'
                      : 'border-zinc-700 bg-zinc-800/50 hover:border-zinc-600'
                  }`}
                >
                  <p className='text-xs font-medium text-zinc-200'>{t.name}</p>
                  <p className='mt-0.5 text-[10px] text-zinc-500'>
                    {t.aspectLabel}
                  </p>
                </button>
              ))}
            </div>
            <p className='text-xs text-zinc-500'>
              {selectedTemplate.description}
            </p>
          </CardContent>
        </Card>

        {/* Photo Upload */}
        <Card className='border-zinc-800 bg-zinc-900/50'>
          <CardHeader className='pb-3'>
            <CardTitle className='flex items-center gap-2 text-base text-zinc-200'>
              <IconPhoto className='h-4 w-4 text-cyan-400' />
              Speaker Photo
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div className='rounded-lg border-2 border-dashed border-zinc-700 bg-zinc-800/30 p-6 text-center transition-colors hover:border-zinc-600'>
              <input
                type='file'
                accept='image/*'
                onChange={handlePhotoUpload}
                className='hidden'
                id='photo-upload'
              />
              <label htmlFor='photo-upload' className='cursor-pointer'>
                {photoUrl ? (
                  <div className='space-y-2'>
                    <img
                      src={photoUrl}
                      alt='Speaker'
                      className='mx-auto h-24 w-24 rounded-lg object-cover'
                    />
                    <p className='text-xs text-zinc-400'>
                      {photoFile?.name} — Click to change
                    </p>
                  </div>
                ) : (
                  <>
                    <IconUpload className='mx-auto h-8 w-8 text-zinc-500' />
                    <p className='mt-2 text-sm text-zinc-400'>
                      Upload speaker photo
                    </p>
                    <p className='text-xs text-zinc-600'>
                      PNG or JPG, used as background
                    </p>
                  </>
                )}
              </label>
            </div>

            <div>
              <Label className='text-xs text-zinc-400'>Author Name</Label>
              <Input
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className='mt-1 border-zinc-700 bg-zinc-800/50 text-zinc-200'
                placeholder='Dag Heward-Mills'
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Step 2: Add Quotes */}
      <Card className='border-zinc-800 bg-zinc-900/50'>
        <CardHeader className='pb-3'>
          <CardTitle className='flex items-center justify-between text-base text-zinc-200'>
            <span className='flex items-center gap-2'>
              Quote Batch
              {quotes.length > 0 && (
                <Badge
                  variant='outline'
                  className='border-cyan-400/20 text-xs text-cyan-400'
                >
                  {selectedQuotes.length} selected
                </Badge>
              )}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <Tabs defaultValue='saved'>
            <TabsList className='bg-zinc-800'>
              <TabsTrigger value='saved' className='gap-1.5 text-xs'>
                From Quotes Module
                {savedQuotes.length > 0 && (
                  <Badge
                    variant='outline'
                    className='ml-1 text-[10px] text-zinc-400'
                  >
                    {savedQuotes.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value='custom' className='gap-1.5 text-xs'>
                Custom Quote
              </TabsTrigger>
            </TabsList>

            <TabsContent value='saved' className='mt-3'>
              {isLoadingQuotes ? (
                <div className='flex items-center gap-2 py-4 text-sm text-zinc-500'>
                  <IconLoader2 className='h-4 w-4 animate-spin' />
                  Loading quotes from database...
                </div>
              ) : savedQuotes.length === 0 ? (
                <p className='py-4 text-sm text-zinc-500'>
                  No quotes found. Extract quotes in the Quotes module first.
                </p>
              ) : (
                <div className='space-y-2'>
                  <div className='flex items-center justify-between'>
                    <p className='text-xs text-zinc-500'>
                      {savedQuotes.length} quotes available
                    </p>
                    <Button
                      size='sm'
                      variant='outline'
                      onClick={addAllSavedQuotes}
                      className='gap-1 border-zinc-700 text-xs'
                    >
                      <IconPlus className='h-3 w-3' />
                      Add All
                    </Button>
                  </div>
                  <div className='max-h-48 space-y-1.5 overflow-y-auto'>
                    {savedQuotes.map((sq, i) => (
                      <div
                        key={i}
                        className='group flex items-center justify-between rounded-lg bg-zinc-800/50 p-2.5'
                      >
                        <div className='flex-1 pr-3'>
                          <p className='text-xs leading-relaxed text-zinc-300'>
                            &ldquo;
                            {sq.quote.length > 100
                              ? sq.quote.slice(0, 100) + '...'
                              : sq.quote}
                            &rdquo;
                          </p>
                          <div className='mt-1 flex items-center gap-2'>
                            <Badge
                              variant='outline'
                              className='text-[10px] text-zinc-500'
                            >
                              {sq.category}
                            </Badge>
                            <span className='text-[10px] text-zinc-600'>
                              {sq.bookTitle}
                            </span>
                          </div>
                        </div>
                        <Button
                          size='sm'
                          variant='ghost'
                          onClick={() => addSavedQuote(sq)}
                          className='h-7 shrink-0 gap-1 text-xs text-cyan-400 opacity-0 group-hover:opacity-100'
                        >
                          <IconPlus className='h-3 w-3' />
                          Add
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value='custom' className='mt-3 space-y-3'>
              <Textarea
                placeholder='Type your quote here...'
                value={customQuote}
                onChange={(e) => setCustomQuote(e.target.value)}
                className='min-h-[80px] border-zinc-700 bg-zinc-800/50 text-zinc-200 placeholder:text-zinc-600'
              />
              <Button
                size='sm'
                onClick={addCustomQuote}
                disabled={!customQuote.trim()}
                className='gap-1 bg-cyan-600 text-white hover:bg-cyan-500'
              >
                <IconPlus className='h-3 w-3' />
                Add to Batch
              </Button>
            </TabsContent>
          </Tabs>

          {/* Quote Batch List */}
          {quotes.length > 0 && (
            <>
              <Separator className='bg-zinc-800' />
              <div className='space-y-1.5'>
                <p className='text-xs font-medium text-zinc-400'>
                  Batch Queue ({quotes.length} quotes)
                </p>
                {quotes.map((q, i) => (
                  <div
                    key={i}
                    className='flex items-center gap-2 rounded-lg bg-zinc-800/30 p-2'
                  >
                    <button
                      onClick={() => toggleQuote(i)}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        q.selected
                          ? 'border-cyan-500 bg-cyan-500 text-white'
                          : 'border-zinc-600 bg-transparent'
                      }`}
                    >
                      {q.selected && <IconCheck className='h-3 w-3' />}
                    </button>
                    <p className='flex-1 truncate text-xs text-zinc-300'>
                      {q.text}
                    </p>
                    <button
                      onClick={() => removeQuote(i)}
                      className='text-zinc-600 hover:text-red-400'
                    >
                      <IconX className='h-3.5 w-3.5' />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Step 3: Preview & Generate */}
      <Card className='border-zinc-800 bg-zinc-900/50'>
        <CardHeader className='pb-3'>
          <CardTitle className='flex items-center justify-between text-base text-zinc-200'>
            <span>Preview & Generate</span>
            <div className='flex gap-2'>
              <Button
                onClick={handleBatchGenerate}
                disabled={
                  isGenerating || selectedQuotes.length === 0 || !photoUrl
                }
                className='gap-1 bg-cyan-600 text-white hover:bg-cyan-500'
              >
                {isGenerating ? (
                  <>
                    <IconLoader2 className='h-4 w-4 animate-spin' />
                    Generating...
                  </>
                ) : (
                  <>
                    <IconBrush className='h-4 w-4' />
                    Generate {selectedQuotes.length} Graphic
                    {selectedQuotes.length !== 1 ? 's' : ''}
                  </>
                )}
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Live Preview */}
          <div className='flex justify-center'>
            <div
              className='overflow-hidden rounded-lg border border-zinc-700'
              style={{
                width: '100%',
                maxWidth: '540px',
                aspectRatio: `${selectedTemplate.width} / ${selectedTemplate.height}`
              }}
            >
              <div
                ref={renderRef}
                style={{
                  width: `${selectedTemplate.width}px`,
                  height: `${selectedTemplate.height}px`,
                  position: 'relative',
                  overflow: 'hidden',
                  transform: `scale(${540 / selectedTemplate.width})`,
                  transformOrigin: 'top left',
                  ...selectedTemplate.bgStyle
                }}
              >
                {/* Photo */}
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt='Speaker'
                    style={{
                      ...selectedTemplate.photoStyle,
                      position:
                        selectedTemplate.photoPosition === 'full-bg' ||
                        selectedTemplate.photoPosition === 'bottom'
                          ? 'absolute'
                          : 'absolute',
                      left:
                        selectedTemplate.photoPosition === 'left'
                          ? 0
                          : undefined,
                      right:
                        selectedTemplate.photoPosition === 'right'
                          ? 0
                          : undefined,
                      bottom:
                        selectedTemplate.photoPosition === 'bottom'
                          ? 0
                          : undefined,
                      top:
                        selectedTemplate.photoPosition === 'full-bg' ||
                        selectedTemplate.photoPosition === 'left'
                          ? 0
                          : undefined,
                      zIndex: 1
                    }}
                    crossOrigin='anonymous'
                  />
                )}

                {/* Overlay gradient */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 2,
                    ...selectedTemplate.overlayStyle
                  }}
                />

                {/* Logo */}
                <div
                  style={{
                    position: 'absolute',
                    zIndex: 10,
                    ...(selectedTemplate.logoPosition === 'top-left' && {
                      top: 30,
                      left: 30
                    }),
                    ...(selectedTemplate.logoPosition === 'top-right' && {
                      top: 30,
                      right: 30
                    }),
                    ...(selectedTemplate.logoPosition === 'bottom-left' && {
                      bottom: 30,
                      left: 30
                    }),
                    ...(selectedTemplate.logoPosition === 'bottom-right' && {
                      bottom: 30,
                      right: 30
                    })
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <span
                      style={{
                        color: '#ffffff',
                        fontSize: '20px',
                        fontWeight: '800',
                        letterSpacing: '2px',
                        fontFamily: 'system-ui, sans-serif'
                      }}
                    >
                      DHMM
                    </span>
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: '#22d3ee',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <span
                        style={{
                          color: '#000',
                          fontSize: '10px',
                          fontWeight: '800'
                        }}
                      >
                        9
                      </span>
                    </div>
                  </div>
                  <p
                    style={{
                      color: 'rgba(255,255,255,0.5)',
                      fontSize: '8px',
                      letterSpacing: '1px',
                      marginTop: '2px',
                      fontFamily: 'system-ui, sans-serif'
                    }}
                  >
                    DAG HEWARD-MILLS MINISTRIES
                  </p>
                </div>

                {/* Quote Content */}
                <div style={selectedTemplate.quoteContainerStyle}>
                  {/* Decorative quote marks */}
                  {selectedTemplate.showQuoteMarks && (
                    <div
                      style={{
                        color: selectedTemplate.highlightColor,
                        fontSize: '80px',
                        lineHeight: '1',
                        fontFamily: 'Georgia, serif',
                        fontWeight: '700',
                        marginBottom: '-20px',
                        opacity: 0.9
                      }}
                    >
                      &#x201C;&#x201C;
                    </div>
                  )}

                  {/* Quote text */}
                  <p style={selectedTemplate.quoteStyle}>
                    {currentPreviewQuote?.text ||
                      'Your quote will appear here. Add quotes to the batch above.'}
                  </p>

                  {/* Author */}
                  <p
                    style={{
                      ...selectedTemplate.authorStyle,
                      marginTop: '20px'
                    }}
                  >
                    {currentPreviewQuote?.author || authorName}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {!photoUrl && (
            <p className='mt-3 text-center text-xs text-zinc-500'>
              Upload a speaker photo and add quotes to see the preview
            </p>
          )}
        </CardContent>
      </Card>

      {/* Step 4: Generated Results */}
      {generatedImages.length > 0 && (
        <Card className='border-zinc-800 bg-zinc-900/50'>
          <CardHeader className='pb-3'>
            <CardTitle className='flex items-center justify-between text-base text-zinc-200'>
              <span className='flex items-center gap-2'>
                Generated Graphics
                <Badge
                  variant='outline'
                  className='border-green-400/20 text-xs text-green-400'
                >
                  {generatedImages.length} ready
                </Badge>
              </span>
              <Button
                size='sm'
                onClick={downloadAll}
                className='gap-1 bg-cyan-600 text-white hover:bg-cyan-500'
              >
                <IconDownload className='h-3.5 w-3.5' />
                Download All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-2 gap-3 md:grid-cols-3'>
              {generatedImages.map((img, i) => (
                <div
                  key={i}
                  className='group relative overflow-hidden rounded-lg border border-zinc-700'
                >
                  <img
                    src={img.dataUrl}
                    alt={`Quote graphic ${i + 1}`}
                    className='w-full'
                  />
                  <div className='absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100'>
                    <Button
                      size='sm'
                      onClick={() => downloadImage(img.dataUrl, i)}
                      className='gap-1 bg-cyan-600 text-white'
                    >
                      <IconDownload className='h-3 w-3' />
                      Download
                    </Button>
                  </div>
                  <div className='absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 to-transparent p-2'>
                    <p className='truncate text-[10px] text-zinc-300'>
                      {img.quoteText.slice(0, 50)}...
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
