import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { calculateDiscount } from "./discountUtils";
import { addItemToCart, getCart } from "../../../state/cart/Action";
import { useState } from "react";

const normalizeSizeOptions = (sizes) => {
  if (!Array.isArray(sizes) || sizes.length === 0) return ["M"];

  return sizes
    .map((size) => {
      if (typeof size === "string" || typeof size === "number") return String(size);
      if (size && typeof size === "object") return String(size.name || size.size || "");
      return "";
    })
    .filter(Boolean);
};

const ProductCard = ({ product }) => {
  const { id, image, title, brand, price, oldPrice } = product;

  const discount = calculateDiscount(oldPrice, price);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { jwt } = useSelector((state) => state.auth);
  const [actionError, setActionError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const sizeOptions = normalizeSizeOptions(product?.sizes || product?.size);
  const activeSize = sizeOptions[0] || "M";

  const addToCartAndNavigate = async (targetRoute) => {
    if (!jwt) {
      const redirect = encodeURIComponent(targetRoute);
      navigate(`/login?redirect=${redirect}`);
      return;
    }

    const numericProductId = Number(id);
    if (Number.isNaN(numericProductId) || numericProductId <= 0) {
      navigate(`/product/${id}`);
      return;
    }

    try {
      setActionError("");
      await dispatch(
        addItemToCart({
          productId: numericProductId,
          size: activeSize,
          quantity: 1,
        })
      );
      await dispatch(getCart());
      navigate(targetRoute);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401 || status === 403 || err?.message === "Forbidden") {
        const redirect = encodeURIComponent(targetRoute);
        navigate(`/login?redirect=${redirect}`);
        return;
      }
      setActionError(err?.message || "Unable to complete this action.");
    }
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    setActionLoading("cart");
    await addToCartAndNavigate("/cart");
    setActionLoading("");
  };

  const handleBuyNow = async (e) => {
    e.stopPropagation();
    setActionLoading("buy");
    await addToCartAndNavigate(`/checkout?step=2&buyNow=1&productId=${id}`);
    setActionLoading("");
  };

  return (
    <div
      onClick={() => navigate(`/product/${id}`)}
      className="group flex h-full min-h-[470px] w-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-white/70 bg-white/90 shadow-[0_18px_45px_-28px_rgba(15,23,42,0.45)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-32px_rgba(15,23,42,0.55)]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f2eee7]">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
        />

        {discount > 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-[#1d1b16] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white shadow">
            {discount}% OFF
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">{brand}</p>
        <h3 className="mt-2 line-clamp-2 min-h-[3rem] text-base font-semibold leading-6 text-stone-900">
          {title}
        </h3>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-lg font-semibold text-stone-900">Rs {price}</span>
          {oldPrice && <span className="text-sm text-stone-400 line-through">Rs {oldPrice}</span>}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2">
          <button
            onClick={handleAddToCart}
            disabled={actionLoading !== ""}
            className="rounded-full border border-stone-300 bg-white py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-stone-900 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {actionLoading === "cart" ? "Adding..." : "Add to Cart"}
          </button>
          <button
            onClick={handleBuyNow}
            disabled={actionLoading !== ""}
            className="rounded-full bg-[#1d1b16] py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {actionLoading === "buy" ? "Processing..." : "Buy Now"}
          </button>
        </div>
        {actionError && <p className="mt-2 text-xs text-red-600">{actionError}</p>}
      </div>
    </div>
  );
};

export default ProductCard;
