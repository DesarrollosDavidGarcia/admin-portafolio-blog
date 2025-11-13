// admin-panel-logic.ts - Toda la lógica TypeScript del panel
import type { BlogPostWithRelations, BlogCategory, BlogTag } from '../types/blog';

// Declarar Quill desde CDN
declare const Quill: any;

// Declaración global de tipos
declare global {
  interface Window {
    postsData: BlogPostWithRelations[];
    categoriesData: BlogCategory[];
    tagsData: BlogTag[];
    editPost: (postId: string) => void;
    newPost: () => void;
    clearForm: () => void;
    deletePost: () => Promise<void>;
  }
}

let quill: any;

/**
 * Inicializar editor Quill
 */
function initQuill(): void {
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

  // Configurar submit del formulario
  const form = document.getElementById('blogForm');
  if (form) {
    form.addEventListener('submit', handleSubmit);
  }
}

/**
 * Cargar post en el formulario para edición
 */
function editPost(postId: string): void {
  const post = window.postsData.find((p: BlogPostWithRelations) => p.id === postId);
  if (!post) return;

  (document.getElementById('postId') as HTMLInputElement).value = post.id;
  (document.getElementById('slug') as HTMLInputElement).value = post.slug;
  (document.getElementById('title') as HTMLInputElement).value = post.title;
  (document.getElementById('description') as HTMLTextAreaElement).value = post.description;
  (document.getElementById('isPublished') as HTMLInputElement).checked = post.is_published;
  (document.getElementById('isFeatured') as HTMLInputElement).checked = post.is_featured;
  (document.getElementById('heroImageUrl') as HTMLInputElement).value = post.hero_image_url || '';
  (document.getElementById('heroImageAlt') as HTMLInputElement).value = post.hero_image_alt || '';

  quill.root.innerHTML = post.content;

  const categorySelect = document.getElementById('selectedCategories') as HTMLSelectElement;
  Array.from(categorySelect.options).forEach((option) => {
    option.selected = post.categories.some((c: BlogCategory) => c.id === option.value);
  });

  const tagSelect = document.getElementById('selectedTags') as HTMLSelectElement;
  Array.from(tagSelect.options).forEach((option) => {
    option.selected = post.tags.some((t: BlogTag) => t.id === option.value);
  });

  (document.getElementById('seoMetaTitle') as HTMLInputElement).value = post.seo_meta_title || '';
  (document.getElementById('seoMetaDescription') as HTMLTextAreaElement).value = post.seo_meta_description || '';
  (document.getElementById('seoKeywords') as HTMLInputElement).value = post.seo_keywords?.join(', ') || '';
  (document.getElementById('seoCanonicalUrl') as HTMLInputElement).value = post.seo_canonical_url || '';

  (document.getElementById('deleteBtn') as HTMLElement).style.display = 'inline-block';

  document.querySelectorAll('.post-item').forEach((item) => {
    item.classList.remove('active');
  });
  document.querySelector(`[data-post-id="${postId}"]`)?.classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Preparar formulario para nuevo post
 */
function newPost(): void {
  clearForm();
  (document.getElementById('slug') as HTMLInputElement).focus();
}

/**
 * Limpiar el formulario
 */
function clearForm(): void {
  (document.getElementById('blogForm') as HTMLFormElement).reset();
  (document.getElementById('postId') as HTMLInputElement).value = '';
  quill.setText('');
  (document.getElementById('deleteBtn') as HTMLElement).style.display = 'none';
  document.querySelectorAll('.post-item').forEach((item) => {
    item.classList.remove('active');
  });
}

/**
 * Manejar submit del formulario
 */
async function handleSubmit(e: Event): Promise<void> {
  e.preventDefault();

  const content = quill.root.innerHTML;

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
    seo_meta_description: (document.getElementById('seoMetaDescription') as HTMLTextAreaElement).value || null,
    seo_keywords: (document.getElementById('seoKeywords') as HTMLInputElement).value
      ? (document.getElementById('seoKeywords') as HTMLInputElement).value.split(',').map((k) => k.trim())
      : null,
    seo_canonical_url: (document.getElementById('seoCanonicalUrl') as HTMLInputElement).value || null,
    categories: Array.from((document.getElementById('selectedCategories') as HTMLSelectElement).selectedOptions).map((o) => o.value),
    tags: Array.from((document.getElementById('selectedTags') as HTMLSelectElement).selectedOptions).map((o) => o.value),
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
}

/**
 * Eliminar un post
 */
async function deletePost(): Promise<void> {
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

/**
 * Inicializar el panel de administración
 */
export function initAdminPanel(): void {
  // Exponer funciones al alcance global
  window.editPost = editPost;
  window.newPost = newPost;
  window.clearForm = clearForm;
  window.deletePost = deletePost;

  // Inicializar cuando el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuill);
  } else {
    initQuill();
  }
}

// Auto-inicializar
initAdminPanel();
