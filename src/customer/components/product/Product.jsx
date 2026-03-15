'use client'

import { useState, useEffect, useMemo } from 'react'
import { useSearchParams, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
} from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { ChevronDownIcon, FunnelIcon, Squares2X2Icon } from '@heroicons/react/20/solid'
import ProductCard from './ProductCard'
import FilterData from './FilterData'
import { findProducts } from '../../../state/product/Action'

const sortOptions = [
  { name: 'Most Popular', value: 'popularity' },
  { name: 'Best Rating', value: 'rating' },
  { name: 'Newest', value: 'newest' },
  { name: 'Price: Low to High', value: 'price_low' },
  { name: 'Price: High to Low', value: 'price_high' },
]

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

const readFiltersFromParams = (searchParams) => {
  const initialFilters = {}
  FilterData.forEach((section) => {
    const valuesFromUrl = searchParams.getAll(section.id)
    if (valuesFromUrl.length > 0) initialFilters[section.id] = valuesFromUrl
  })
  return initialFilters
}

const getPriceRange = (selectedPrice = []) => {
  if (!selectedPrice.length) return { minPrice: 0, maxPrice: 100000 }

  const ranges = selectedPrice.map((range) => {
    if (range === '2000+') return { min: 2000, max: 100000 }
    const [min, max] = range.split('-').map(Number)
    return { min: Number.isNaN(min) ? 0 : min, max: Number.isNaN(max) ? 100000 : max }
  })

  return {
    minPrice: Math.min(...ranges.map((r) => r.min)),
    maxPrice: Math.max(...ranges.map((r) => r.max)),
  }
}

const parsePageNumberFromUrl = (pageNumberParam) => {
  const parsed = Number(pageNumberParam)
  if (Number.isNaN(parsed) || parsed < 1) return 0
  return parsed - 1
}

const normalizeCategorySlug = (slug = '', segment = '') => {
  const normalized = slug.replace(/-/g, '_').trim().toLowerCase()
  const aliases = {
    mens_krta: 'mens_kurta',
    men_kurta: 'mens_kurta',
    tops: segment === 'women' ? 'womens_top' : 'tops',
    dresses: segment === 'women' ? 'womens_dress' : 'dresses',
    pants: segment === 'women' ? 'womens_pant' : 'pants',
    watches: segment === 'men' ? 'mens_watch' : 'watches',
  }
  return aliases[normalized] || normalized
}

const normalizeProduct = (item, idx) => {
  const id = item?.id || item?._id || item?.productId || String(idx)
  const image =
    item?.image ||
    item?.imageUrl ||
    item?.images?.[0] ||
    item?.imageUrls?.[0] ||
    'https://via.placeholder.com/320x420?text=Product'

  const price = item?.discountedPrice ?? item?.price ?? 0
  const oldPrice = item?.mrp ?? item?.oldPrice ?? item?.price ?? price

  return {
    ...item,
    id,
    image,
    title: item?.title || item?.name || 'Untitled Product',
    brand: item?.brand || item?.brandName || 'Brand',
    price,
    oldPrice,
  }
}

