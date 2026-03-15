import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MainCarouselData } from "../../homeCaurosel/mainCarouselData";
import HomeSectionCarousel from "../../homeSectionCarousel/HomeSectionCarousel.jsx";
import { fetchProductsList } from "../../../../state/product/productApi";

const ITEMS_PER_SECTION = 12;
const PRODUCT_PLACEHOLDER = "https://via.placeholder.com/320x420?text=Product";
const HOME_DEFAULT_COLORS = [];
const HOME_DEFAULT_SIZES = [];
const HOME_SECTIONS = [
  {
    sectionName: "Men's Kurta",
    categories: ["mens_kurta", "men_kurta", "mens kurta", "men kurta"],
  },
  {
    sectionName: "Men's Jackets",
    categories: [
      "mens_jackets",
      "mens_jacket",
      "men_jackets",
      "men_jacket",
      "mens jacket",
      "men jacket",
      "jackets",
      "jacket",
    ],
  },
  {
    sectionName: "Men's Watches",
    categories: [
      "mens_watches",
      "men_watches",
      "mens_watch",
      "men_watch",
      "mens watches",
      "men watches",
      "mens watch",
      "men watch",
      "watches",
      "watch",
      "mens_watchs",
      "men_watchs",
      "mens watchs",
      "men watchs",
    ],
  },
  {
    sectionName: "Women's Tops",
    categories: [
      "womens_top",
      "women_top",
      "womens_tops",
      "women_tops",
      "womens top",
      "women top",
      "womens tops",
      "women tops",
      "top",
      "tops",
    ],
  },
  {
    sectionName: "Women's Dresses",
    categories: [
      "womens_dress",
      "women_dress",
      "womens_dresses",
      "women_dresses",
      "womens dress",
      "women dress",
      "womens dresses",
      "women dresses",
      "dress",
      "dresses",
    ],
  },
  {
    sectionName: "Women's Pants",
    categories: [
      "womens_pant",
      "women_pant",
      "womens_pants",
      "women_pants",
      "womens pant",
      "women pant",
      "womens pants",
      "women pants",
      "pant",
      "pants",
      "trouser",
      "trousers",
    ],
  },
];

const normalizeProduct = (item, idx) => ({
  ...item,
  id: item?.id || item?._id || item?.productId || `home-${idx}`,
  image: item?.image || item?.imageUrl || item?.images?.[0] || item?.imageUrls?.[0] || PRODUCT_PLACEHOLDER,
  title: item?.title || item?.name || "Untitled Product",
});

const parseProductList = (responseData) =>
  (Array.isArray(responseData) && responseData) ||
  (Array.isArray(responseData?.content) && responseData.content) ||
  (Array.isArray(responseData?.products) && responseData.products) ||
  (Array.isArray(responseData?.data) && responseData.data) ||
  [];

const buildParams = (category) => {
  const params = new URLSearchParams();
  HOME_DEFAULT_COLORS.filter(Boolean).forEach((color) => params.append("color", color));
  HOME_DEFAULT_SIZES.filter(Boolean).forEach((size) => params.append("size", size));
  params.append("category", category);
  params.append("minPrice", "0");
  params.append("maxPrice", "100000");
  params.append("minDiscount", "0");
  params.append("sort", "newest");
  params.append("stock", "");
  params.append("pageNumber", "0");
  params.append("pageSize", "100");
  return params;
};

