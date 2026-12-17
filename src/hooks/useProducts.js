import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

function sortProducts(list, sort) {
  const items = [...list];
  switch (sort) {
    case "price_asc":
      return items.sort((a, b) => a.price - b.price);
    case "price_desc":
      return items.sort((a, b) => b.price - a.price);
    case "newest":
      return items.sort(
        (a, b) => new Date(b.created_date || 0) - new Date(a.created_date || 0)
      );
    case "discount":
      return items.sort(
        (a, b) =>
          (1 - b.price / (b.original_price || b.price)) -
          (1 - a.price / (a.original_price || a.price))
      );
    case "rating":
      return items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    case "popular":
      return items.sort((a, b) => (b.review_count || 0) - (a.review_count || 0));
    default:
      return items;
  }
}

export function useProducts({ q, category, minPrice, maxPrice, rating, brand, inStock, sort } = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const query = { is_active: true };
    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (minPrice) query.price = { ...(query.price || {}), $gte: Number(minPrice) };
    if (maxPrice) query.price = { ...(query.price || {}), $lte: Number(maxPrice) };
    if (rating) query.rating = { $gte: Number(rating) };

    base44.entities.Product.filter(query, { limit: 200 })
      .then((page) => {
        if (!active) return;
        let items = page.items || [];
        if (inStock) items = items.filter((item) => Number(item.stock) > 0);
        if (q) {
          const needle = q.trim().toLowerCase();
          items = items.filter((item) =>
            [item.name, item.brand, item.category, item.description]
              .filter(Boolean)
              .some((field) => field.toLowerCase().includes(needle))
          );
        }
        setProducts(sortProducts(items, sort));
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, minPrice, maxPrice, rating, brand, inStock, sort]);

  return { products, loading, error };
}

export function useProductBySlug(slug) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    base44.entities.Product.filter({ slug }, { limit: 1 })
      .then((result) => {
        if (!active) return;
        const items = Array.isArray(result) ? result : result.items || [];
        setProduct(items[0] || null);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return { product, loading };
}

export function useCategories() {
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    let active = true;
    base44.entities.Category.list({ sort: "display_order" })
      .then((page) => {
        if (active) setCategories(Array.isArray(page) ? page : page.items || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return categories;
}

export function useBrands() {
  const [brands, setBrands] = useState([]);
  useEffect(() => {
    let active = true;
    base44.entities.Product.list({ distinct: "brand" })
      .then((result) => {
        if (!active) return;
        const items = Array.isArray(result) ? result : result.items || [];
        setBrands(items.filter(Boolean).sort());
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return brands;
}

export function useProductReviews(productId) {
  const [reviews, setReviews] = useState([]);
  useEffect(() => {
    if (!productId) return;
    let active = true;
    base44.entities.Review.filter({ product_id: productId }, { sort: "-created_date", limit: 50 })
      .then((page) => {
        if (active) setReviews(page.items || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [productId]);
  return reviews;
}