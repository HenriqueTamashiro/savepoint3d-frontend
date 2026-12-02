import { useEffect, useMemo, useState, SubmitEvent } from "react";
import { fetchPost, persistPost, uploadPostImage } from "../../services/api";

import {
  createAdminProduct,
  fetchAdminProducts,
  removeAdminProduct,
  updateAdminProduct,
} from "../../services/admin";

import { Post } from "../../types/post";

import {
  EditableSection,
  EDITABLE_SECTIONS,
  EMPTY_PRODUCT,
  ProductForm,
} from "./interface";
import { AdminProduct, AdminProductInput } from "../../types/admin";

function createSectionPost(section: EditableSection): Post {
  return {
    id: `local-${section.key}`,
    authorId: "local-dashboard",
    title: section.defaultTitle,
    content: section.defaultContent,
    type: section.type,
    tag: section.tag,
    imageUrl: section.defaultImageUrl,
    url: section.supportsVideo ? "/assets/video/hero-video.mp4" : null,
    show: true,
  };
}

function findSectionPost(
  posts: Post[],
  section: EditableSection,
): Post | undefined {
  const exact = posts.find(
    (post) =>
      post.type === section.type && post.tag?.toUpperCase() === section.tag,
  );
  if (exact) return exact;

  const sameType = posts.filter((post) => post.type === section.type);
  return sameType.length === 1 ? sameType[0] : undefined;
}

