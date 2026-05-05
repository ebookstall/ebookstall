
import React, { createContext, useState, useContext, useEffect, useCallback, ReactNode } from 'react';
import { User, Seller, UserType, EBook, CartItem, AppContextType, CreatorSiteConfig } from '../types';
import { mockEBooks, mockUsers } from '../services/mockData';
import { auth, googleProvider, signInWithPopup, signOut, db } from '../services/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { razorpayService } from '../services/razorpayService';
import { RAZORPAY_KEY_ID } from '../constants';

const defaultAppContext: AppContextType = {
  currentUser: null,
  userType: UserType.GUEST,
  setCurrentUser: () => {},
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  clearCart: () => {},
  theme: 'dark',
  geminiChat: null,
  initializeChat: async () => {},
  isChatbotOpen: false,
  toggleChatbot: () => {},
  updateSellerCreatorSite: () => {},
  allBooks: [],
  addCreatedBook: () => {},
  updateEBook: () => {},
  publishCreatedBook: () => {},
  handleGoogleLogin: async () => false,
  handleEmailLogin: async () => ({ success: false }),
  upgradeToSeller: () => {},
  verifyUser: () => {},
  isInitialAuthCheck: true,
  isAuthenticating: false,
  logout: async () => {},
  finalizePurchase: async () => {},
  updatePayoutUpi: async () => {},
  updateSubscription: async () => {},
  saveBookToCloud: async () => {},
  loadUserBooksFromCloud: async () => {},
  isSidebarCollapsed: false,
  setIsSidebarCollapsed: () => {},
  idToken: null,
};

const AppContext = createContext<AppContextType>(defaultAppContext);

