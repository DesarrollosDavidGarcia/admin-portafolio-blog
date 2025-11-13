import { supabase } from './supabase';
import type {
  BlogPost,
  BlogPostWithRelations,
  BlogCategory,
  BlogTag,
  BlogPostFilters,
  PaginatedBlogPosts,
  InsertBlogPost,
  InsertBlogCategory,
  InsertBlogTag,
} from '../types/blog';

// ============================================
// SERVICIO DE BLOG POSTS
// ============================================

/**
 * Obtener todos los posts publicados
 */
export async function getBlogPosts(
  filters?: BlogPostFilters
): Promise<PaginatedBlogPosts> {
  try {
    const page = filters?.offset ? Math.floor(filters.offset / (filters.limit || 10)) + 1 : 1;
    const pageSize = filters?.limit || 10;
    const offset = filters?.offset || 0;

    // Query base
    let query = supabase
      .from('blog_posts')
      .select(`
        *,
        categories:blog_posts_categories(
          category:blog_categories(*)
        ),
        tags:blog_posts_tags(
          tag:blog_tags(*)
        )
      `, { count: 'exact' })
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    // Filtros opcionales
    if (filters?.featured !== undefined) {
      query = query.eq('is_featured', filters.featured);
    }

    if (filters?.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%,content.ilike.%${filters.search}%`);
    }

    // Paginación
    query = query.range(offset, offset + pageSize - 1);

    const { data, error, count } = await query;

    if (error) throw error;

    // Transformar datos para incluir categorías y tags en el formato correcto
    const posts: BlogPostWithRelations[] = (data || []).map((post: any) => ({
      ...post,
      categories: post.categories?.map((c: any) => c.category).filter(Boolean) || [],
      tags: post.tags?.map((t: any) => t.tag).filter(Boolean) || [],
    }));

    return {
      posts,
      total: count || 0,
      page,
      pageSize,
      totalPages: Math.ceil((count || 0) / pageSize),
    };
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return {
      posts: [],
      total: 0,
      page: 1,
      pageSize: filters?.limit || 10,
      totalPages: 0,
    };
  }
}

/**
 * Obtener un post por slug
 */
export async function getBlogPostBySlug(
  slug: string
): Promise<BlogPostWithRelations | null> {
  try {
    const { data, error } = await supabase
      .from('blog_posts')
      .select(`
        *,
        categories:blog_posts_categories(
          category:blog_categories(*)
        ),
        tags:blog_posts_tags(
          tag:blog_tags(*)
        )
      `)
      .eq('slug', slug)
      .eq('is_published', true)
      .single();

    if (error) throw error;
    if (!data) return null;

    // Transformar datos
    const post: BlogPostWithRelations = {
      ...data,
      categories: data.categories?.map((c: any) => c.category).filter(Boolean) || [],
      tags: data.tags?.map((t: any) => t.tag).filter(Boolean) || [],
    };

    return post;
  } catch (error) {
    console.error(`Error fetching blog post with slug ${slug}:`, error);
    return null;
  }
}

/**
 * Obtener posts destacados
 */
export async function getFeaturedBlogPosts(limit: number = 3): Promise<BlogPostWithRelations[]> {
  const result = await getBlogPosts({ featured: true, limit });
  return result.posts;
}

/**
 * Obtener posts por categoría
 */
export async function getBlogPostsByCategory(
  categorySlug: string,
  limit: number = 10,
  offset: number = 0
): Promise<PaginatedBlogPosts> {
  try {
    // Primero obtener el ID de la categoría
    const { data: category } = await supabase
      .from('blog_categories')
      .select('id')
      .eq('slug', categorySlug)
      .single();

    if (!category) {
      return {
        posts: [],
        total: 0,
        page: 1,
        pageSize: limit,
        totalPages: 0,
      };
    }

    // Obtener posts de esa categoría
    const { data, error, count } = await supabase
      .from('blog_posts')
      .select(`
        *,
        categories:blog_posts_categories!inner(
          category:blog_categories(*)
        ),
        tags:blog_posts_tags(
          tag:blog_tags(*)
        )
      `, { count: 'exact' })
      .eq('is_published', true)
      .eq('categories.category_id', category.id)
      .order('published_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    const posts: BlogPostWithRelations[] = (data || []).map((post: any) => ({
      ...post,
      categories: post.categories?.map((c: any) => c.category).filter(Boolean) || [],
      tags: post.tags?.map((t: any) => t.tag).filter(Boolean) || [],
    }));

    return {
      posts,
      total: count || 0,
      page: Math.floor(offset / limit) + 1,
      pageSize: limit,
      totalPages: Math.ceil((count || 0) / limit),
    };
  } catch (error) {
    console.error(`Error fetching posts by category ${categorySlug}:`, error);
    return {
      posts: [],
      total: 0,
      page: 1,
      pageSize: limit,
      totalPages: 0,
    };
  }
}

/**
 * Obtener posts por tag
 */
export async function getBlogPostsByTag(
  tagSlug: string,
  limit: number = 10,
  offset: number = 0
): Promise<PaginatedBlogPosts> {
  try {
    // Primero obtener el ID del tag
    const { data: tag } = await supabase
      .from('blog_tags')
      .select('id')
      .eq('slug', tagSlug)
      .single();

    if (!tag) {
      return {
        posts: [],
        total: 0,
        page: 1,
        pageSize: limit,
        totalPages: 0,
      };
    }

    // Obtener posts de ese tag
    const { data, error, count } = await supabase
      .from('blog_posts')
      .select(`
        *,
        categories:blog_posts_categories(
          category:blog_categories(*)
        ),
        tags:blog_posts_tags!inner(
          tag:blog_tags(*)
        )
      `, { count: 'exact' })
      .eq('is_published', true)
      .eq('tags.tag_id', tag.id)
      .order('published_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    const posts: BlogPostWithRelations[] = (data || []).map((post: any) => ({
      ...post,
      categories: post.categories?.map((c: any) => c.category).filter(Boolean) || [],
      tags: post.tags?.map((t: any) => t.tag).filter(Boolean) || [],
    }));

    return {
      posts,
      total: count || 0,
      page: Math.floor(offset / limit) + 1,
      pageSize: limit,
      totalPages: Math.ceil((count || 0) / limit),
    };
  } catch (error) {
    console.error(`Error fetching posts by tag ${tagSlug}:`, error);
    return {
      posts: [],
      total: 0,
      page: 1,
      pageSize: limit,
      totalPages: 0,
    };
  }
}

/**
 * Incrementar contador de vistas de un post
 */
export async function incrementPostViews(slug: string): Promise<void> {
  try {
    await supabase.rpc('increment_post_views', { post_slug: slug });
  } catch (error) {
    console.error(`Error incrementing views for post ${slug}:`, error);
  }
}

/**
 * Incrementar contador de likes de un post
 */
export async function incrementPostLikes(slug: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('blog_posts')
      .update({ likes_count: supabase.sql`likes_count + 1` })
      .eq('slug', slug);

    if (error) throw error;
  } catch (error) {
    console.error(`Error incrementing likes for post ${slug}:`, error);
  }
}

// ============================================
// SERVICIO DE CATEGORÍAS
// ============================================

/**
 * Obtener todas las categorías
 */
export async function getCategories(): Promise<BlogCategory[]> {
  try {
    const { data, error } = await supabase
      .from('blog_categories')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

/**
 * Obtener una categoría por slug
 */
export async function getCategoryBySlug(slug: string): Promise<BlogCategory | null> {
  try {
    const { data, error } = await supabase
      .from('blog_categories')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error(`Error fetching category ${slug}:`, error);
    return null;
  }
}

// ============================================
// SERVICIO DE TAGS
// ============================================

/**
 * Obtener todos los tags
 */
export async function getTags(): Promise<BlogTag[]> {
  try {
    const { data, error } = await supabase
      .from('blog_tags')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching tags:', error);
    return [];
  }
}

/**
 * Obtener tags más usados
 */
export async function getPopularTags(limit: number = 10): Promise<Array<BlogTag & { count: number }>> {
  try {
    const { data, error } = await supabase
      .from('blog_tags')
      .select(`
        *,
        posts:blog_posts_tags(count)
      `)
      .order('posts.count', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data || []).map((tag: any) => ({
      ...tag,
      count: tag.posts?.length || 0,
    }));
  } catch (error) {
    console.error('Error fetching popular tags:', error);
    return [];
  }
}

// ============================================
// FUNCIONES DE ADMINISTRACIÓN (requieren autenticación)
// ============================================

/**
 * Crear un nuevo post
 */
export async function createBlogPost(
  post: InsertBlogPost,
  categoryIds: string[] = [],
  tagIds: string[] = []
): Promise<BlogPost | null> {
  try {
    // Insertar post
    const { data: newPost, error: postError } = await supabase
      .from('blog_posts')
      .insert([post])
      .select()
      .single();

    if (postError) throw postError;

    // Asociar categorías
    if (categoryIds.length > 0) {
      const categoryRelations = categoryIds.map(categoryId => ({
        post_id: newPost.id,
        category_id: categoryId,
      }));

      const { error: catError } = await supabase
        .from('blog_posts_categories')
        .insert(categoryRelations);

      if (catError) throw catError;
    }

    // Asociar tags
    if (tagIds.length > 0) {
      const tagRelations = tagIds.map(tagId => ({
        post_id: newPost.id,
        tag_id: tagId,
      }));

      const { error: tagError } = await supabase
        .from('blog_posts_tags')
        .insert(tagRelations);

      if (tagError) throw tagError;
    }

    return newPost;
  } catch (error) {
    console.error('Error creating blog post:', error);
    return null;
  }
}

/**
 * Actualizar un post existente
 */
export async function updateBlogPost(
  id: string,
  updates: Partial<InsertBlogPost>
): Promise<BlogPost | null> {
  try {
    const { data, error } = await supabase
      .from('blog_posts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error(`Error updating blog post ${id}:`, error);
    return null;
  }
}

/**
 * Actualizar un post con sus relaciones (categorías y tags)
 */
export async function updateBlogPostWithRelations(
  id: string,
  updates: Partial<InsertBlogPost>,
  categoryIds: string[] = [],
  tagIds: string[] = []
): Promise<BlogPost | null> {
  try {
    // Actualizar el post
    const updatedPost = await updateBlogPost(id, updates);
    if (!updatedPost) return null;

    // Eliminar relaciones existentes de categorías
    await supabase
      .from('blog_posts_categories')
      .delete()
      .eq('post_id', id);

    // Insertar nuevas categorías
    if (categoryIds.length > 0) {
      const categoryRelations = categoryIds.map(categoryId => ({
        post_id: id,
        category_id: categoryId,
      }));

      const { error: catError } = await supabase
        .from('blog_posts_categories')
        .insert(categoryRelations);

      if (catError) throw catError;
    }

    // Eliminar relaciones existentes de tags
    await supabase
      .from('blog_posts_tags')
      .delete()
      .eq('post_id', id);

    // Insertar nuevos tags
    if (tagIds.length > 0) {
      const tagRelations = tagIds.map(tagId => ({
        post_id: id,
        tag_id: tagId,
      }));

      const { error: tagError } = await supabase
        .from('blog_posts_tags')
        .insert(tagRelations);

      if (tagError) throw tagError;
    }

    return updatedPost;
  } catch (error) {
    console.error(`Error updating blog post with relations ${id}:`, error);
    return null;
  }
}

/**
 * Eliminar un post
 */
export async function deleteBlogPost(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('blog_posts')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error(`Error deleting blog post ${id}:`, error);
    return false;
  }
}