export function useDashboard() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedKey, setSelectedKey] = useState(EDITABLE_SECTIONS[0].key);
  const [draft, setDraft] = useState<Post>(() =>
    createSectionPost(EDITABLE_SECTIONS[0]),
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [message, setMessage] = useState("");

  const selectedSection = useMemo(
    () =>
      EDITABLE_SECTIONS.find((section) => section.key === selectedKey) ??
      EDITABLE_SECTIONS[0],
    [selectedKey],
  );

  useEffect(() => {
    fetchPost()
      .then((fetchedPosts) => {
        setPosts(fetchedPosts);
        setDraft(
          findSectionPost(fetchedPosts, EDITABLE_SECTIONS[0]) ??
            createSectionPost(EDITABLE_SECTIONS[0]),
        );
      })
      .catch(() => setMessage("Não foi possível carregar o conteúdo da API."))
      .finally(() => setLoading(false));
  }, []);

  function selectSection(key: string) {
    const section =
      EDITABLE_SECTIONS.find((item) => item.key === key) ??
      EDITABLE_SECTIONS[0];
    setSelectedKey(section.key);
    setDraft(findSectionPost(posts, section) ?? createSectionPost(section));
    setMessage("");
  }

  function updateField<K extends keyof Post>(field: K, value: Post[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  async function save() {
    const normalizedDraft = {
      ...draft,
      type: selectedSection.type,
      tag: selectedSection.tag,
    };
    setSaving(true);
    setMessage("");
    try {
      const savedPost = await persistPost(normalizedDraft);
      setDraft(savedPost);
      setPosts((current) => {
        const exists = current.some((post) => post.id === normalizedDraft.id);
        return exists
          ? current.map((post) =>
              post.id === normalizedDraft.id ? savedPost : post,
            )
          : [...current, savedPost];
      });
      setMessage("Alterações publicadas com segurança.");
    } catch (reason) {
      setMessage(
        reason instanceof Error
          ? reason.message
          : "Não foi possível salvar as alterações.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function reset() {
    try {
      const fetchedPosts = await fetchPost();
      setPosts(fetchedPosts);
      setDraft(
        findSectionPost(fetchedPosts, selectedSection) ??
          createSectionPost(selectedSection),
      );
      setMessage("Exibindo o conteúdo publicado.");
    } catch {
      setDraft(createSectionPost(selectedSection));
      setMessage("Exibindo o conteúdo padrão.");
    }
  }

  async function uploadImage(file: File) {
    setUploadingImage(true);
    setMessage("");
    try {
      const imageUrl = await uploadPostImage(file);
      updateField("imageUrl", imageUrl);
      setMessage("Imagem enviada. Salve as alterações para publicar.");
    } catch (reason) {
      setMessage(
        reason instanceof Error
          ? reason.message
          : "Não foi possível enviar a imagem.",
      );
    } finally {
      setUploadingImage(false);
    }
  }

  return {
    draft,
    loading,
    saving,
    uploadingImage,
    message,
    selectedKey,
    selectedSection,
    setSelectedKey: selectSection,
    updateField,
    save,
    uploadImage,
    reset,
  };
}

//AdminPanel

export function panelError(reason: unknown) {
  return reason instanceof Error
    ? reason.message
    : "Não foi possível concluir a operação";
}

function toProductForm(product: AdminProduct): ProductForm {
  return {
    name: product.name,
    location: product.location ?? "",
    tag: product.tag,
    active: product.active,
    alt: product.alt,
    category: product.category,
    categoryLabel: product.categoryLabel,
    galleryImages: product.galleryImages.map(({ imageUrl, alt }) => ({
      imageUrl,
      alt,
    })),
    imageUrl: product.imageUrl,
    price: String(product.price),
    compareAtPrice:
      product.compareAtPrice === null ? "" : String(product.compareAtPrice),
    material: product.material,
    scale: product.scale,
    stock: product.stock === null ? "" : String(product.stock),
  };
}

function toProductInput(
  form: ProductForm,
  editingId: string | null,
): AdminProductInput {
  return {
    category: form.category,
    categoryLabel: form.categoryLabel,
    name: form.name,
    scale: form.scale || undefined,
    material: form.material || undefined,
    price: form.price,
    compareAtPrice: form.compareAtPrice || null,
    tag: form.tag || undefined,
    stock: form.stock === "" ? null : Number(form.stock),
    galleryImages: form.galleryImages,
    imageUrl: form.imageUrl || undefined,
    alt: form.alt || undefined,
    location: form.location || undefined,
    ...(editingId ? { active: form.active } : {}),
  };
}

export function useProductsAdmin() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [form, setForm] = useState<ProductForm>(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchAdminProducts()
      .then(setProducts)
      .catch((reason) => setMessage(panelError(reason)))
      .finally(() => setLoading(false));
  }, []);

  function setField<K extends keyof ProductForm>(
    field: K,
    value: ProductForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function edit(product: AdminProduct) {
    setEditingId(product.id);
    setForm(toProductForm(product));
    setMessage("");
  }

  function reset() {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setMessage("");
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const input = toProductInput(form, editingId);

    try {
      if (editingId) {
        const updated = await updateAdminProduct(editingId, input);
        setProducts((current) =>
          current.map((product) =>
            product.id === editingId ? { ...product, ...updated } : product,
          ),
        );
        setMessage("Produto Atualizado!");
      } else {
        await createAdminProduct(input);
        setProducts(await fetchAdminProducts());
        setMessage(`Novo produto adicionado: ${input.name}`);
        setForm(EMPTY_PRODUCT);
      }
    } catch (reason) {
      setMessage(panelError(reason));
    } finally {
      setSaving(false);
    }
  }

  async function remove(product: AdminProduct) {
    if (!window.confirm(`Remover “${product.name}” do catálogo público?`))
      return;
    try {
      await removeAdminProduct(product.id);
      setProducts((current) =>
        current.map((item) =>
          item.id === product.id ? { ...item, active: false } : item,
        ),
      );
      if (editingId === product.id) reset();
    } catch (reason) {
      setMessage(panelError(reason));
    }
  }

  async function upload(file: File) {
    setUploading(true);
    try {
      setField("imageUrl", await uploadPostImage(file));
      setMessage("Imagem enviada e vinculada ao formulário.");
    } catch (reason) {
      setMessage(panelError(reason));
    } finally {
      setUploading(false);
    }
  }

  const activeCount = products.filter((product) => product.active).length;

  return {
    products,
    form,
    editingId,
    loading,
    saving,
    uploading,
    message,
    activeCount,
    setField,
    edit,
    reset,
    submit,
    remove,
    upload,
  };
}
