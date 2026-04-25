import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { products } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import SectionHeading from "@/components/SectionHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { Slider } from "@/components/ui/slider";

const categories = [
  { label: "All", value: "" },
  { label: "T-Shirts", value: "t-shirts" },
  { label: "Shirts", value: "shirts" },
  { label: "Jeans & Cargo", value: "jeans-cargo" },
];

const sortOptions = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Most Popular", value: "popular" },
  { label: "Highest Rated", value: "rating" },
];

const allPrices = products.map((p) => p.discountPrice || p.price);
const minPrice = Math.min(...allPrices);
const maxPrice = Math.max(...allPrices);

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category") || "";
  const [sort, setSort] = useState("newest");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState<[number, number]>([minPrice, maxPrice]);

  const sizes = ["S", "M", "L", "XL", "XXL"];

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const filtered = useMemo(() => {
    let result = [...products];

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    // Category
    if (categoryParam) {
      result = result.filter((p) => p.category === categoryParam);
    }

    // Size
    if (selectedSizes.length > 0) {
      result = result.filter((p) => p.sizes.some((s) => selectedSizes.includes(s)));
    }

    // Price range
    result = result.filter((p) => {
      const price = p.discountPrice || p.price;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // Sort
    switch (sort) {
      case "price-asc":
        result.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        break;
      case "price-desc":
        result.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        break;
      case "popular":
        result.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
    }

    return result;
  }, [categoryParam, sort, selectedSizes, searchQuery, priceRange]);

  const hasActiveFilters = searchQuery || categoryParam || selectedSizes.length > 0 || priceRange[0] !== minPrice || priceRange[1] !== maxPrice;

  const clearFilters = () => {
    setSearchQuery("");
    setSearchParams({});
    setSelectedSizes([]);
    setPriceRange([minPrice, maxPrice]);
    setSort("newest");
  };

  return (
    <div className="container mx-auto px-4 py-10">
      <SectionHeading
        title={categoryParam ? categories.find((c) => c.value === categoryParam)?.label || "Shop" : "Shop All"}
        subtitle={`${filtered.length} products`}
      />

      {/* Search bar */}
      <div className="relative max-w-md mx-auto mb-8">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-10"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="space-y-4 mb-8">
        <div className="flex flex-wrap items-center gap-3">
          {/* Category pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Button
                key={cat.value}
                variant={categoryParam === cat.value ? "default" : "gold-outline"}
                size="sm"
                onClick={() => {
                  if (cat.value) {
                    setSearchParams({ category: cat.value });
                  } else {
                    setSearchParams({});
                  }
                }}
              >
                {cat.label}
              </Button>
            ))}
          </div>

          <div className="border-l border-border h-6 mx-2 hidden md:block" />

          {/* Size filters */}
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <button
                key={size}
                onClick={() => toggleSize(size)}
                className={`px-3 py-1 text-xs font-body rounded border transition-all duration-200 ${
                  selectedSizes.includes(size)
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:border-secondary"
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-3">
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-xs text-secondary hover:underline font-body">
                Clear all
              </button>
            )}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-card border border-border rounded px-3 py-2 text-sm font-body text-foreground focus:outline-none focus:border-secondary"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Price range filter */}
        <div className="flex items-center gap-4 max-w-sm">
          <span className="text-xs font-body text-muted-foreground whitespace-nowrap">Price:</span>
          <span className="text-xs font-body text-foreground whitespace-nowrap">₹{priceRange[0].toLocaleString()}</span>
          <Slider
            min={minPrice}
            max={maxPrice}
            step={100}
            value={priceRange}
            onValueChange={(v) => setPriceRange(v as [number, number])}
            className="flex-1"
          />
          <span className="text-xs font-body text-foreground whitespace-nowrap">₹{priceRange[1].toLocaleString()}</span>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="font-heading text-2xl text-muted-foreground">No products found</p>
          <p className="font-body text-muted-foreground mt-2">Try adjusting your filters</p>
          {hasActiveFilters && (
            <Button variant="gold-outline" className="mt-4" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default Shop;
