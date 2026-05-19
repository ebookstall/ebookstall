import React from 'react';
import { motion } from 'framer-motion';
import { EBook } from '../types';
import { useAppContext } from '../contexts/AppContext';
import { IconArrowUpRight, IconDownload } from '../constants'; 
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { cn } from '../lib/utils';

interface BookCardProps {
  book: EBook;
  onViewDetails?: (bookId: string) => void;
  isPurchased?: boolean;
}

const BookCard: React.FC<BookCardProps> = ({ book, onViewDetails, isPurchased }) => {
  const { addToCart } = useAppContext();

  const isFree = book.price === 0;

  const handleAction = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    if (isPurchased) {
        alert("Preparing secure download link...");
        return;
    }
    if (isFree) {
        alert("Ebook added to your library.");
    } else {
        addToCart(book);
    }
  };
  
  const handleCardClick = () => {
    if (onViewDetails) onViewDetails(book.id);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="group relative cursor-pointer flex flex-col h-full overflow-visible"
      onClick={handleCardClick}
    >
        {/* Card Body - using glass-card from our new CSS */}
        <div className="glass-card rounded-2xl flex flex-col h-full overflow-hidden transition-all duration-500 group-hover:border-white/10 group-hover:bg-white/[0.06] group-hover:shadow-[0_0_40px_rgba(255,255,255,0.05)]">
            
            {/* Cover Section (Cinematic Aspect Ratio) */}
            <div className="aspect-[3/4] overflow-hidden relative bg-zinc-950">
                <img 
                    src={book.coverImageUrl} 
                    className="w-full h-full object-cover transition-transform duration-1000 ease-[0.16,1,0.3,1] group-hover:scale-110" 
                    alt={book.title} 
                />
                
                {/* Advanced Light Leak / Glossy Overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-transparent to-white/10 opacity-60 group-hover:opacity-40 transition-opacity duration-500" />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-t from-emerald-500/20 via-transparent to-transparent pointer-events-none mix-blend-screen" />
                
                {/* Floating Badge */}
                <div className="absolute top-4 right-4 translate-y-0 md:translate-y-2 opacity-100 md:opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
                    <Badge className="bg-black/50 backdrop-blur-xl border border-white/20 px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] text-white shadow-xl">
                        {book.genre}
                    </Badge>
                </div>

                {/* View Details CTA Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 z-10 bg-black/20 backdrop-blur-[2px]">
                    <div className="w-14 h-14 rounded-full bg-white text-black flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.3)] transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-[0.16,1,0.3,1]">
                        <IconArrowUpRight className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-5 md:p-6 flex flex-col flex-grow relative">
                
                {/* Gradient divider line */}
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                <div className="space-y-1 mb-6">
                  <h3 className="text-zinc-100 text-lg font-black tracking-tight line-clamp-1 group-hover:text-emerald-400 transition-colors duration-300">
                      {book.title}
                  </h3>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em]">
                      By {book.author}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between">
                    <span className="text-xl font-black tracking-tighter text-zinc-100">
                        {isPurchased ? 'Owned' : (isFree ? 'Free' : `$${(book.price / 100).toFixed(2)}`)}
                    </span>
                    
                    <Button 
                        size="sm"
                        variant={isPurchased ? "default" : "outline"}
                        onClick={handleAction}
                        className={cn(
                            "h-12 md:h-10 px-4 md:px-5 rounded-xl text-[10px] font-black uppercase tracking-[0.1em] transition-all duration-300 z-20 relative shadow-lg",
                            isPurchased 
                                ? "bg-white text-black hover:bg-zinc-200 hover:scale-105"
                                : "bg-zinc-900/80 border-white/20 text-zinc-300 hover:text-white hover:bg-emerald-500 hover:border-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                        )}
                    >
                        {isPurchased ? (
                            <>
                                <IconDownload className="w-3.5 h-3.5 mr-2" />
                                Download
                            </>
                        ) : (
                            isFree ? 'Get Free' : 'Acquire'
                        )}
                    </Button>
                </div>
            </div>
        </div>
    </motion.div>
  );
};

export default BookCard;