export default function Product() {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const { levelOne, levelThree } = useParams()
  const dispatch = useDispatch()
  const feed = searchParams.get('feed') || ''
  const segment = searchParams.get('segment') || ''
  const isNewArrivalsFeed = feed === 'new_arrivals'
  const hasCategoryRoute = Boolean(levelThree && String(levelThree).trim())

  const { products, loading, error } = useSelector((state) => state.product)

  const [filters, setFilters] = useState(() => readFiltersFromParams(searchParams))
  const [selectedSort, setSelectedSort] = useState(() => searchParams.get('sort') || '')
  const [currentPage, setCurrentPage] = useState(() => parsePageNumberFromUrl(searchParams.get('pageNumber')))
  const [pageSize, setPageSize] = useState(() => Number(searchParams.get('pageSize')) || 12)

  const { minPrice, maxPrice } = useMemo(() => getPriceRange(filters.price || []), [filters.price])

  const requestData = useMemo(() => {
    const selectedDiscounts = (filters.discount || []).map(Number).filter((v) => !Number.isNaN(v))
    const availability = filters.availability || []
    const selectedColors = filters.color && filters.color.length ? filters.color : []
    const selectedSizes = filters.size && filters.size.length ? filters.size : []
    const effectiveColors = selectedColors
    const effectiveSizes = selectedSizes

    let stock = ''
    if (availability.length === 1) {
      stock = availability[0] === 'inStock' ? 'in_stock' : 'out_of_stock'
    }

    return {
      colors: effectiveColors.join(','),
      sizes: effectiveSizes
        .map((size) => String(size).toUpperCase())
        .join(','),
      minPrice,
      maxPrice,
      minDiscount: selectedDiscounts.length ? Math.min(...selectedDiscounts) : 0,
      category: hasCategoryRoute
        ? normalizeCategorySlug(levelThree || '', levelOne || '')
        : segment === 'women'
          ? 'women_all'
          : segment === 'men'
            ? 'men_all'
            : 'all',
      stock,
      sort: selectedSort || (isNewArrivalsFeed ? 'newest' : ''),
      pageNumber: currentPage,
      pageSize,
    }
  }, [
    filters,
    minPrice,
    maxPrice,
    levelThree,
    levelOne,
    segment,
    selectedSort,
    currentPage,
    pageSize,
    hasCategoryRoute,
    isNewArrivalsFeed,
  ])

  useEffect(() => {
    dispatch(findProducts(requestData))
  }, [dispatch, requestData])

  useEffect(() => {
    const params = new URLSearchParams()
    Object.keys(filters).forEach((sectionId) => {
      filters[sectionId].forEach((val) => params.append(sectionId, val))
    })
    if (isNewArrivalsFeed) params.set('feed', 'new_arrivals')
    if (segment) params.set('segment', segment)
    if (selectedSort) params.set('sort', selectedSort)
    params.set('pageNumber', String(currentPage + 1))
    params.set('pageSize', String(pageSize))
    setSearchParams(params)
  }, [filters, selectedSort, currentPage, pageSize, setSearchParams, isNewArrivalsFeed, segment])

  const normalizedProducts = useMemo(() => {
    const list =
      (Array.isArray(products) && products) ||
      (Array.isArray(products?.content) && products.content) ||
      (Array.isArray(products?.products) && products.products) ||
      (Array.isArray(products?.data) && products.data) ||
      []

    return list.map(normalizeProduct)
  }, [products])

  const handleFilterChange = (sectionId, optionValue) => {
    setCurrentPage(0)
    setFilters((prev) => {
      const prevOptions = prev[sectionId] || []
      const newOptions = prevOptions.includes(optionValue)
        ? prevOptions.filter((v) => v !== optionValue)
        : [...prevOptions, optionValue]
      return { ...prev, [sectionId]: newOptions }
    })
  }

  const totalPages = Math.max(products?.totalPages || 1, 1)
  const pageIndex = Math.min(Math.max(products?.number ?? currentPage, 0), totalPages - 1)
  const canGoPrev = pageIndex > 0
  const canGoNext = pageIndex < totalPages - 1
  const visiblePages = Array.from({ length: totalPages }, (_, i) => i).filter(
    (p) => p === 0 || p === totalPages - 1 || Math.abs(p - pageIndex) <= 1
  )

  return (
    <div className="product-page min-h-screen">
      <Dialog open={mobileFiltersOpen} onClose={setMobileFiltersOpen} className="relative z-40 lg:hidden">
        <DialogBackdrop className="fixed inset-0 bg-black/25" />
        <div className="fixed inset-0 z-40 flex">
          <DialogPanel className="relative ml-auto flex w-full max-w-xs flex-col overflow-y-auto bg-white/95 pt-4 pb-6 shadow-2xl backdrop-blur">
            <Disclosure defaultOpen>
              <DisclosureButton className="group flex w-full items-center justify-between border-b border-stone-200 px-4 pb-3">
                <h2 className="text-lg font-semibold text-stone-900">Filters</h2>
                <span className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-stone-600 shadow-sm transition hover:bg-stone-50">
                  <FunnelIcon className="h-4 w-4" />
                </span>
              </DisclosureButton>
              <DisclosurePanel className="space-y-4 px-4 pt-4">
                {FilterData.map((section) => (
                  <Disclosure key={section.id} as="div" className="border-b border-stone-200 pb-3">
                    <DisclosureButton className="group flex w-full items-center justify-between py-2 text-sm font-semibold uppercase tracking-[0.25em] text-stone-600">
                      {section.name}
                      <ChevronDownIcon className="h-4 w-4 text-stone-400 transition-transform group-data-open:rotate-180" />
                    </DisclosureButton>
                    <DisclosurePanel className="pt-2">
                      <div className="space-y-1">
                        {section.options.map((option, idx) => (
                          <label
                            key={idx}
                            className="flex cursor-pointer items-center gap-2 py-1 text-sm text-stone-600 hover:text-stone-900"
                          >
                            <input
                              type="checkbox"
                              checked={filters[section.id]?.includes(option.value) || false}
                              onChange={() => handleFilterChange(section.id, option.value)}
                              className="h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-400"
                            />
                            {option.label}
                          </label>
                        ))}
                      </div>
                    </DisclosurePanel>
                  </Disclosure>
                ))}
              </DisclosurePanel>
            </Disclosure>
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </DialogPanel>
        </div>
      </Dialog>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/70 py-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-stone-500">Curated Edit</p>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl font-['Cormorant_Garamond',serif]">
              New Arrivals
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <Menu as="div" className="relative inline-block text-left">
              <MenuButton className="inline-flex items-center text-xs font-semibold uppercase tracking-[0.25em] text-stone-600 hover:text-stone-900">
                Sort
                <ChevronDownIcon className="ml-2 h-4 w-4 text-stone-400" />
              </MenuButton>
              <MenuItems className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-2xl bg-white/95 shadow-xl ring-1 ring-black/5 backdrop-blur">
                <div className="py-1">
                  {sortOptions.map((option) => (
                    <MenuItem key={option.name}>
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentPage(0)
                          setSelectedSort(option.value)
                        }}
                        className={classNames(
                          selectedSort === option.value ? 'font-semibold text-stone-900' : 'text-stone-500',
                          'block w-full px-4 py-2 text-left text-sm'
                        )}
                      >
                        {option.name}
                      </button>
                    </MenuItem>
                  ))}
                </div>
              </MenuItems>
            </Menu>

            <button className="rounded-full bg-white/80 p-2 text-stone-500 shadow-sm transition hover:bg-white hover:text-stone-700">
              <Squares2X2Icon className="h-5 w-5" />
            </button>

            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="rounded-full bg-white/80 p-2 text-stone-500 shadow-sm transition hover:bg-white hover:text-stone-700 lg:hidden"
            >
              <FunnelIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        <section className="pt-6 pb-24">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
            <aside className="sticky top-24 hidden h-fit lg:block">
              <div className="soft-panel rounded-3xl p-5">
                <Disclosure defaultOpen>
                  <DisclosureButton className="group mb-4 flex w-full items-center justify-between">
                    <h2 className="text-lg font-semibold text-stone-900">Filters</h2>
                    <span className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-stone-600 shadow-sm transition hover:bg-stone-50">
                      <FunnelIcon className="h-4 w-4" />
                    </span>
                  </DisclosureButton>
                  <DisclosurePanel className="space-y-4">
                    {FilterData.map((section) => (
                      <Disclosure key={section.id} as="div" className="border-b border-stone-200/70 pb-3">
                        <DisclosureButton className="group flex w-full items-center justify-between py-2 text-sm font-semibold uppercase tracking-[0.25em] text-stone-600">
                          {section.name}
                          <ChevronDownIcon className="h-4 w-4 text-stone-400 transition-transform group-data-open:rotate-180" />
                        </DisclosureButton>
                        <DisclosurePanel className="pt-2">
                          <div className="space-y-1">
                            {section.options.map((option, idx) => (
                              <label
                                key={idx}
                                className="flex cursor-pointer items-center gap-2 py-1 text-sm text-stone-600 hover:text-stone-900"
                              >
                                <input
                                  type="checkbox"
                                  checked={filters[section.id]?.includes(option.value) || false}
                                  onChange={() => handleFilterChange(section.id, option.value)}
                                  className="h-4 w-4 rounded border-stone-300 text-stone-900 focus:ring-stone-400"
                                />
                                {option.label}
                              </label>
                            ))}
                          </div>
                        </DisclosurePanel>
                      </Disclosure>
                    ))}
                  </DisclosurePanel>
                </Disclosure>
              </div>
            </aside>

            <div>
              {loading && <p className="mb-4 text-sm text-stone-500">Loading products...</p>}
              {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

              <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {!loading && normalizedProducts.length > 0 ? (
                  normalizedProducts.map((item) => <ProductCard key={item.id} product={item} />)
                ) : !loading ? (
                  <p className="col-span-full text-center text-stone-500">No products found for selected filters.</p>
                ) : null}
              </div>

              {!loading && (
                <div className="soft-panel mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3">
                  <div className="text-sm text-stone-600">
                    Page <span className="font-semibold text-stone-900">{pageIndex + 1}</span> of{' '}
                    <span className="font-semibold text-stone-900">{totalPages}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!canGoPrev}
                      onClick={() => canGoPrev && setCurrentPage(pageIndex - 1)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                        canGoPrev ? 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-300' : 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed'
                      }`}
                    >
                      Prev
                    </button>

                    {visiblePages.map((p, idx) => {
                      const prev = visiblePages[idx - 1]
                      const needsGap = prev !== undefined && p - prev > 1
                      return (
                        <div key={p} className="flex items-center gap-2">
                          {needsGap && <span className="px-1 text-gray-400">...</span>}
                          <button
                            type="button"
                            onClick={() => setCurrentPage(p)}
                            className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${
                              p === pageIndex
                                ? 'bg-stone-900 text-white shadow'
                                : 'bg-white text-stone-700 border border-stone-300 hover:bg-stone-100'
                            }`}
                          >
                            {p + 1}
                          </button>
                        </div>
                      )
                    })}

                    <button
                      type="button"
                      disabled={!canGoNext}
                      onClick={() => canGoNext && setCurrentPage(pageIndex + 1)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                        canGoNext ? 'bg-white text-stone-700 hover:bg-stone-100 border border-stone-300' : 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed'
                      }`}
                    >
                      Next
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-stone-600">
                    <span>Show</span>
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setCurrentPage(0)
                        setPageSize(Number(e.target.value))
                      }}
                      className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-sm text-stone-700 outline-none focus:border-stone-500"
                    >
                      {[8, 12, 16, 24].map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
