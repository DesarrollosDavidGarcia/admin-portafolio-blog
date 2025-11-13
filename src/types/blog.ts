// ============================================
// TIPOS PARA EL BLOG DESDE SUPABASE
// ============================================

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  author_name: string;
  author_email: string | null;
  author_avatar_url: string | null;
  published_at: string;
  updated_at: string | null;
  created_at: string;
  is_published: boolean;
  is_featured: boolean;
  reading_time: number | null;
  views_count: number;
  likes_count: number;

  // SEO fields
  seo_meta_title: string | null;
  seo_meta_description: string | null;
  seo_keywords: string[] | null;
  seo_canonical_url: string | null;
  seo_og_image_url: string | null;

  sort_order: number;
}

export interface BlogCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  color: string;
  icon: string | null;
  sort_order: number;
  created_at: string;
}

export interface BlogTag {
  id: string;
  slug: string;
  name: string;
  created_at: string;
}

export interface BlogPostWithRelations extends BlogPost {
  categories: BlogCategory[];
  tags: BlogTag[];
}

// Tipos para insertar/actualizar
export interface InsertBlogPost {
  slug: string;
  title: string;
  description: string;
  content: string;
  hero_image_url?: string | null;
  hero_image_alt?: string | null;
  author_name?: string;
  author_email?: string | null;
  author_avatar_url?: string | null;
  published_at?: string;
  is_published?: boolean;
  is_featured?: boolean;
  seo_meta_title?: string | null;
  seo_meta_description?: string | null;
  seo_keywords?: string[] | null;
  seo_canonical_url?: string | null;
  seo_og_image_url?: string | null;
}

export interface InsertBlogCategory {
  slug: string;
  name: string;
  description?: string | null;
  color?: string;
  icon?: string | null;
  sort_order?: number;
}

export interface InsertBlogTag {
  slug: string;
  name: string;
}

// Tipos para request de posts con filtros
export interface BlogPostFilters {
  category?: string;
  tag?: string;
  search?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
}

// Tipo para respuesta paginada
export interface PaginatedBlogPosts {
  posts: BlogPostWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
