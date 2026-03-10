'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import {
  IconQuote,
  IconFileText,
  IconUpload,
  IconLoader2,
  IconCopy,
  IconSparkles,
  IconStar,
  IconStarFilled,
  IconFilter,
  IconSearch,
  IconDownload,
  IconCheck
} from '@tabler/icons-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  extractQuotesFromText,
  extractTextFromPdf,
  type ExtractedQuote
} from '../actions';

export default function QuotesClient() {
  const [activeTab, setActiveTab] = useState('paste');
  const [text, setText] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [quoteCount, setQuoteCount] = useState([10]);
  const [quotes, setQuotes] = useState<ExtractedQuote[]>([]);
  const [isProcessing, startProcessing] = useTransition();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isPdfExtracting, setIsPdfExtracting] = useState(false);

  // Filter state
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [sortBy, setSortBy] = useState<'score' | 'category'>('score');

  const categories = Array.from(
    new Set(quotes.map((q) => q.category?.toLowerCase() || 'general'))
  );

  const filteredQuotes = quotes
    .filter((q) => {
      if (
        categoryFilter !== 'all' &&
        q.category?.toLowerCase() !== categoryFilter
      )
        return false;
      if (
        searchFilter &&
        !q.quote.toLowerCase().includes(searchFilter.toLowerCase())
      )
        return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.impact_score - a.impact_score;
      return (a.category || '').localeCompare(b.category || '');
    });

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.txt')) {
      toast.error('Please upload a PDF or TXT file.');
      return;
    }

    setPdfFile(file);

    if (file.name.endsWith('.txt')) {
      const content = await file.text();
      setText(content);
      if (!bookTitle) setBookTitle(file.name.replace('.txt', ''));
      toast.success('Text file loaded!');
      return;
    }

    // For PDF, extract text server-side
    setIsPdfExtracting(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const result = await extractTextFromPdf(formData);
      setText(result.text);
      if (!bookTitle) setBookTitle(file.name.replace('.pdf', ''));
      toast.success(
        `PDF loaded: ${result.pageCount} pages, ${result.text.length.toLocaleString()} characters`
      );
    } catch (error) {
      toast.error(
        'Failed to extract text from PDF. Try pasting the text instead.'
      );
    } finally {
      setIsPdfExtracting(false);
    }
  };

  const handleExtract = () => {
    if (!text.trim()) {
      toast.error('Please provide book text to analyze.');
      return;
    }
    if (!bookTitle.trim()) {
      toast.error('Please enter the book title.');
      return;
    }

    startProcessing(async () => {
      try {
        const result = await extractQuotesFromText(
          text,
          bookTitle,
          quoteCount[0]
        );
        setQuotes(result.quotes);
        toast.success(
          `Extracted ${result.quotes.length} quotes from "${bookTitle}"!`
        );
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Failed to extract quotes'
        );
      }
    });
  };

  const copyQuote = (quote: string) => {
    navigator.clipboard.writeText(quote);
    toast.success('Quote copied to clipboard!');
  };

  const copyAllQuotes = () => {
    const allText = filteredQuotes
      .map((q, i) => `${i + 1}. "${q.quote}" — ${bookTitle}`)
      .join('\n\n');
    navigator.clipboard.writeText(allText);
    toast.success(`${filteredQuotes.length} quotes copied!`);
  };

  const exportAsJson = () => {
    const data = {
      bookTitle,
      extractedAt: new Date().toISOString(),
      quotes: filteredQuotes
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quotes-${bookTitle.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Quotes exported as JSON!');
  };

  const renderStars = (score: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const filled = score >= i * 2;
      stars.push(
        filled ? (
          <IconStarFilled key={i} className='h-3 w-3 text-amber-400' />
        ) : (
          <IconStar key={i} className='h-3 w-3 text-zinc-600' />
        )
      );
    }
    return stars;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      faith: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
      prayer: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
      leadership: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
      evangelism: 'text-green-400 bg-green-400/10 border-green-400/20',
      loyalty: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
      love: 'text-pink-400 bg-pink-400/10 border-pink-400/20',
      worship: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
      ministry: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20'
    };
    return (
      colors[category.toLowerCase()] ||
      'text-zinc-400 bg-zinc-400/10 border-zinc-400/20'
    );
  };

  return (
    <div className='space-y-6'>
      {/* Input Section */}
      <Card className='border-zinc-800 bg-zinc-900/50'>
        <CardHeader className='pb-4'>
          <CardTitle className='flex items-center gap-2 text-base text-zinc-200'>
            <IconSparkles className='h-4 w-4 text-cyan-400' />
            Extract Quotes
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex gap-3'>
            <div className='flex-1'>
              <Label className='text-xs text-zinc-400'>Book Title</Label>
              <Input
                placeholder='e.g. "Loyalty and Disloyalty"'
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                className='mt-1 border-zinc-700 bg-zinc-800/50 text-zinc-200'
              />
            </div>
            <div className='w-48'>
              <Label className='text-xs text-zinc-400'>
                Number of Quotes: {quoteCount[0]}
              </Label>
              <div className='mt-3 px-1'>
                <Slider
                  value={quoteCount}
                  onValueChange={setQuoteCount}
                  min={3}
                  max={20}
                  step={1}
                  className='w-full'
                />
              </div>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className='bg-zinc-800'>
              <TabsTrigger value='paste' className='gap-1.5'>
                <IconFileText className='h-3.5 w-3.5' />
                Paste Text
              </TabsTrigger>
              <TabsTrigger value='upload' className='gap-1.5'>
                <IconUpload className='h-3.5 w-3.5' />
                Upload File
              </TabsTrigger>
            </TabsList>

            <TabsContent value='paste' className='mt-3'>
              <Textarea
                placeholder='Paste book text here... The AI will identify the most powerful, shareable quotes.'
                value={text}
                onChange={(e) => setText(e.target.value)}
                className='min-h-[200px] border-zinc-700 bg-zinc-800/50 text-zinc-200 placeholder:text-zinc-600'
              />
              <p className='mt-1 text-xs text-zinc-500'>
                {text.length.toLocaleString()} characters
              </p>
            </TabsContent>

            <TabsContent value='upload' className='mt-3'>
              <div className='rounded-lg border-2 border-dashed border-zinc-700 bg-zinc-800/30 p-8 text-center transition-colors hover:border-zinc-600'>
                <input
                  type='file'
                  accept='.pdf,.txt'
                  onChange={handlePdfUpload}
                  className='hidden'
                  id='file-upload'
                  disabled={isPdfExtracting}
                />
                <label htmlFor='file-upload' className='cursor-pointer'>
                  {isPdfExtracting ? (
                    <>
                      <IconLoader2 className='mx-auto h-8 w-8 animate-spin text-cyan-400' />
                      <p className='mt-2 text-sm text-zinc-400'>
                        Extracting text from PDF...
                      </p>
                    </>
                  ) : pdfFile ? (
                    <>
                      <IconCheck className='mx-auto h-8 w-8 text-green-400' />
                      <p className='mt-2 text-sm text-zinc-300'>
                        {pdfFile.name}
                      </p>
                      <p className='text-xs text-zinc-500'>
                        {text.length.toLocaleString()} characters extracted.
                        Click to upload a different file.
                      </p>
                    </>
                  ) : (
                    <>
                      <IconUpload className='mx-auto h-8 w-8 text-zinc-500' />
                      <p className='mt-2 text-sm text-zinc-400'>
                        Click to upload a PDF or TXT file
                      </p>
                      <p className='text-xs text-zinc-600'>
                        Max 10MB. Text will be extracted automatically.
                      </p>
                    </>
                  )}
                </label>
              </div>
              {text && activeTab === 'upload' && (
                <p className='mt-2 text-xs text-zinc-500'>
                  {text.length.toLocaleString()} characters ready for analysis
                </p>
              )}
            </TabsContent>
          </Tabs>

          <Button
            onClick={handleExtract}
            disabled={isProcessing || !text.trim() || !bookTitle.trim()}
            className='w-full bg-cyan-600 text-white hover:bg-cyan-500'
          >
            {isProcessing ? (
              <>
                <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
                Extracting Quotes...
              </>
            ) : (
              <>
                <IconQuote className='mr-2 h-4 w-4' />
                Extract {quoteCount[0]} Quotes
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
                AI is reading your book...
              </p>
              <p className='text-xs text-cyan-400/60'>
                Finding the most powerful, shareable quotes
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Section */}
      {quotes.length > 0 && !isProcessing && (
        <div className='space-y-4'>
          {/* Filter Bar */}
          <div className='flex flex-wrap items-center gap-3'>
            <div className='relative flex-1'>
              <IconSearch className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500' />
              <Input
                placeholder='Search quotes...'
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className='border-zinc-700 bg-zinc-800/50 pl-9 text-zinc-200'
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className='w-40 border-zinc-700 bg-zinc-800/50'>
                <IconFilter className='mr-1 h-3 w-3' />
                <SelectValue placeholder='Category' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className='flex gap-1'>
              <Button
                size='sm'
                variant='outline'
                onClick={copyAllQuotes}
                className='gap-1 border-zinc-700 text-zinc-400'
              >
                <IconCopy className='h-3 w-3' />
                Copy All
              </Button>
              <Button
                size='sm'
                variant='outline'
                onClick={exportAsJson}
                className='gap-1 border-zinc-700 text-zinc-400'
              >
                <IconDownload className='h-3 w-3' />
                Export
              </Button>
            </div>
          </div>

          <p className='text-xs text-zinc-500'>
            Showing {filteredQuotes.length} of {quotes.length} quotes from
            &ldquo;{bookTitle}&rdquo;
          </p>

          {/* Quote Cards Grid */}
          <div className='grid gap-3 md:grid-cols-2'>
            {filteredQuotes.map((quote, index) => (
              <Card
                key={index}
                className='group border-zinc-800 bg-zinc-900/50 transition-colors hover:border-zinc-700'
              >
                <CardContent className='p-4'>
                  <div className='mb-3 flex items-start justify-between'>
                    <Badge
                      variant='outline'
                      className={`text-xs ${getCategoryColor(quote.category || 'general')}`}
                    >
                      {quote.category || 'General'}
                    </Badge>
                    <div className='flex items-center gap-0.5'>
                      {renderStars(quote.impact_score)}
                    </div>
                  </div>

                  <blockquote className='mb-3 text-sm leading-relaxed text-zinc-300'>
                    &ldquo;{quote.quote}&rdquo;
                  </blockquote>

                  <div className='flex items-center justify-between'>
                    <span className='text-xs text-zinc-600'>
                      {quote.page_hint && `~${quote.page_hint}`}
                    </span>
                    <button
                      onClick={() => copyQuote(quote.quote)}
                      className='rounded p-1.5 text-zinc-600 opacity-0 transition-all group-hover:opacity-100 hover:bg-zinc-800 hover:text-zinc-300'
                    >
                      <IconCopy className='h-3.5 w-3.5' />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
