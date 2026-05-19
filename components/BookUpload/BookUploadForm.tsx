import React, { useState } from 'react';
import { EBook, UserType } from '../../types';
import { IconUpload, IconWallet, IconRocket, IconCheck, IconX } from '../../constants';
import { useAppContext } from '../../contexts/AppContext';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface BookUploadFormProps {
  onBookUploaded: (book: EBook) => void; 
}

const BookUploadForm: React.FC<BookUploadFormProps> = ({ onBookUploaded }) => {
  const { currentUser, userType } = useAppContext();
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  
  const [monetizationType, setMonetizationType] = useState<'paid' | 'free'>('paid');
  const [price, setPrice] = useState('');
  
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files ? e.target.files[0] : null;
      setFile(selectedFile);
      setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    
    if (!title || !author || !description || !genre || !file) {
        setFormError("All fields and a PDF file are required.");
        return;
    }

    let finalPrice = 0;
    if (monetizationType === 'paid') {
        if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
            setFormError("Please enter a valid listing price.");
            return;
        }
        finalPrice = parseFloat(price);
    }

    setIsProcessingFile(true);

    const currentSellerId = (currentUser && userType === UserType.SELLER) ? currentUser.id : 'unknown_seller_id';

    let pdfDataUrl = undefined;
    try {
        pdfDataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    } catch (err) {
        setFormError("Failed to process the PDF document. Please try again.");
        setIsProcessingFile(false);
        return;
    }

    // Give a small delay to simulate cloud processing for a premium feel
    await new Promise(r => setTimeout(r, 1200));

    const newBook: EBook = {
      id: `asset-${Date.now()}-${Math.random().toString(36).substring(2,7)}`,
      title,
      author,
      description,
      genre,
      price: finalPrice,
      coverImageUrl: coverImageUrl || `https://picsum.photos/seed/${encodeURIComponent(title)}/800/1200`,
      sellerId: currentSellerId, 
      publicationDate: new Date().toISOString().split('T')[0],
      pdfUrl: pdfDataUrl 
    };

    onBookUploaded(newBook);
    
    // Reset
    setTitle(''); setAuthor(''); setDescription(''); setGenre(''); setPrice(''); setCoverImageUrl(''); setFile(null);
    setIsProcessingFile(false);
  };

  return (
    <div className="glass-panel rounded-3xl p-6 lg:p-14 relative overflow-hidden accent-glow">
      {/* Decorative ambient background */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500/50 to-emerald-500/0" />
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
      
      <header className="mb-12 pb-8 border-b border-white/5 relative z-10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                    <IconUpload className="w-4 h-4 text-emerald-400" />
                </div>
                <h2 className="text-3xl font-black text-zinc-100 tracking-tighter">Initialize Asset</h2>
            </div>
            <p className="text-zinc-500 text-sm font-medium ml-11">Prepare your digital publication for global distribution.</p>
          </div>
      </header>
          
      <AnimatePresence>
        {formError && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="p-5 mb-10 text-red-400 bg-red-950/30 border border-red-500/20 text-xs font-bold rounded-xl flex items-center gap-4 backdrop-blur-sm"
            >
               <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center">
                 <IconX className="w-4 h-4 text-red-500" />
               </div>
               {formError}
            </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-12 relative z-10">
          
          {/* File Upload Dropzone */}
          <div className="space-y-4">
              <label className="premium-label">Primary Document (PDF)</label>
              <div className={cn(
                "relative h-56 border-2 border-dashed transition-all duration-500 flex flex-col items-center justify-center gap-4 group rounded-2xl overflow-hidden",
                file ? "border-emerald-500/50 bg-emerald-500/5" : "bg-zinc-950/40 border-zinc-800 hover:border-emerald-500/30 hover:bg-zinc-900/60"
              )}>
                <label htmlFor="ebookFile" className="flex flex-col items-center justify-center cursor-pointer w-full h-full p-8 z-10 relative">
                    <motion.div 
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        whileTap={{ scale: 0.95 }}
                        className={cn(
                            "w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-2xl transition-all duration-500",
                            file ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400" : "bg-zinc-900 border border-zinc-800 text-zinc-400 group-hover:text-zinc-100"
                        )}
                    >
                        {file ? <IconCheck className="w-7 h-7" /> : <IconUpload className="w-7 h-7"/>}
                    </motion.div>
                    
                    <span className={cn(
                        "text-lg font-black tracking-tight mb-2 transition-colors",
                        file ? "text-emerald-400" : "text-zinc-300"
                    )}>
                        {file ? file.name : "Drop PDF Document Here"}
                    </span>
                    <span className="text-xs text-zinc-500 font-bold uppercase tracking-[0.2em]">
                        {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB • Click to replace` : "Or click to browse files"}
                    </span>
                    <input type="file" id="ebookFile" accept="application/pdf" onChange={handleFileChange} className="hidden" />
                </label>
                
                {/* Ambient glow in dropzone */}
                {file && <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/10 to-transparent pointer-events-none" />}
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="space-y-2">
                <label htmlFor="title" className="premium-label">Asset Title</label>
                <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} required className="premium-input" placeholder="e.g. Modern Web Architecture"/>
             </div>
             <div className="space-y-2">
                <label htmlFor="author" className="premium-label">Primary Author</label>
                <input type="text" id="author" value={author} onChange={e => setAuthor(e.target.value)} required className="premium-input" placeholder="e.g. @yourusername"/>
             </div>
          </div>

          <div className="space-y-2">
             <div className="flex items-center justify-between mb-2">
                 <label htmlFor="description" className="premium-label !mb-0">Executive Summary</label>
                 <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">{description.length}/500</span>
             </div>
             <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={4} required className="premium-input min-h-[140px] resize-none leading-relaxed" placeholder="Provide a compelling summary that converts readers..."/>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="space-y-2">
                <label htmlFor="genre" className="premium-label">Classification</label>
                <input type="text" id="genre" value={genre} onChange={e => setGenre(e.target.value)} required className="premium-input" placeholder="e.g. Technology, Fiction..."/>
             </div>
             
             <div className="space-y-2">
                <label className="premium-label">Revenue Model</label>
                <div className="grid grid-cols-2 gap-4">
                    <button type="button" onClick={() => setMonetizationType('paid')} className={cn(
                        "h-[52px] rounded-xl transition-all flex items-center justify-center gap-3 border shadow-sm",
                        monetizationType === 'paid' 
                            ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-black' 
                            : 'bg-zinc-950/50 text-zinc-500 border-zinc-800 hover:border-zinc-600 font-bold'
                    )}>
                        <IconWallet className="w-4 h-4"/>
                        <span className="text-xs uppercase tracking-widest">Premium</span>
                    </button>
                    <button type="button" onClick={() => setMonetizationType('free')} className={cn(
                        "h-[52px] rounded-xl transition-all flex items-center justify-center gap-3 border shadow-sm",
                        monetizationType === 'free' 
                            ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-black' 
                            : 'bg-zinc-950/50 text-zinc-500 border-zinc-800 hover:border-zinc-600 font-bold'
                    )}>
                        <IconRocket className="w-4 h-4"/>
                        <span className="text-xs uppercase tracking-widest">Free</span>
                    </button>
                </div>
             </div>
          </div>

          <AnimatePresence>
              {monetizationType === 'paid' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                      <div className="bg-zinc-950/60 p-8 rounded-2xl border border-zinc-800/50 shadow-inner">
                          <label htmlFor="price" className="premium-label text-emerald-500 mb-4">Listing Price (USD)</label>
                          <div className="relative">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-black">$</span>
                              <input type="number" id="price" value={price} onChange={e => setPrice(e.target.value)} className="premium-input pl-10 text-xl font-bold text-emerald-400 placeholder:text-zinc-700" placeholder="0.00" step="0.01"/>
                          </div>
                          <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mt-4">You keep 70% of every transaction.</p>
                      </div>
                  </motion.div>
              )}
          </AnimatePresence>
          
          <div className="space-y-2">
              <label className="premium-label">Cover Artwork URL</label>
              <div className="flex gap-4">
                  <input type="url" value={coverImageUrl} onChange={e => setCoverImageUrl(e.target.value)} required className="premium-input flex-1" placeholder="https://source.unsplash.com/random/800x1200"/>
                  {coverImageUrl && (
                      <div className="w-14 h-14 rounded-lg overflow-hidden border border-zinc-800 shrink-0">
                          <img src={coverImageUrl} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                  )}
              </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex justify-end">
              <button 
                type="submit" 
                disabled={isProcessingFile}
                className={cn(
                    "w-full md:w-auto px-12 h-14 rounded-xl transition-all flex items-center justify-center gap-4 text-xs font-black uppercase tracking-[0.2em] shadow-xl",
                    isProcessingFile 
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-wait" 
                        : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 hover:shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:-translate-y-1"
                )}
              >
                {isProcessingFile ? (
                    <>
                        <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                        Encrypting & Publishing...
                    </>
                ) : (
                    <>
                        Initialize Distribution
                        <IconArrowRight className="w-4 h-4" />
                    </>
                )}
              </button>
          </div>
      </form>
    </div>
  );
};

// Add missing icon 
const IconArrowRight = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
    </svg>
);

export default BookUploadForm;
