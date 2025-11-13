import type { APIRoute } from 'astro';
import { updateBlogPostWithRelations, deleteBlogPost } from '../../../lib/blog-service';
import type { InsertBlogPost } from '../../../types/blog';

/**
 * PUT /api/posts/[id]
 * Actualizar un post existente
 */
export const PUT: APIRoute = async ({ params, request }) => {
  try {
    const { id } = params;

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Post ID is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = await request.json();

    // Extraer categorías y tags del body
    const { categories = [], tags = [], ...postData } = body;

    // Preparar datos del post (solo campos que vienen en el body)
    const updates: Partial<InsertBlogPost> = {};

    if (postData.slug !== undefined) updates.slug = postData.slug;
    if (postData.title !== undefined) updates.title = postData.title;
    if (postData.description !== undefined) updates.description = postData.description;
    if (postData.content !== undefined) updates.content = postData.content;
    if (postData.hero_image_url !== undefined) updates.hero_image_url = postData.hero_image_url || null;
    if (postData.hero_image_alt !== undefined) updates.hero_image_alt = postData.hero_image_alt || null;
    if (postData.author_name !== undefined) updates.author_name = postData.author_name;
    if (postData.author_email !== undefined) updates.author_email = postData.author_email || null;
    if (postData.author_avatar_url !== undefined) updates.author_avatar_url = postData.author_avatar_url || null;
    if (postData.published_at !== undefined) updates.published_at = postData.published_at;
    if (postData.is_published !== undefined) updates.is_published = postData.is_published;
    if (postData.is_featured !== undefined) updates.is_featured = postData.is_featured;
    if (postData.seo_meta_title !== undefined) updates.seo_meta_title = postData.seo_meta_title || null;
    if (postData.seo_meta_description !== undefined) updates.seo_meta_description = postData.seo_meta_description || null;
    if (postData.seo_keywords !== undefined) updates.seo_keywords = postData.seo_keywords || null;
    if (postData.seo_canonical_url !== undefined) updates.seo_canonical_url = postData.seo_canonical_url || null;
    if (postData.seo_og_image_url !== undefined) updates.seo_og_image_url = postData.seo_og_image_url || null;

    // Actualizar el post con sus relaciones
    const updatedPost = await updateBlogPostWithRelations(id, updates, categories, tags);

    if (!updatedPost) {
      return new Response(
        JSON.stringify({ error: 'Failed to update blog post' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        post: updatedPost
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error updating post:', error);
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

/**
 * DELETE /api/posts/[id]
 * Eliminar un post
 */
export const DELETE: APIRoute = async ({ params }) => {
  try {
    const { id } = params;

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Post ID is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const success = await deleteBlogPost(id);

    if (!success) {
      return new Response(
        JSON.stringify({ error: 'Failed to delete blog post' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Post deleted successfully'
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error deleting post:', error);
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
