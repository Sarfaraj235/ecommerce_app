import React from "react";
import { useNavigate } from "react-router-dom";

const HomeSectionCard = ({ product, onClick }) => {
  const navigate = useNavigate();
  const productId =
    product?.id ||
    product?._id ||
    product?.productId ||
    product?.product_id ||
    product?.product?.id ||
    product?.product?._id;

  const handleClick = () => {
    if (typeof onClick === "function") {
      onClick();
      return;
    }
    if (productId !== undefined && productId !== null && String(productId).trim() !== "") {
      navigate(`/product/${productId}`);
    }
  };

  const price = Number(product?.discountedPrice ?? product?.price ?? product?.sellingPrice ?? 0);
  const oldPrice = Number(product?.mrp ?? product?.oldPrice ?? product?.price ?? price);
  const showPrice = Number.isFinite(price) && price > 0;
  const brand = product?.brand || product?.brandName || product?.seller || "Collection";
  const discount =
    Number.isFinite(oldPrice) && oldPrice > price && price > 0
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : 0;

  return (
    <div
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleClick();
      }}
      className="group h-full min-h-[360px] w-64 cursor-pointer rounded-2xl border border-white/60 bg-white/80 p-4 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.45)] transition hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(15,23,42,0.45)]"
    >
      <div className="relative overflow-hidden rounded-xl bg-[#f2eee7]">
        <img
          src={product.image}
          alt={product.title || "product"}
          className="h-52 w-full object-cover object-top transition duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-[#1d1b16] px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white">
            {discount}% off
          </span>
        )}
      </div>

      <div className="mt-3 flex h-full flex-col space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">{brand}</p>
        <p className="text-sm font-medium text-stone-900 leading-5 overflow-hidden text-ellipsis [display:-webkit-box] [-webkit-line-clamp:2] [-webkit-box-orient:vertical]">
          {product.title}
        </p>
        {showPrice && (
          <div className="mt-auto flex items-center gap-2">
            <span className="text-sm font-semibold text-stone-900">Rs {price}</span>
            {oldPrice > price && (
              <span className="text-xs text-stone-400 line-through">Rs {oldPrice}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );

};

export default HomeSectionCard
