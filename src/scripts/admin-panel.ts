// Tipos para el panel de administración
import type { BlogPostWithRelations, BlogCategory, BlogTag } from '../types/blog';

// Variables globales
let quill: any;
let postsData: BlogPostWithRelations[] = [];
let categoriesData: BlogCategory[] = [];
let tagsData: BlogTag[] = [];

/**
 * Inicializar el panel de administración
 */
export function initAdminPanel(
  posts: BlogPostWithRelations[],
  categories: BlogCategory[],
  tags: BlogTag[]
) {
  postsData = posts;
  categoriesData = categories;
  tagsData = tags;

  // Inicializar editor Quill
  // @ts-ignore - Quill se carga desde CDN
  quill = new Quill('#editor', {
    theme: 'snow',
    modules: {
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        ['blockquote', 'code-block'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ color: [] }, { background: [] }],
        ['link', 'image'],
        ['clean'],
      ],
    },
    placeholder: 'Escribe tu contenido aquí...',
  });

  // Configurar evento de submit del formulario
  setupFormSubmit();
}

/**
 * Cargar datos de un post en el formulario
 */
export function editPost(postId: string) {
  const post = postsData.find((p) => p.id === postId);
  if (!post) return;

  (document.getElementById('postId') as HTMLInputElement).value = post.id;
  (document.getElementById('slug') as HTMLInputElement).value = post.slug;
  (document.getElementById('title') as HTMLInputElement).value = post.title;
  (document.getElementById('description') as HTMLTextAreaElement).value = post.description;
  (document.getElementById('isPublished') as HTMLInputElement).checked = post.is_published;
  (document.getElementById('isFeatured') as HTMLInputElement).checked = post.is_featured;
  (document.getElementById('heroImageUrl') as HTMLInputElement).value = post.hero_image_url || '';
  (document.getElementById('heroImageAlt') as HTMLInputElement).value = post.hero_image_alt || '';

  // Establecer contenido en Quill
  quill.root.innerHTML = post.content;

  // Seleccionar categorías
  const categorySelect = document.getElementById('selectedCategories') as HTMLSelectElement;
  Array.from(categorySelect.options).forEach((option) => {
    option.selected = post.categories.some((c) => c.id === option.value);
  });

  // Seleccionar tags
  const tagSelect = document.getElementById('selectedTags') as HTMLSelectElement;
  Array.from(tagSelect.options).forEach((option) => {
    option.selected = post.tags.some((t) => t.id === option.value);
  });

  // Campos SEO
  (document.getElementById('seoMetaTitle') as HTMLInputElement).value = post.seo_meta_title || '';
  (document.getElementById('seoMetaDescription') as HTMLTextAreaElement).value =
    post.seo_meta_description || '';
  (document.getElementById('seoKeywords') as HTMLInputElement).value =
    post.seo_keywords?.join(', ') || '';
  (document.getElementById('seoCanonicalUrl') as HTMLInputElement).value =
    post.seo_canonical_url || '';

  // Mostrar botón de eliminar
  (document.getElementById('deleteBtn') as HTMLElement).style.display = 'inline-block';

  // Resaltar post seleccionado
  document.querySelectorAll('.post-item').forEach((item) => {
    item.classList.remove('active');
  });
  document.querySelector(`[data-post-id="${postId}"]`)?.classList.add('active');

  // Scroll al inicio
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Preparar formulario para nuevo post
 */
export function newPost() {
  clearForm();
  (document.getElementById('slug') as HTMLInputElement).focus();
}

/**
 * Limpiar el formulario
 */
export function clearForm() {
  (document.getElementById('blogForm') as HTMLFormElement).reset();
  (document.getElementById('postId') as HTMLInputElement).value = '';
  quill.setText('');
  (document.getElementById('deleteBtn') as HTMLElement).style.display = 'none';
  document.querySelectorAll('.post-item').forEach((item) => {
    item.classList.remove('active');
  });
}

/**
 * Configurar el evento de submit del formulario
 */
function setupFormSubmit() {
  const form = document.getElementById('blogForm') as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Obtener contenido de Quill
    const content = quill.root.innerHTML;

    // Recopilar datos del formulario
    const formData = {
      id: (document.getElementById('postId') as HTMLInputElement).value || undefined,
      slug: (document.getElementById('slug') as HTMLInputElement).value,
      title: (document.getElementById('title') as HTMLInputElement).value,
      description: (document.getElementById('description') as HTMLTextAreaElement).value,
      content: content,
      is_published: (document.getElementById('isPublished') as HTMLInputElement).checked,
      is_featured: (document.getElementById('isFeatured') as HTMLInputElement).checked,
      hero_image_url: (document.getElementById('heroImageUrl') as HTMLInputElement).value || null,
      hero_image_alt: (document.getElementById('heroImageAlt') as HTMLInputElement).value || null,
      seo_meta_title: (document.getElementById('seoMetaTitle') as HTMLInputElement).value || null,
      seo_meta_description:
        (document.getElementById('seoMetaDescription') as HTMLTextAreaElement).value || null,
      seo_keywords: (document.getElementById('seoKeywords') as HTMLInputElement).value
        ? (document.getElementById('seoKeywords') as HTMLInputElement).value
            .split(',')
            .map((k) => k.trim())
        : null,
      seo_canonical_url:
        (document.getElementById('seoCanonicalUrl') as HTMLInputElement).value || null,
      categories: Array.from(
        (document.getElementById('selectedCategories') as HTMLSelectElement).selectedOptions
      ).map((o) => o.value),
      tags: Array.from(
        (document.getElementById('selectedTags') as HTMLSelectElement).selectedOptions
      ).map((o) => o.value),
    };

    try {
      const url = formData.id ? `/api/posts/${formData.id}` : '/api/posts';
      const method = formData.id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Error saving post');

      alert('¡Post guardado exitosamente!');
      location.reload();
    } catch (error) {
      console.error('Error:', error);
      alert('Error al guardar el post. Revisa la consola.');
    }
  });
}

/**
 * Eliminar un post
 */
export async function deletePost() {
  const postId = (document.getElementById('postId') as HTMLInputElement).value;
  if (!postId) return;

  if (!confirm('¿Estás seguro de eliminar este post?')) return;

  try {
    const response = await fetch(`/api/posts/${postId}`, {
      method: 'DELETE',
    });

    if (!response.ok) throw new Error('Error deleting post');

    alert('¡Post eliminado exitosamente!');
    location.reload();
  } catch (error) {
    console.error('Error:', error);
    alert('Error al eliminar el post.');
  }
}

// Exponer funciones al alcance global para los eventos onclick
if (typeof window !== 'undefined') {
  (window as any).editPost = editPost;
  (window as any).newPost = newPost;
  (window as any).clearForm = clearForm;
  (window as any).deletePost = deletePost;
}
