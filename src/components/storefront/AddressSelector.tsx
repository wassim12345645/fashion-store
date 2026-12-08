'use client';

import { useState, useEffect } from 'react';
import { useLanguageStore } from '@/store/useLanguageStore';
import { getDictionary } from '@/dictionaries';
import { WILAYAS, getCommunesByWilaya, Wilaya, Commune } from '@/data/algeria';

interface AddressSelectorProps {
  selectedWilaya: string;
  selectedCommune: string;
  onWilayaChange: (wilayaCode: string) => void;
  onCommuneChange: (communeCode: string) => void;
  disabled?: boolean;
}

export const AddressSelector = ({ 
  selectedWilaya, 
  selectedCommune, 
  onWilayaChange, 
  onCommuneChange,
  disabled = false
}: AddressSelectorProps) => {
  const { language } = useLanguageStore();
  const [mounted, setMounted] = useState(false);
  const [wilayas] = useState(WILAYAS);
  const [communes, setCommunes] = useState<Commune[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // SSR-safe language fallback (default to 'ar' for SSR)
  const currentLanguage = mounted ? language : 'ar';
  const dictionary = getDictionary(currentLanguage);

  useEffect(() => {
    if (selectedWilaya) {
      setCommunes(getCommunesByWilaya(selectedWilaya));
    } else {
      setCommunes([]);
    }
  }, [selectedWilaya]);

  const getWilayaName = (wilaya: Wilaya) => {
    return wilaya[`name_${currentLanguage}` as keyof Wilaya] as string;
  };

  const getCommuneName = (commune: Commune) => {
    return commune[`name_${currentLanguage}` as keyof Commune] as string;
  };

  return (
    <div className="space-y-4">
      {/* Wilaya Select */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          {dictionary.checkout.wilaya} <span className="text-red-500">*</span>
        </label>
        <select
          value={selectedWilaya}
          onChange={(e) => {
            onWilayaChange(e.target.value);
            onCommuneChange('');
          }}
          disabled={disabled}
          className="w-full px-4 py-3 rounded-xl border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-all appearance-none cursor-pointer"
        >
          <option value="">{dictionary.checkout.select_wilaya}</option>
          {wilayas.map((wilaya) => (
            <option key={wilaya.code} value={wilaya.code}>
              {getWilayaName(wilaya)}
            </option>
          ))}
        </select>
      </div>

      {/* Commune Select */}
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-2">
          {dictionary.checkout.commune} <span className="text-red-500">*</span>
        </label>
        <select
          value={selectedCommune}
          onChange={(e) => onCommuneChange(e.target.value)}
          disabled={disabled || communes.length === 0}
          className="w-full px-4 py-3 rounded-xl border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-all appearance-none cursor-pointer disabled:bg-neutral-50 disabled:cursor-not-allowed"
        >
          <option value="">{dictionary.checkout.select_commune}</option>
          {communes.map((commune) => (
            <option key={commune.code} value={commune.code}>
              {getCommuneName(commune)}
            </option>
          ))}
        </select>
        {communes.length === 0 && selectedWilaya && (
          <p className="mt-1 text-sm text-neutral-500">
            {dictionary.checkout.no_communes}
          </p>
        )}
      </div>
    </div>
  );
};