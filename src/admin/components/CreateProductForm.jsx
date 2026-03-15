import React, { useState } from 'react';
import { TextField, Button, Typography, Alert, MenuItem } from '@mui/material';
import { adminApi } from '../services/adminApi';
import NavigationData from '../../customer/components/navigation/NavigationData';

const slugify = (text = "") =>
    text
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "_")
        .replace(/[^a-z0-9_]/g, "");

const THIRD_CATEGORY_OVERRIDES = {
    women: {
        clothing: [
            { label: "Tops", value: "womens_top" },
            { label: "Dresses", value: "womens_dress" },
            { label: "Pants", value: "womens_pant" },
        ],
    },
    men: {
        clothing: [
            { label: "Mens Kurta", value: "mens_kurta" },
            { label: "Jackets", value: "mens_jackets" },
            { label: "Pants", value: "pants" },
            { label: "T-Shirts", value: "t_shirts" },
        ],
        accessories: [
            { label: "Watches", value: "mens_watch" },
            { label: "Wallets", value: "wallets" },
            { label: "Bags", value: "bags" },
        ],
    },
};

const CATEGORY_TREE = NavigationData.categories.reduce((acc, topCategory) => {
    const topKey = String(topCategory?.id || "").trim();
    if (!topKey) return acc;

    acc[topKey] = (topCategory?.sections || []).reduce((sectionAcc, section) => {
        const secondKey = String(section?.id || "").trim();
        if (!secondKey) return sectionAcc;

        const defaultThirdOptions = (section?.items || [])
            .filter((item) => String(item?.name || "").trim().toLowerCase() !== "browse all")
            .map((item) => ({
                label: item.name,
                value: item.slug || slugify(item.name),
            }));

        const thirdOptions = THIRD_CATEGORY_OVERRIDES?.[topKey]?.[secondKey] || defaultThirdOptions;

        sectionAcc[secondKey] = thirdOptions;
        return sectionAcc;
    }, {});

    return acc;
}, {});

const TOP_CATEGORY_OPTIONS = Object.keys(CATEGORY_TREE);