const HeroCarousel = ({ slides, intervalMs = 3500 }) => {
  const safeSlides = Array.isArray(slides) ? slides : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const totalSlides = safeSlides.length;

  useEffect(() => {
    if (totalSlides <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % totalSlides);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [totalSlides, intervalMs]);

  const goTo = (nextIndex) => {
    if (!totalSlides) return;
    const safeIndex = ((nextIndex % totalSlides) + totalSlides) % totalSlides;
    setActiveIndex(safeIndex);
  };

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[28px] border border-white/60 bg-white/70 shadow-[0_30px_80px_-40px_rgba(15,23,42,0.45)] backdrop-blur sm:h-[380px] lg:h-[440px]">
      <div className="absolute inset-0">
        {safeSlides.map((slide, index) => (
          <img
            key={`${slide?.image}-${index}`}
            src={slide?.image}
            alt={slide?.alt || `Homepage banner ${index + 1}`}
            loading={index === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-contain bg-white transition-opacity duration-700 ${
              index === activeIndex ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-black/15 via-transparent to-black/10" />

      <div className="absolute bottom-4 left-4 flex items-center gap-2">
        {safeSlides.map((_, index) => (
          <button
            key={`dot-${index}`}
            type="button"
            onClick={() => goTo(index)}
            className={`h-2.5 w-2.5 rounded-full transition ${
              index === activeIndex ? "bg-white" : "bg-white/50"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      <div className="absolute bottom-4 right-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          className="h-9 w-9 rounded-full border border-white/60 bg-white/70 text-sm font-semibold text-stone-900 shadow-sm transition hover:bg-white"
          aria-label="Previous slide"
        >
          &lt;
        </button>
        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          className="h-9 w-9 rounded-full border border-white/60 bg-white/70 text-sm font-semibold text-stone-900 shadow-sm transition hover:bg-white"
          aria-label="Next slide"
        >
          &gt;
        </button>
      </div>
    </div>
  );
};

const HomePage = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const heroSlides = useMemo(() => MainCarouselData || [], []);

  useEffect(() => {
    let cancelled = false;

    const fetchSectionProducts = async (section) => {
      const merged = new Map();

      for (const category of section.categories) {
        try {
          const { data } = await fetchProductsList(buildParams(category));
          const items = parseProductList(data).map(normalizeProduct);
          items.forEach((item) => {
            if (!merged.has(item.id)) merged.set(item.id, item);
          });
        } catch {
          // Keep trying fallback category aliases for this section.
        }
      }

      const mergedItems = Array.from(merged.values());
      const isWatchesSection = section.sectionName === "Men's Watches";
      const items = isWatchesSection ? mergedItems : mergedItems.slice(0, ITEMS_PER_SECTION);

      return { sectionName: section.sectionName, items };
    };

    const loadHomeSections = async () => {
      setLoading(true);
      setError("");
      try {
        const sectionResults = await Promise.all(HOME_SECTIONS.map(fetchSectionProducts));
        if (!cancelled) {
          setSections(sectionResults);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || err?.message || "Unable to load homepage products.");
          setSections(HOME_SECTIONS.map((section) => ({ sectionName: section.sectionName, items: [] })));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadHomeSections();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="bg-[#f8f4ef]">
      <section className="lux-hero lux-pattern relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#efe6da] blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-24 h-80 w-80 rounded-full bg-[#f7e3d1] blur-3xl" />

        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 pb-12 pt-6 lg:pb-14 lg:pt-10">
          <div className="relative lux-fade-up">
            <HeroCarousel slides={heroSlides} />
          </div>

          <div className="space-y-6 lux-fade-up-delay">
            <p className="text-xs font-semibold uppercase tracking-[0.38em] text-stone-500">
              Modern Indian Wear
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-stone-900 sm:text-5xl lg:text-6xl font-['Cormorant_Garamond',serif]">
              Elevated essentials for modern celebrations.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">
              Discover premium edits in festive, work, and everyday silhouettes. Crafted for comfort,
              curated for presence, delivered fast.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/search?feed=new_arrivals&sort=newest&pageNumber=1&pageSize=12"
                className="rounded-full bg-[#1d1b16] px-7 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-white shadow-[0_12px_30px_-18px_rgba(15,23,42,0.6)] transition hover:translate-y-[-1px] hover:shadow-[0_18px_40px_-18px_rgba(15,23,42,0.55)]"
              >
                Shop New Arrivals
              </Link>
              <Link
                to="/search?segment=all&sort=newest&pageNumber=1&pageSize=12"
                className="rounded-full border border-[#1d1b16] px-7 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#1d1b16] transition hover:bg-white/80 hover:translate-y-[-1px]"
              >
                Explore Collections
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-3 text-xs text-stone-600 sm:text-sm">
              {[
                { label: "Delivery", value: "2-4 days" },
                { label: "Returns", value: "30 days" },
                { label: "Quality", value: "Premium" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/80 bg-white/80 p-3 shadow-[0_10px_30px_-24px_rgba(15,23,42,0.4)]"
                >
                  <p className="text-[10px] uppercase tracking-[0.25em] text-stone-400">{item.label}</p>
                  <p className="mt-1 text-sm font-semibold text-stone-900">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/80 bg-white/80 px-6 py-5 shadow-[0_18px_45px_-28px_rgba(15,23,42,0.4)] backdrop-blur">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-stone-500">
            Trending categories
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-stone-700">
            {["Kurta Sets", "Festive Wear", "Luxury Sarees", "Everyday Linen", "Statement Jackets"].map(
              (label) => (
                <span
                  key={label}
                  className="rounded-full border border-stone-200 bg-white/90 px-4 py-2"
                >
                  {label}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      <section id="home-sections" className="mx-auto flex max-w-6xl flex-col justify-center space-y-10 px-6 pb-16">
        {loading && <p className="text-sm text-stone-500">Loading homepage products...</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}

        {!loading &&
          sections.map((section) => (
            <div
              key={section.sectionName}
              id={section.sectionName === "Men's Kurta" ? "mens-kurta" : undefined}
              className="rounded-[32px] border border-white/80 bg-white/80 p-6 shadow-[0_20px_55px_-32px_rgba(15,23,42,0.4)] backdrop-blur"
            >
              {section.items.length > 0 ? (
                <HomeSectionCarousel data={section.items} sectionName={section.sectionName} />
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-semibold text-stone-900">{section.sectionName}</h2>
                    <span className="h-[1px] flex-1 bg-stone-200"></span>
                  </div>
                  <p className="text-sm text-stone-500">
                    No products available in this section right now.
                  </p>
                </div>
              )}
            </div>
          ))}
      </section>
    </div>
  );
};

export default HomePage;

