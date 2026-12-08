'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import productService from '@/services/productService';
import type { Product } from '@/types/product';
import { useLanguageStore } from '@/store/useLanguageStore';

export default function AdminProductsPage() {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [products, setProducts] = useState<Product[]>(() => {
    return productService.getMockProducts().products;
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'draft'>('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.details.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.details.title_ar.includes(searchTerm) ||
      p.details.title_fr.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || p.details.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const toggleStatus = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const nextStatus = p.details.status === 'active' ? 'draft' : 'active';
          return {
            ...p,
            details: {
              ...p.details,
              status: nextStatus,
            },
          };
        }
        return p;
      })
    );
  };

  return (
    <div className="space-y-6" dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}>
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-neutral-900">
            Gestion des Produits / إدارة المنتجات
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Gérez votre catalogue de streetwear casual
          </p>
        </div>

        <button
          onClick={() => {
            alert('Formulaire de création de produit (Arabe / Français / Anglais)');
          }}
          className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-sm font-medium transition-all shadow-sm"
        >
          + Ajouter un Produit / إضافة منتج
        </button>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-center">
        <div className="w-full sm:w-96 relative">
          <input
            type="text"
            placeholder="Rechercher par titre (AR, FR, EN)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          {(['all', 'active', 'draft'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${
                selectedFilter === filter
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              {filter === 'all'
                ? 'Tous (الكل)'
                : filter === 'active'
                ? 'Actifs (نشط)'
                : 'Brouillons (مسودات)'}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-6 py-4 text-right text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  Image
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  Titre (AR)
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  Titre (FR)
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  Titre (EN)
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  Handle
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  Prix
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-neutral-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <img
                      src={product.images[0]?.url || '/placeholder.png'}
                      alt={product.details.title}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-neutral-900 text-right">{product.details.title_ar || '—'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-neutral-900">{product.details.title_fr || '—'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-neutral-900">{product.details.title_en || '—'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <code className="text-sm text-neutral-500 font-mono">{product.handle}</code>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${
                        product.details.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-neutral-100 text-neutral-700'
                      }`}
                    >
                      {product.details.status === 'active'
                        ? currentLanguage === 'ar'
                          ? 'نشط'
                          : currentLanguage === 'fr'
                          ? 'Actif'
                          : 'Active'
                        : currentLanguage === 'ar'
                        ? 'مسودة'
                        : currentLanguage === 'fr'
                        ? 'Brouillon'
                        : 'Draft'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-neutral-900">${product.variants[0]?.price / 100 || 0}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleStatus(product.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                      >
                        {product.details.status === 'active'
                          ? currentLanguage === 'ar'
                            ? 'تعطيل'
                            : currentLanguage === 'fr'
                            ? 'Désactiver'
                            : 'Deactivate'
                          : currentLanguage === 'ar'
                          ? 'تفعيل'
                          : currentLanguage === 'fr'
                          ? 'Activer'
                          : 'Activate'}
                      </button>
                      <Link
                        href={`/products/${product.handle}`}
                        target="_blank"
                        className="px-2.5 py-1.5 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
                      >
                        {currentLanguage === 'ar' ? 'معاينة ↗' : currentLanguage === 'fr' ? 'Aperçu ↗' : 'Preview ↗'}
                      </Link>
                      <button
                        onClick={() => alert(`Modifier ${product.details.title}`)}
                        className="px-2.5 py-1.5 rounded-lg bg-neutral-100 text-xs font-medium text-neutral-700 hover:bg-neutral-200"
                      >
                        {currentLanguage === 'ar' ? 'تعديل' : currentLanguage === 'fr' ? 'Éditer' : 'Edit'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}