const CreateProductForm = () => {
    const [productData, setProductData] = useState({
        title: "",
        description: "",
        brand: "",
        color: "",
        imageUrl: "",
        price: "",
        discountedPrice: "",
        discountPercent: "",
        quantity: "",
        topLevelCategory: "",
        secondLevelCategory: "",
        thirdLevelCategory: "",
        sizeCsv: "M,L,XL",
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProductData((prevState) => {
            const next = { ...prevState, [name]: value };

            if (name === "topLevelCategory") {
                next.secondLevelCategory = "";
                next.thirdLevelCategory = "";
            }

            if (name === "secondLevelCategory") {
                next.thirdLevelCategory = "";
            }

            if (name === "price" || name === "discountedPrice") {
                const price = Number(next.price);
                const discounted = Number(next.discountedPrice);

                if (Number.isFinite(price) && price > 0 && Number.isFinite(discounted)) {
                    const raw = ((price - discounted) / price) * 100;
                    const clamped = Math.max(0, Math.min(100, raw));
                    next.discountPercent = String(Math.round(clamped));
                } else {
                    next.discountPercent = "";
                }
            }

            return next;
        });
    };

    const secondCategoryOptions = productData.topLevelCategory
        ? Object.keys(CATEGORY_TREE[productData.topLevelCategory] || {})
        : [];

    const thirdCategoryOptions =
        productData.topLevelCategory && productData.secondLevelCategory
            ? CATEGORY_TREE[productData.topLevelCategory]?.[productData.secondLevelCategory] || []
            : [];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSuccess("");
        setError("");

        try {
            const toSafeNumber = (value, fallback = 0) => {
                const parsed = Number(value);
                return Number.isFinite(parsed) ? parsed : fallback;
            };

            const sizes = productData.sizeCsv
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
                .map((name) => ({ name, quantity: 0 }));

            const payload = {
                title: productData.title.trim(),
                description: productData.description.trim(),
                brand: productData.brand.trim(),
                color: productData.color.trim(),
                imageUrl: productData.imageUrl.trim(),
                price: toSafeNumber(productData.price, 0),
                discountedPrice: toSafeNumber(productData.discountedPrice, 0),
                discountPercent: toSafeNumber(productData.discountPercent, 0),
                quantity: toSafeNumber(productData.quantity, 0),
                topLevelCategory: productData.topLevelCategory.trim(),
                secondLevelCategory: productData.secondLevelCategory.trim(),
                thirdLevelCategory: productData.thirdLevelCategory.trim(),
                size: sizes,
            };

            await adminApi.createProduct(payload);
            setSuccess("Product created successfully.");
            setProductData({
                title: "",
                description: "",
                brand: "",
                color: "",
                imageUrl: "",
                price: "",
                discountedPrice: "",
                discountPercent: "",
                quantity: "",
                topLevelCategory: "",
                secondLevelCategory: "",
                thirdLevelCategory: "",
                sizeCsv: "M,L,XL",
            });
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Failed to create product");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='p-10'>
            <Typography variant='h4' sx={{ textAlign: "center" }} className='py-10 text-gray-700'>Add New Product</Typography>
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="md:col-span-2">
                        <TextField fullWidth label="Image URL" name="imageUrl" value={productData.imageUrl} onChange={handleChange} />
                    </div>
                    <div>
                        <TextField fullWidth label="Title" name="title" value={productData.title} onChange={handleChange} />
                    </div>
                    <div>
                        <TextField
                            select
                            fullWidth
                            label="Top Category"
                            name="topLevelCategory"
                            value={productData.topLevelCategory}
                            onChange={handleChange}
                            required
                        >
                            <MenuItem value="" disabled>
                                Select top category
                            </MenuItem>
                            {TOP_CATEGORY_OPTIONS.map((option) => (
                                <MenuItem key={option} value={option}>
                                    {option.toUpperCase()}
                                </MenuItem>
                            ))}
                        </TextField>
                    </div>
                    <div>
                        <TextField
                            select
                            fullWidth
                            label="Second Category"
                            name="secondLevelCategory"
                            value={productData.secondLevelCategory}
                            onChange={handleChange}
                            required
                            disabled={!productData.topLevelCategory}
                        >
                            <MenuItem value="" disabled>
                                Select second category
                            </MenuItem>
                            {secondCategoryOptions.map((option) => (
                                <MenuItem key={option} value={option}>
                                    {option.charAt(0).toUpperCase() + option.slice(1)}
                                </MenuItem>
                            ))}
                        </TextField>
                    </div>
                    <div>
                        <TextField
                            select
                            fullWidth
                            label="Third Category"
                            name="thirdLevelCategory"
                            value={productData.thirdLevelCategory}
                            onChange={handleChange}
                            required
                            disabled={!productData.secondLevelCategory}
                        >
                            <MenuItem value="" disabled>
                                Select third category
                            </MenuItem>
                            {thirdCategoryOptions.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </TextField>
                    </div>
                    <div>
                        <TextField fullWidth label="Brand" name="brand" value={productData.brand} onChange={handleChange} required />
                    </div>
                    <div>
                        <TextField fullWidth label="Price" name="price" type="number" value={productData.price} onChange={handleChange} required />
                    </div>
                    <div>
                        <TextField fullWidth label="Discounted Price" name="discountedPrice" type="number" value={productData.discountedPrice} onChange={handleChange} required />
                    </div>
                    <div>
                        <TextField fullWidth label="Discount Percent (Auto)" name="discountPercent" type="number" value={productData.discountPercent} InputProps={{ readOnly: true }} />
                    </div>
                    <div>
                        <TextField fullWidth label="Quantity" name="quantity" type="number" value={productData.quantity} onChange={handleChange} required />
                    </div>
                    <div>
                        <TextField fullWidth label="Color" name="color" value={productData.color} onChange={handleChange} required />
                    </div>
                    <div>
                        <TextField fullWidth label="Sizes (comma separated)" name="sizeCsv" value={productData.sizeCsv} onChange={handleChange} required />
                    </div>
                    <div className="md:col-span-2">
                        <TextField fullWidth label="Description" name="description" multiline rows={4} value={productData.description} onChange={handleChange} required />
                    </div>
                    <div className="md:col-span-2">
                        <Button disabled={loading} variant='contained' size='large' sx={{ p: 1.8 }} className='bg-[#9155FD]' type='submit' fullWidth>
                            {loading ? "Saving..." : "Add Product"}
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CreateProductForm;
