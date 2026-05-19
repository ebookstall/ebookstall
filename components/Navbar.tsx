import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { useAppContext } from '../contexts/AppContext';
import { IconMenu, IconX, IconShoppingCart, IconStore } from '../constants';
import { Button } from '../components/ui/button';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const { Link, useNavigate, useLocation } = ReactRouterDOM as any;

const Navbar: React.FC = () => {
  const { currentUser, cart } = useAppContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 w-full z-[100] transition-all duration-300",
      scrolled ? "h-14 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800" : "h-20 bg-transparent border-b border-transparent"
    )}>
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
            {/* Brand Identity */}
            <Link to="/" className="flex items-center gap-3 group">
                <div className="w-7 h-7 bg-zinc-100 rounded flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-lg">
                    <span className="text-zinc-950 font-black text-[10px]">E</span>
                </div>
                <span className="text-base font-bold tracking-tighter text-zinc-100">EbookStall</span>
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center gap-8 h-full">
                <div className="flex items-center gap-8 h-full">
                    <Link to="/store" className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 hover:text-zinc-100 transition-all group py-2">
                        <IconStore className="w-4 h-4 group-hover:scale-110 transition-transform text-zinc-600 group-hover:text-zinc-100" />
                        Marketplace
                    </Link>
                    <Link to="/pricing" className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 hover:text-zinc-100 transition-all py-2">
                        Pricing
                    </Link>
                </div>
                
                <div className="h-6 w-px bg-zinc-800/50" />

                <div className="flex items-center gap-6">
                    <button 
                        onClick={() => navigate('/checkout')}
                        className="relative group w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-900/50 border border-zinc-800 text-zinc-500 hover:text-zinc-100 hover:border-zinc-100 hover:bg-zinc-100 hover:text-zinc-950 transition-all duration-300 shadow-xl"
                        title="View Cart"
                    >
                        <IconShoppingCart className="w-4 h-4 transition-transform duration-500 group-hover:scale-110" />
                        {cart.length > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 bg-zinc-100 text-zinc-950 w-5 h-5 text-[9px] font-black flex items-center justify-center rounded-full border-2 border-zinc-950 shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                                {cart.length}
                            </span>
                        )}
                    </button>

                    {currentUser ? (
                        <div className="flex items-center gap-4">
                            <Link to="/dashboard" className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 hover:text-zinc-100 transition-all">Dashboard</Link>
                            <Button 
                              onClick={() => navigate('/dashboard')}
                              className="rounded-lg h-9 px-5 bg-zinc-100 text-zinc-950 hover:bg-white text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl"
                            >
                              Sell Ebooks
                            </Button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-6">
                           <Link to="/login" className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 hover:text-zinc-100 transition-all">Login</Link>
                           <Button 
                             onClick={() => navigate('/login')}
                             className="rounded-lg h-9 px-5 bg-zinc-100 text-zinc-950 hover:bg-white text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl"
                           >
                             Get Started
                           </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile Trigger */}
            <button 
                className="md:hidden w-8 h-8 rounded bg-zinc-900 flex items-center justify-center border border-zinc-800 text-zinc-100 active:scale-95 transition-all"
                onClick={() => setMobileMenuOpen(true)}
            >
                <IconMenu className="w-4 h-4"/>
            </button>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
            {mobileMenuOpen && (
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="fixed inset-0 z-[200] bg-zinc-950 flex flex-col p-8 overflow-hidden"
                >
                    <div className="flex justify-between items-center mb-16">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-zinc-100 rounded flex items-center justify-center">
                                <span className="text-zinc-950 font-black text-sm">E</span>
                            </div>
                            <span className="text-lg font-bold tracking-tighter text-zinc-100">EbookStall</span>
                        </div>
                        <button onClick={() => setMobileMenuOpen(false)} className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-100">
                            <IconX className="w-5 h-5"/>
                        </button>
                    </div>

                    <div className="flex flex-col gap-8 flex-1">
                        {[
                            { label: "Marketplace", href: "/store" },
                            { label: "Pricing", href: "/pricing" },
                            { label: "Dashboard", href: "/dashboard" }
                        ].map((link) => (
                            <Link 
                                key={link.href}
                                to={link.href} 
                                onClick={() => setMobileMenuOpen(false)} 
                                className="text-3xl font-bold text-zinc-100 hover:text-zinc-500 transition-colors tracking-tight"
                            >
                                {link.label}
                            </Link>
                        ))}
                        
                        <div className="h-px bg-zinc-800 my-4" />

                        <Link 
                            to="/checkout" 
                            onClick={() => setMobileMenuOpen(false)} 
                            className="flex items-center justify-between text-3xl font-bold text-zinc-100 hover:text-zinc-500 transition-colors tracking-tight group"
                        >
                            <div className="flex items-center gap-4">
                                <IconShoppingCart className="w-8 h-8 group-hover:scale-110 transition-transform" />
                                Cart
                            </div>
                            {cart.length > 0 && (
                                <span className="bg-zinc-100 text-zinc-950 px-3 py-1 text-sm font-black flex items-center justify-center rounded-full">
                                    {cart.length}
                                </span>
                            )}
                        </Link>
                    </div>

                    <div className="mt-auto pt-8 border-t border-zinc-800">
                        {currentUser ? (
                            <Button 
                                onClick={() => { setMobileMenuOpen(false); navigate('/dashboard'); }}
                                className="w-full h-14 rounded-md bg-zinc-100 text-zinc-950 text-lg font-bold transition-all"
                            >
                                Open Dashboard
                            </Button>
                        ) : (
                            <Button 
                                onClick={() => { setMobileMenuOpen(false); navigate('/login'); }}
                                className="w-full h-14 rounded-md bg-zinc-100 text-zinc-950 text-lg font-bold transition-all"
                            >
                                Get Started
                            </Button>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    </nav>

  );
};

export default Navbar;
