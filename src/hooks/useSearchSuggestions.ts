import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { usePathname } from "next/navigation";
import * as api from "@/api/apiRoutes";
import { setProductBySearch } from "@/redux/slices/productFilterSlice";
import { isProductsPath } from "@/utils/zonePrefixable";
import useUrlProductFilters from "@/hooks/useUrlProductFilters";

// Debounced product search suggestions for the header's search field.
const useSearchSuggestions = () => {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const { setSearch: setUrlSearch } = useUrlProductFilters();
  const cityLat = useSelector((state: any) => state.City.city?.latitude);
  const cityLng = useSelector((state: any) => state.City.city?.longitude);
  const filter = useSelector((state: any) => state.ProductFilter);

  const [searchText, setSearchText] = useState("");
  const [isSuggLoading, setIsSuggLoading] = useState(false);
  const [isSuggError, setIsSuggError] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Seed search text from URL parameter
  useEffect(() => {
    if (isProductsPath(pathname)) {
      const q = new URLSearchParams(window.location.search).get("q");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors the URL into the field
      setSearchText(typeof q === "string" ? q : "");
    }
  }, [pathname]);

  const handleSearchData = async (searchValue: string) => {
    setIsSuggLoading(true);
    setIsSuggError(false);
    try {
      const response = await api.getProductByFilter({
        latitude: cityLat,
        longitude: cityLng,
        filters: {
          search: searchValue,
          category_id: filter?.searchedCategory,
        },
      });
      dispatch(setProductBySearch({ data: response?.data }));
      setIsSuggLoading(false);
    } catch (error: any) {
      setIsSuggLoading(false);
      setIsSuggError(true);
      console.log("Error", error?.message);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchText(value);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    if (value.trim() === "") {
      dispatch(setProductBySearch({ data: [] }));
      if (isProductsPath(pathname)) setUrlSearch(null);
      setIsSuggError(false);
      return;
    }
    setIsSuggLoading(true);
    typingTimeoutRef.current = setTimeout(() => {
      handleSearchData(value);
      if (isProductsPath(pathname)) setUrlSearch(value);
    }, 400);
  };

  const handleSearchRetry = () => {
    if (searchText?.trim()) {
      handleSearchData(searchText);
    }
  };

  return {
    searchText,
    setSearchText,
    isSuggLoading,
    isSuggError,
    handleSearch,
    handleSearchRetry,
  };
};

export default useSearchSuggestions;
