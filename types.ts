export enum UserType {
    GUEST = 'guest',
    USER = 'user',
    SELLER = 'seller',
    ADMIN = 'admin'
}

export interface EBook {
    id: string;
    title: string;
    author: string;
    price: number;
    genre: string;
    coverImageUrl: string;
    description: string;
    publicationDate: string;
    sellerId: string;
    isDraft?: boolean;
    content?: string;
    pdfUrl?: string;
}

export interface CartItem extends EBook {
    quantity: number;
}

export interface User {
    id: string;
    name: string;
    email: string;
    purchaseHistory: EBook[];
    purchasedBookIds: string[];
    wishlist: string[];
    isVerified?: boolean;
    username?: string;
    profileImageUrl?: string | null;
}

export interface Seller extends User {
    payoutEmail: string;
    uploadedBooks: EBook[];
    payoutUpiId?: string;
    isAdmin: boolean;
    creatorSite?: CreatorSiteConfig;
    subscription?: {
        isActive: boolean;
        planId: string;
        startDate: string;
        endDate: string;
        razorpaySubscriptionId: string;
    };
    payoutHistory?: any[];
}

export interface CreatorSiteConfig {
    isEnabled: boolean;
    slug: string;
    theme: string;
    displayName: string;
    tagline: string;
    showcasedBookIds: string[];
    profileImageUrl?: string | null;
}

export interface AppContextType {
    currentUser: User | Seller | null;
    userType: UserType;
    setCurrentUser: (user: User | Seller | null, type: UserType) => void;
    cart: CartItem[];
    addToCart: (book: EBook) => void;
    removeFromCart: (bookId: string) => void;
    clearCart: () => void;
    theme: string;
    geminiChat: any;
    initializeChat: () => Promise<void>;
    isChatbotOpen: boolean;
    toggleChatbot: () => void;
    updateSellerCreatorSite: (config: CreatorSiteConfig) => void;
    allBooks: EBook[];
    addCreatedBook: (book: EBook) => void;
    updateEBook: (book: EBook) => void;
    publishCreatedBook: (bookId: string, price: number, isFree: boolean) => void;
    handleGoogleLogin: () => Promise<boolean>;
    handleEmailLogin: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
    upgradeToSeller: () => void;
    verifyUser: () => void;
    isInitialAuthCheck: boolean;
    isAuthenticating: boolean;
    logout: () => Promise<void>;
    finalizePurchase: (books: EBook[]) => Promise<void>;
    updatePayoutUpi: (upiId: string) => Promise<void>;
    updateSubscription: (planId: string) => Promise<void>;
    saveBookToCloud: (book: EBook) => Promise<void>;
    loadUserBooksFromCloud: () => Promise<void>;
    isSidebarCollapsed: boolean;
    setIsSidebarCollapsed: (collapsed: boolean) => void;
    idToken: string | null;
}
