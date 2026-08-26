import { useState, useEffect, useCallback, useMemo } from "react";
import useDebounce from "./useDebounce";
import {
  getPlaceSuggestions,
  type PlaceSuggestion,
} from "@/utils/func/google-map";

interface UseAddressAutocompleteProps {
  initialValue?: string;
  delay?: number;
  types?: string;
  enableZipSearch?: boolean;
  country?: string;
}

export const useAddressAutocomplete = ({
  initialValue = "",
  delay = 500,
  types = "address",
  enableZipSearch = false,
  country,
}: UseAddressAutocompleteProps = {}) => {
  const [query, setQuery] = useState(initialValue);
  const [isFocused, setIsFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [resolving, setResolving] = useState<string | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);

  const debouncedQuery = useDebounce(query, delay);

  const isZip = useMemo(() => {
    if (!enableZipSearch) return false;
    return /^\d{5}$/.test(debouncedQuery.trim());
  }, [debouncedQuery, enableZipSearch]);

  useEffect(() => {
    let cancelled = false;
    console.log("[useAddressAutocomplete] Effect triggered", {
      debouncedQuery,
      isFocused,
      resolving,
      selectedAddress,
    });

    const search = async () => {
      try {
        const q = debouncedQuery?.trim();

        const isSkipped =
          !q ||
          q.length < 2 ||
          !isFocused ||
          resolving ||
          (selectedAddress && q.toLowerCase() === selectedAddress.toLowerCase());

        if (isSkipped) {
          console.log("[useAddressAutocomplete] Search skipped", {
            reason: !q
              ? "empty"
              : q.length < 2
              ? "too short"
              : !isFocused
              ? "not focused"
              : resolving
              ? `resolving ${resolving}`
              : "already selected",
            q,
          });
          if (!resolving) {
            setSuggestions([]);
          }
          return;
        }

        console.log("[useAddressAutocomplete] Starting search for:", q);
        const res = await getPlaceSuggestions(q, { types, country });
        
        if (!cancelled) {
          console.log("[useAddressAutocomplete] Received results:", res.length);
          if (isZip && enableZipSearch) {
            const zipSuggestion: PlaceSuggestion = {
              description: `Zip code: ${q}`,
              placeId: `zip-${q}`,
            };
            setSuggestions([zipSuggestion, ...res]);
          } else {
            setSuggestions(res);
          }
        } else {
          console.log("[useAddressAutocomplete] Search cancelled for:", q);
        }
      } catch (error) {
        console.log("[useAddressAutocomplete] Error:", error);
      }
    };

    search();

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, isFocused, selectedAddress, resolving, types, country, isZip, enableZipSearch]);

  const handleQueryChange = useCallback(
    (text: string) => {
      console.log("[useAddressAutocomplete] handleQueryChange", { text, isFocused });
      setQuery(text);
      // Ensure we are in a focused state when user is typing
      if (!isFocused) {
        setIsFocused(true);
      }
      if (
        selectedAddress &&
        text.trim().toLowerCase() !== selectedAddress.trim().toLowerCase()
      ) {
        setSelectedAddress(null);
      }
    },
    [selectedAddress, isFocused],
  );

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  return {
    query,
    setQuery,
    handleQueryChange,
    isFocused,
    setIsFocused,
    suggestions,
    setSuggestions,
    clearSuggestions,
    resolving,
    setResolving,
    selectedAddress,
    setSelectedAddress,
    debouncedQuery,
    isZip,
  };
};
