import { EBook, User, Seller, UserType, CreatorSiteConfig } from '../types';

export const mockEBooks: EBook[] = [
  {
    id: 'quantum-01',
    title: "Becoming QuantumNatural",
    author: '@iamyash.io',
    description: 'Unlock your cognitive potential with quantum-natural methodologies. A professional guide to high-performance living and mental clarity.',
    price: 2999,
    coverImageUrl: '/covers/quantum.png', 
    genre: 'Self-Help',
    sellerId: 'seller_admin',
    publicationDate: '2026-05-05',
    pages: [
      {
        id: 'q-p1',
        pageNumber: 1,
        title: 'The Quantum Shift',
        content: `# The Quantum Shift\n\nWelcome to the first step of your evolution. Becoming QuantumNatural is not about changing who you are; it is about accessing the dormant frequencies already within you.\n\n### The Direct Path\n\nIn this guide, we explore how to bypass traditional cognitive limitations using direct neural alignment and environmental resonance.\n\n### Core Pillars\n\n1. **Authenticity**: Living without masks.\n2. **Precision**: Focusing your energy with laser intent.\n3. **Flow**: Synchronizing with the natural rhythms of the universe.`
      }
    ]
  },
  {
    id: 'manual-01',
    title: "EbookStudio Professional Guide",
    author: 'EbookStudio Team',
    description: 'The official documentation for the EbookStudio platform. Learn how to upload, sell, and manage your professional digital assets.',
    price: 0,
    coverImageUrl: 'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&q=80&w=800', 
    genre: 'Technology',
    sellerId: 'seller_admin',
    publicationDate: '2025-10-15',
    pages: [
      {
        id: 'p1',
        pageNumber: 1,
        title: 'Welcome to the Platform',
        content: `# Welcome to EbookStudio\n\n**The Direct Ebook Marketplace.**\n\nEbookStudio is a professional environment designed for authors and creators who want total control over their distribution. No complex publishing houses, just a direct link between you and your readers.\n\n![Marketplace](https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=1000)\n\n### Core Philosophy\n\nWe believe in direct commerce. Upload your PDF, set your price, and get paid directly via Razorpay. We take a minimal platform fee, ensuring you keep the lion's share of your creative output.\n\n### In This Manual\n\nOver the next few pages, we will cover:\n- The Seller Dashboard\n- Uploading your Ebooks\n- Payment Integration with Razorpay\n- Tracking your Sales`
      },
      {
        id: 'p2',
        pageNumber: 2,
        title: 'The Dashboard',
        content: `# Your Sales Hub\n\nThe Dashboard is your command center. Track your earnings, manage your inventory, and view your reader analytics in real-time.\n\n![Dashboard](https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1000)\n\n### Key Sections\n\n1. **Earnings**: Total revenue and pending payouts.\n2. **Inventory**: Manage your uploaded books, edit descriptions, and update prices.\n3. **Analytics**: Deep insights into your audience's behavior and purchase history.`
      }
    ]
  }
];

const defaultCreatorSiteConfig: CreatorSiteConfig = {
  isEnabled: true,
  slug: 'admin',
  theme: 'dark-minimal',
  profileImageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
  displayName: 'EbookStudio Team',
  tagline: 'Official Marketplace Updates',
  showcasedBookIds: ['quantum-01', 'manual-01'], 
};

// Standard Admin/Seller
export const mockSeller: Seller = {
  id: 'seller_admin',
  name: 'EbookStudio Official',
  username: '@ebookstudio_hq',
  email: 'admin@ebookstudio.com',
  payoutEmail: 'finance@ebookstudio.com',
  uploadedBooks: mockEBooks, 
  creatorSite: defaultCreatorSiteConfig,
  isVerified: true,
  profileImageUrl: defaultCreatorSiteConfig.profileImageUrl,
  coverImageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200',
  bio: "The official account for EbookStudio marketplace management."
};

// ROOT OWNER ADMIN
export const mockOwner: Seller = {
    id: 'seller_opendev',
    name: 'opendev-labs',
    username: '@opendev',
    email: 'opendev-labs', 
    payoutEmail: 'opendev-labs@gmail.com',
    uploadedBooks: [],
    creatorSite: {
        isEnabled: true,
        slug: 'opendev',
        theme: 'tech-vibrant',
        displayName: 'opendev-labs',
        tagline: 'System Architecture',
        showcasedBookIds: []
    },
    isVerified: true,
    isAdmin: true, 
    bio: "Platform Administrator"
};

export const mockUser: User = {
  id: 'user_admin',
  name: 'Admin User',
  username: '@admin',
  email: 'admin@ebookstudio.com',
  purchaseHistory: [mockEBooks[0]], 
  purchasedBookIds: [mockEBooks[0].id],
  wishlist: [],
  isVerified: true,
  profileImageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
  coverImageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200',
  bio: "System Administrator."
};

export const mockUsers: Record<string, User | Seller> = {
  'user_admin': mockUser,
  'seller_admin': mockSeller,
  'seller_opendev': mockOwner, 
  'guest': { id: 'guest', name: 'Guest', email: ''} as User, 
};

export const getUserData = (userId: string, type: UserType): User | Seller | null => {
  if (type === UserType.GUEST) return mockUsers['guest'];
  return mockUsers[userId] || null;
};