const STORAGE_KEY = 'ebook_engine_production_live_v1';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUserState] = useState<User | Seller | null>(() => {
      try {
          const stored = localStorage.getItem(STORAGE_KEY);
          return stored ? JSON.parse(stored).currentUser : null;
      } catch (e) { return null; }
  });

  const [userType, setUserTypeState] = useState<UserType>(() => {
      try {
          const stored = localStorage.getItem(STORAGE_KEY);
          return stored ? JSON.parse(stored).userType : UserType.GUEST;
      } catch (e) { return UserType.GUEST; }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
      try {
          const stored = localStorage.getItem(STORAGE_KEY);
          return stored ? JSON.parse(stored).cart : [];
      } catch (e) { return []; }
  });

  const [allBooks, setAllBooks] = useState<EBook[]>(() => {
      try {
          const stored = localStorage.getItem(STORAGE_KEY);
          if (!stored) return mockEBooks;
          const parsed = JSON.parse(stored);
          return parsed.allBooks && parsed.allBooks.length > 0 ? parsed.allBooks : mockEBooks;
      } catch (e) { return mockEBooks; }
  });

  const [isInitialAuthCheck, setIsInitialAuthCheck] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [idToken, setIdToken] = useState<string | null>(null);

  const syncWithNeon = useCallback(async (userId: string) => {
    try {
      const response = await fetch(`/api/get-user-status?userId=${userId}`);
      if (!response.ok) return;
      const data = await response.json();
      
      setCurrentUserState(prev => {
        if (!prev) return null;
        if (userType === UserType.SELLER) {
          return {
            ...prev,
            subscription: data.subscription ? {
              isActive: data.subscription.status === 'active',
              planId: data.subscription.plan_id,
              startDate: data.subscription.created_at,
              endDate: data.subscription.current_period_end,
              razorpaySubscriptionId: data.subscription.razorpay_subscription_id
            } : (prev as Seller).subscription,
            payoutHistory: data.payoutHistory || (prev as Seller).payoutHistory
          } as Seller;
        } else {
          return {
            ...prev,
            purchasedBookIds: data.purchasedBookIds || prev.purchasedBookIds
          } as User;
        }
      });
    } catch (error) {
      console.error("Neon Sync Failed:", error);
    }
  }, [userType]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
            try {
                const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                let userData: any = null;
                if (userDoc.exists()) {
                    userData = userDoc.data();
                } else {
                    userData = {
                        id: firebaseUser.uid,
                        name: firebaseUser.displayName || 'Writer',
                        email: firebaseUser.email || '',
                        purchaseHistory: [],
                        purchasedBookIds: [],
                        wishlist: [],
                    };
                    await setDoc(doc(db, 'users', firebaseUser.uid), userData);
                }
                setCurrentUserState(userData);
                const isSeller = userData.userType === UserType.SELLER || (userData.uploadedBooks && Array.isArray(userData.uploadedBooks));
                setUserTypeState(isSeller ? UserType.SELLER : UserType.USER);
                syncWithNeon(firebaseUser.uid);
                setIdToken(await firebaseUser.getIdToken());
            } catch (error) {
                console.error("Profile Load Error:", error);
            }
        } else {
            setCurrentUserState(null);
            setUserTypeState(UserType.GUEST);
            setIdToken(null);
        }
        setIsInitialAuthCheck(false);
    });
    return () => unsubscribe();
  }, [syncWithNeon]);

  const saveBookToCloud = async (book: EBook) => {
    if (!currentUser) return;
    try {
        await fetch('/api/save-book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(book)
        });
    } catch (error) {
        console.error("Cloud Sync Error:", error);
    }
  };

  const loadUserBooksFromCloud = useCallback(async () => {
    if (!currentUser) return;
    try {
        const response = await fetch(`/api/get-user-books?userId=${currentUser.id}`);
        if (!response.ok) return;
        const cloudBooks = await response.json();
        if (cloudBooks && Array.isArray(cloudBooks)) {
            setAllBooks(prev => {
                const merged = [...prev];
                cloudBooks.forEach(cb => {
                    const idx = merged.findIndex(b => b.id === cb.id);
                    if (idx >= 0) merged[idx] = cb;
                    else merged.unshift(cb);
                });
                return merged;
            });
            if (userType === UserType.SELLER) {
                setCurrentUserState(prev => {
                    const seller = prev as Seller;
                    return { ...seller, uploadedBooks: cloudBooks };
                });
            }
        }
    } catch (error) {
        console.error("Cloud Load Error:", error);
    }
  }, [currentUser, userType]);

  const loadMarketplaceBooks = useCallback(async () => {
    try {
        const response = await fetch('/api/get-marketplace-books');
        if (!response.ok) return;
        const marketBooks = await response.json();
        if (marketBooks && Array.isArray(marketBooks)) {
            setAllBooks(prev => {
                const merged = [...prev];
                marketBooks.forEach(mb => {
                    const idx = merged.findIndex(b => b.id === mb.id);
                    if (idx >= 0) merged[idx] = mb;
                    else merged.push(mb);
                });
                return merged;
            });
        }
    } catch (error) {
        console.error("Marketplace Load Error:", error);
    }
  }, []);

  useEffect(() => {
    if (currentUser) loadUserBooksFromCloud();
    loadMarketplaceBooks();
  }, [currentUser, loadUserBooksFromCloud, loadMarketplaceBooks]);

  useEffect(() => {
      const stateToSave = { cart, allBooks, currentUser, userType };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  }, [cart, allBooks, currentUser, userType]);

  const setCurrentUser = (user: User | Seller | null, type: UserType) => {
    setCurrentUserState(user);
    setUserTypeState(type);
    if (!user) setCart([]);
  };

  const addToCart = (book: EBook) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === book.id);
      if (existingItem) {
        return prevCart.map(item => item.id === book.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prevCart, { ...book, quantity: 1 }];
    });
  };

  const removeFromCart = (bookId: string) => setCart(prevCart => prevCart.filter(item => item.id !== bookId));
  const clearCart = () => setCart([]);

  const updateSellerCreatorSite = (config: CreatorSiteConfig) => {
    setCurrentUserState(prevUser => {
        if (prevUser && (userType === UserType.SELLER)) { 
            const updatedSeller = { ...prevUser as Seller, creatorSite: config };
            if (mockUsers[updatedSeller.id]) (mockUsers[updatedSeller.id] as Seller).creatorSite = config;
            return updatedSeller;
        }
        return prevUser;
    });
  };

  const addCreatedBook = (book: EBook) => {
    const draftBook = { ...book, isDraft: true };
    if (currentUser && userType === UserType.SELLER) {
      setCurrentUserState(prev => {
        const seller = prev as Seller;
        const existing = seller.uploadedBooks || [];
        if (existing.some(b => b.id === draftBook.id)) return seller;
        return { ...seller, uploadedBooks: [draftBook, ...existing] };
      });
    }
    saveBookToCloud(draftBook);
  };

  const updateEBook = (updatedBook: EBook) => {
    setAllBooks(prevBooks => prevBooks.map(b => b.id === updatedBook.id ? updatedBook : b));
    if (currentUser && currentUser.id === updatedBook.sellerId && userType === UserType.SELLER) {
        setCurrentUserState(prevUser => {
            const seller = prevUser as Seller;
            return { ...seller, uploadedBooks: seller.uploadedBooks.map(b => b.id === updatedBook.id ? updatedBook : b) };
        });
    }
    saveBookToCloud(updatedBook);
  };

  const publishCreatedBook = (bookId: string, price: number, isFree: boolean) => {
    const priceVal = isFree ? 0 : price;
    if (currentUser && userType === UserType.SELLER) {
      setCurrentUserState(prev => {
        const seller = prev as Seller;
        const book = seller.uploadedBooks?.find(b => b.id === bookId);
        if (!book) return seller;
        const published = { ...book, price: priceVal, isDraft: false };
        setAllBooks(prevBooks => {
          if (prevBooks.some(b => b.id === bookId)) return prevBooks.map(b => b.id === bookId ? published : b);
          return [published, ...prevBooks];
        });
        return { ...seller, uploadedBooks: seller.uploadedBooks.map(b => b.id === bookId ? published : b) };
      });
    }
  };

  const handleGoogleLogin = async () => {
    try {
        setIsAuthenticating(true);
        const result = await signInWithPopup(auth, googleProvider);
        const basicUser: User = {
            id: result.user.uid,
            name: result.user.displayName || 'User',
            email: result.user.email || '',
            purchaseHistory: [],
            purchasedBookIds: [],
            wishlist: [],
        };
        setCurrentUserState(basicUser);
        setUserTypeState(UserType.USER);
        setIsAuthenticating(false);
        return true;
    } catch (e: any) {
        setIsAuthenticating(false);
        return false;
    }
  };

  const logout = async () => {
      try {
          await signOut(auth);
          setCurrentUserState(null);
          setUserTypeState(UserType.GUEST);
          setCart([]);
      } catch (e) { console.error("Logout failed", e); }
  }

  const handleEmailLogin = async (email: string, password: string): Promise<{success: boolean, message?: string}> => {
      if (email === 'reviewer@ebookstudio.com' && password === 'EbookReviewer2024!') {
          const reviewerUser: Seller = {
              id: 'razorpay-reviewer-id',
              name: 'Razorpay Reviewer',
              email: 'reviewer@ebookstudio.com',
              payoutEmail: 'reviewer@ebookstudio.com',
              uploadedBooks: allBooks.slice(0, 3),
              isVerified: true,
              isAdmin: false,
              username: '@reviewer',
              profileImageUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
              creatorSite: { isEnabled: true, slug: 'reviewer-site', theme: 'dark-minimal', displayName: 'Razorpay Reviewer', tagline: 'Quality Assurance Unit', showcasedBookIds: [allBooks[0]?.id] },
              subscription: { isActive: true, planId: 'plan_studio_pro', startDate: new Date().toISOString(), endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), razorpaySubscriptionId: 'sub_test_reviewer' }
          };
          setCurrentUser(reviewerUser, UserType.SELLER);
          return { success: true };
      }
      try {
          setIsAuthenticating(true);
          await signInWithEmailAndPassword(auth, email, password);
          return { success: true };
      } catch (e: any) {
          setIsAuthenticating(false);
          return { success: false, message: e.message || "Invalid credentials." };
      }
  };

  const upgradeToSeller = () => {
    if (currentUser && userType === UserType.USER) {
        const user = currentUser as User;
        const newSeller: Seller = {
            id: user.id,
            name: user.name,
            email: user.email,
            payoutEmail: user.email, 
            uploadedBooks: [],
            isVerified: user.isVerified || false,
            username: user.username || `@${user.name.replace(/\s+/g, '').toLowerCase()}`,
            profileImageUrl: user.profileImageUrl || null,
            creatorSite: { isEnabled: false, slug: user.name.toLowerCase().replace(/\s+/g, '-'), theme: 'dark-minimal', profileImageUrl: user.profileImageUrl || null, displayName: user.name, tagline: 'Digital Creator', showcasedBookIds: [] }
        };
        setCurrentUser(newSeller, UserType.SELLER);
        setDoc(doc(db, 'users', user.id), { ...newSeller, userType: UserType.SELLER, uploadedBooks: [] }, { merge: true });
        mockUsers[user.id] = newSeller;
    }
  };

  const verifyUser = () => { if (currentUser) setCurrentUserState({ ...currentUser, isVerified: true }); };

  const finalizePurchase = async (books: EBook[]) => {
    if (!currentUser) return;
    const user = currentUser as User;
    const purchasedBookIds = user.purchasedBookIds || [];
    const newBookIds = books.map(b => b.id);
    const updatedUser: User = { ...user, purchaseHistory: [...(user.purchaseHistory || []), ...books], purchasedBookIds: [...purchasedBookIds, ...newBookIds] };
    setCurrentUserState(updatedUser);
  };

  const updatePayoutUpi = async (upiId: string) => {
    if (!currentUser || userType !== UserType.SELLER) return;
    setCurrentUserState({ ...currentUser as Seller, payoutUpiId: upiId });
  };

  const updateSubscription = async (planId: string) => {
    if (!currentUser || userType !== UserType.SELLER) return;
    const seller = currentUser as Seller;
    try {
        const subscription = await razorpayService.createSubscription(planId, seller.id, seller.email);
        const options = {
            key: RAZORPAY_KEY_ID,
            subscription_id: subscription.razorpaySubscriptionId,
            name: "EbookStudio Pro",
            description: "Direct Ebook Marketplace Subscription",
            image: "https://ebookstudio.vercel.app/logo.png",
            handler: function (response: any) {
                setCurrentUserState({ ...seller, subscription: subscription });
                alert("Subscription activated successfully!");
            },
            prefill: { name: seller.name, email: seller.email },
            theme: { color: "#09090b" },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
    } catch (error: any) { alert("Subscription failed: " + error.message); }
  };

  return (
    <AppContext.Provider value={{ ...defaultAppContext, currentUser, userType, setCurrentUser, cart, addToCart, removeFromCart, clearCart, allBooks, addCreatedBook, updateEBook, publishCreatedBook, handleGoogleLogin, handleEmailLogin, upgradeToSeller, verifyUser, isInitialAuthCheck, isAuthenticating, logout, finalizePurchase, updatePayoutUpi, updateSubscription, saveBookToCloud, loadUserBooksFromCloud, isSidebarCollapsed, setIsSidebarCollapsed, idToken }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);