import type { APIRoute } from 'astro';
import { createBlogPost } from '../../lib/blog-service';
import type { InsertBlogPost } from '../../types/blog';

/**
 * POST /api/posts
 * Crear un nuevo post de blog
 */
export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();

    // Extraer categorías y tags del body
    const { categories = [], tags = [], ...postData } = body;

    // Validar campos requeridos
    if (!postData.slug || !postData.title || !postData.description || !postData.content) {
      return new Response(
        JSON.stringify({
          error: 'Missing required fields: slug, title, description, content'
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Preparar datos del post
    const insertData: InsertBlogPost = {
      slug: postData.slug,
      title: postData.title,
      description: postData.description,
      content: postData.content,
      hero_image_url: postData.hero_image_url || null,
      hero_image_alt: postData.hero_image_alt || null,
      author_name: postData.author_name || 'David García',
      author_email: postData.author_email || null,
      author_avatar_url: postData.author_avatar_url || null,
      published_at: postData.published_at || new Date().toISOString(),
      is_published: postData.is_published ?? false,
      is_featured: postData.is_featured ?? false,
      seo_meta_title: postData.seo_meta_title || null,
      seo_meta_description: postData.seo_meta_description || null,
      seo_keywords: postData.seo_keywords || null,
      seo_canonical_url: postData.seo_canonical_url || null,
      seo_og_image_url: postData.seo_og_image_url || null,
    };

    // Crear el post
    const newPost = await createBlogPost(insertData, categories, tags);

    if (!newPost) {
      return new Response(
        JSON.stringify({ error: 'Failed to create blog post' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        post: newPost
      }),
      {
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error creating post:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

export const prerender = false;
