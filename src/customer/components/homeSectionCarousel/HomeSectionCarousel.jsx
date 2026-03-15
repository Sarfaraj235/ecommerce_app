import React, { useState } from "react";
import AliceCarousel from "react-alice-carousel";
import "react-alice-carousel/lib/alice-carousel.css";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/16/solid";
import { useNavigate } from "react-router-dom";
import HomeSectionCard from "../homeSectionCard/HomeSectionCard";

const HomeSectionCarousel = ({ data, sectionName }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const navigate = useNavigate();

    const safeData = Array.isArray(data) ? data : [];

    const items = safeData.map((item, idx) => (
        <div key={item?.id || `${sectionName}-${idx}`} className="flex h-full justify-center">
            <HomeSectionCard
                product={item}
                onClick={() => navigate(`/product/${item?.id}`)}
            />
        </div>
    ));

    const totalItems = items.length;
    const itemsPerSlide = 4;

    const responsive = {
        0: { items: 1 },
        568: { items: 2 },
        1024: { items: 4, itemsFit: "contain" },
    };

    return (
        <div className="relative home-section-carousel">
            <div className="mb-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#1d1b16] text-white flex items-center justify-center text-xs font-semibold tracking-[0.2em]">
                    {sectionName?.charAt(0)?.toUpperCase() || "C"}
                </div>
                <div className="flex-1">
                    <h2 className="text-2xl font-semibold text-stone-900">
                        {sectionName}
                    </h2>
                    <p className="text-sm text-stone-500">Curated selections, updated weekly.</p>
                </div>
                <span className="hidden md:block h-[1px] flex-1 bg-stone-200"></span>
            </div>

            <AliceCarousel
                mouseTracking
                items={items}
                responsive={responsive}
                activeIndex={activeIndex}
                onSlideChanged={(e) => setActiveIndex(e.item)}
                disableDotsControls
                renderPrevButton={() =>
                    activeIndex > 0 && (
                        <button
                            onClick={() => setActiveIndex(activeIndex - 1)}
                            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/70 bg-white/80 shadow-md backdrop-blur w-10 h-10 flex items-center justify-center hover:bg-white transition z-10"
                        >
                            <ChevronLeftIcon className="w-5 h-5 text-stone-800" />
                        </button>
                    )
                }
                renderNextButton={() =>
                    activeIndex < totalItems - itemsPerSlide && (
                        <button
                            onClick={() => setActiveIndex(activeIndex + 1)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/70 bg-white/80 shadow-md backdrop-blur w-10 h-10 flex items-center justify-center hover:bg-white transition z-10"
                        >
                            <ChevronRightIcon className="w-5 h-5 text-stone-800" />
                        </button>
                    )
                }
            />
        </div>
    );
};

export default HomeSectionCarousel;
