export type CategoryId = 'vo-tri' | 'thien-nhien' | 'van-phong' | 'do-an';

export interface Me {
  email: string;
  balance: number;
  is_admin: boolean;
}

export interface Buyer {
  email: string;
  created_at: string;
}

export interface Photo {
  id: number;
  title: string;
  category: CategoryId;
  category_label: string;
  description: string;
  price: number;
  seller: string;
  coins_earned: number;
  is_mine: boolean;
  purchased: boolean;
  hidden: boolean;
  image_url: string;
  buyers?: Buyer[];
  rank?: number | null;
}

export interface Leaderboard {
  photos: (Photo & { rank: number })[];
  creators: { rank: number; email: string; votes: number; shots: number }[];
}

export interface Purchase extends Photo {
  order_code: string;
  bought_at: string;
}

export interface MyPhotos {
  total_earned: number;
  photos: (Photo & { buyers: Buyer[] })[];
}

export interface Order {
  code: string;
  total: number;
  created_at: string;
  balance: number;
  photos: { id: number; title: string; price: number; image_url: string }[];
}

export interface AdminOrder {
  code: string;
  total: number;
  created_at: string;
  buyer: string;
  photo_count: number;
}

export interface AdminUser {
  email: string;
  balance: number;
  is_admin: boolean;
  photos_posted: number;
  photos_bought: number;
}

export interface PhotoEdit {
  title: string;
  category: CategoryId;
  description: string;
  hidden: boolean;
}
