import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
    IconRocket, IconBook, IconArrowRight, 
    IconStar, IconArrowUpRight, IconStore,
    IconShieldCheck, IconWallet
} from '../constants';
import { Button } from '../components/ui/button';
import { cn } from '../lib/utils';
import { EBook } from '../types';

const { useNavigate } = ReactRouterDOM as any;

const MOCK_BOOKS: EBook[] = [
    { id: '1', title: "Becoming QuantumNatural", author: "@iamyash.io", price: 2999, genre: "Self-Help", coverImageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format", description: "Unlock your cognitive potential with quantum-natural methodologies.", publicationDate: "2026", sellerId: "system" },
    { id: '2', title: "The Silent Garden", author: "Elena Voss", price: 1299, genre: "Fiction", coverImageUrl: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?w=800&auto=format", description: "A journey through the hidden whispers of nature.", publicationDate: "2026", sellerId: "system" },
    { id: '3', title: "Modern Structures", author: "Marcus Chen", price: 1999, genre: "Design", coverImageUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&auto=format", description: "The intersection of biological intelligence and digital form.", publicationDate: "2026", sellerId: "system" },
];

const HomePage: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-zinc-950 text-foreground selection:bg-emerald-500/30 overflow-x-hidden">
            
            <section className="relative min-h-screen flex flex-col items-center justify-center pt-32 px-6 overflow-hidden">
                <div className="absolute inset-0 bg-dot-matrix opacity-[0.2]" />
                
                {/* Premium Glow Effects */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[800px] h-[300px] bg-emerald-900/20 rounded-full blur-[100px] pointer-events-none" />

                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 flex flex-col items-center w-full max-w-5xl text-center"
                >
                    <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full glass-card mb-8 animate-fade-in group cursor-pointer hover:bg-white/5 transition-colors">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-400">Ebookstall Premium</span>
                    </div>

                    <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-8 leading-[1.05] text-zinc-100">
                        The marketplace for <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600 glow-text">
                            digital creators.
                        </span>
                    </h1>
                    
                    <p className="text-zinc-400 text-lg md:text-2xl max-w-2xl mb-12 leading-relaxed font-medium">
                        Upload your PDF, set your price, and keep 70% of every sale. The most beautiful way to sell ebooks directly to your audience.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-6">
                        <Button 
                          onClick={() => navigate('/dashboard')}
                          className="h-14 px-10 rounded-2xl bg-emerald-500 text-zinc-950 hover:bg-emerald-400 text-sm font-black uppercase tracking-widest transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(16,185,129,0.4)] flex items-center gap-3"
                        >
                            Start Selling <IconArrowUpRight className="w-5 h-5" />
                        </Button>
                        <Button 
                          variant="ghost"
                          onClick={() => navigate('/store')}
                          className="h-14 px-10 rounded-2xl glass-card text-zinc-100 hover:bg-white/10 text-sm font-black uppercase tracking-widest transition-all flex items-center gap-3"
                        >
                            Browse Store <IconStore className="w-5 h-5 text-zinc-400" />
                        </Button>
                    </div>
                </motion.div>

                {/* Decorative 3D Showcase */}
                <motion.div 
                    initial={{ opacity: 0, y: 100, rotateX: 20 }}
                    animate={{ opacity: 1, y: 40, rotateX: 0 }}
                    transition={{ duration: 1.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-24 w-full max-w-6xl mx-auto px-4 perspective-1000"
                >
                    <div className="rounded-3xl border border-white/10 glass-panel shadow-2xl overflow-hidden aspect-[21/9] relative group transform-gpu">
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 z-10" />
                        
                        <div className="absolute inset-0 flex items-end justify-center p-12 z-20">
                            <div className="flex gap-8 items-end justify-center perspective-1000">
                                {MOCK_BOOKS.map((book, i) => (
                                    <motion.div
                                        key={book.id}
                                        initial={{ y: 50, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.5 + (i * 0.2), duration: 0.8 }}
                                        className={cn(
                                            "relative rounded-xl overflow-hidden border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-transform duration-700 hover:-translate-y-10 cursor-pointer",
                                            i === 1 ? "w-64 h-96 z-30" : "w-56 h-80 z-20 opacity-60 blur-[2px] hover:blur-none hover:opacity-100"
                                        )}
                                        onClick={() => navigate('/store')}
                                    >
                                        <img src={book.coverImageUrl} className="w-full h-full object-cover" alt="" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </section>

            <section className="py-40 px-6 relative z-20 bg-zinc-950">
                <div className="max-w-7xl mx-auto">
                    <header className="text-center mb-24 space-y-6">
                        <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-zinc-100">Pure Digital Commerce.</h2>
                        <p className="text-zinc-400 text-xl max-w-2xl mx-auto font-medium">
                            The most elegant pipeline between your creative work and your audience. No friction, just results.
                        </p>
                    </header>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { title: "Rapid Publishing", desc: "Upload your PDF and generate a beautiful storefront listing in seconds. We handle the heavy lifting.", icon: IconRocket },
                            { title: "Frictionless Checkout", desc: "High-conversion Razorpay integration means your customers can purchase with zero hassle.", icon: IconWallet },
                            { title: "Fair Revenue Split", desc: "You keep 70% of every sale, paid out directly. Complete transparency in your dashboard.", icon: IconShieldCheck }
                        ].map((feature, i) => (
                            <div key={i} className="p-10 rounded-3xl glass-card hover:bg-white/[0.06] transition-all group duration-500">
                                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-8 text-emerald-400 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-zinc-950 transition-all duration-500 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                                    <feature.icon className="w-6 h-6" />
                                </div>
                                <h3 className="text-2xl font-black mb-4 text-zinc-100 tracking-tight group-hover:text-emerald-400 transition-colors">{feature.title}</h3>
                                <p className="text-zinc-400 leading-relaxed font-medium text-base">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-40 px-6 text-center relative overflow-hidden bg-zinc-950 border-t border-white/5">
                 <div className="absolute inset-0 bg-emerald-500/5" />
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[800px] h-[400px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
                 
                 <div className="max-w-4xl mx-auto relative z-10 space-y-12">
                    <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-zinc-100">Own your audience.</h2>
                    <p className="text-zinc-300 text-xl md:text-2xl font-medium max-w-2xl mx-auto">
                        Join the platform where authors retain control and maximize their digital reach.
                    </p>
                    <div className="pt-8">
                        <Button 
                          onClick={() => navigate('/login')}
                          className="h-16 px-12 rounded-2xl bg-zinc-100 text-zinc-950 hover:bg-emerald-400 hover:text-zinc-950 text-sm font-black uppercase tracking-[0.2em] transition-all shadow-xl hover:scale-105"
                        >
                            Create Seller Account
                        </Button>
                    </div>
                 </div>
            </section>

        </div>
    );
};

export default HomePage;
