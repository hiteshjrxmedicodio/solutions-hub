"use client";

import { useMemo } from "react";
import { VendorStepProps } from "./types";
import { FormField, Input, Textarea } from "../questionnaire/FormField";

const MIN_OVERVIEW_LENGTH = 50;
const MAX_OVERVIEW_LENGTH = 2000;

export const Step3ProductInfo = ({ formData, updateField, errors = {}, touchedFields = new Set() }: VendorStepProps) => {
  const getFieldError = (field: string, index?: number) => {
    const fieldKey = index !== undefined ? `${field}.${index}` : field;
    return touchedFields.has(fieldKey) ? errors[fieldKey] : undefined;
  };

  const products = formData.products || [];

  const addProduct = () => {
    const newProducts = [...products, { name: "", overview: "", url: "" }];
    updateField("products", newProducts);
  };

  const removeProduct = (index: number) => {
    const newProducts = products.filter((_, i) => i !== index);
    updateField("products", newProducts);
  };

  const updateProduct = (index: number, field: "name" | "overview" | "url", value: string) => {
    const newProducts = [...products];
    newProducts[index] = { ...newProducts[index], [field]: value };
    updateField("products", newProducts);
  };

  const getOverviewCharCount = (overview: string | undefined) => {
    const overviewStr = overview || "";
    const length = overviewStr.length;
    const remaining = MAX_OVERVIEW_LENGTH - length;
    return {
      current: length,
      max: MAX_OVERVIEW_LENGTH,
      remaining,
      isWarning: remaining < 100,
      isError: remaining < 0,
    };
  };

  const getFullUrl = (url: string | undefined): string => {
    if (!url) return "";

    // If it already starts with http/https, it's absolute
    if (/^https?:\/\//i.test(url)) {
      return url;
    }

    // If it's a relative URL, prepend the company website
    let baseUrl = formData.website || "";
    if (!baseUrl) return url;

    // Normalize base URL
    if (!baseUrl.startsWith("http")) {
      baseUrl = `https://${baseUrl}`;
    }
    const normalizedBase = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;

    // Normalize relative path
    let path = url;
    if (path.startsWith("./")) path = path.slice(2);
    else if (path.startsWith("/")) path = path.slice(1);

    return `${normalizedBase}/${path}`;
  };

  // Function to resolve relative URL to absolute and update state
  const handleResolveUrl = (index: number) => {
    const product = products[index];
    if (product?.url && !/^https?:\/\//i.test(product.url)) {
      const absoluteUrl = getFullUrl(product.url);
      updateProduct(index, "url", absoluteUrl);
    }
  };

  // Get the first product (primary product)
  const primaryProduct = products[0] || { name: "", overview: "", url: "" };
  // Ensure overview is always a string
  const primaryProductOverview = primaryProduct.overview || "";
  const additionalProducts = products.slice(1);

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-300">
      <div className="space-y-2 mb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold text-zinc-900">Product Information</h3>
          <button
            type="button"
            onClick={addProduct}
            className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg text-sm font-medium hover:from-purple-700 hover:to-purple-800 transition-all shadow-sm hover:shadow-md flex items-center gap-1.5"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>
            Add Product
          </button>
        </div>
        <p className="text-sm text-zinc-600 leading-relaxed">
          Share details about your products or solutions. Add multiple products if needed.
        </p>
      </div>

      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6 space-y-5">
          <FormField
            label="Product Name"
            required
            error={getFieldError("products", 0)}
          >
            <Input
              type="text"
              name="productName-0"
              data-field="products.0.name"
              value={primaryProduct.name}
              onChange={(e) => updateProduct(0, "name", e.target.value)}
              placeholder="The name of your product or solution"
              required
              error={!!getFieldError("products", 0)}
            />
          </FormField>

          <FormField
            label="Product Overview"
            required
            error={getFieldError("products.0.overview")}
          >
            <div className="relative">
              <Textarea
                name="productOverview-0"
                data-field="products.0.overview"
                value={primaryProductOverview}
                onChange={(e) => updateProduct(0, "overview", e.target.value)}
                placeholder="Describe your product, its key features, target use cases, and how it helps healthcare institutions improve their operations..."
                required
                error={!!getFieldError("products.0.overview") || getOverviewCharCount(primaryProductOverview).isError}
                className="pr-20"
                autoResize={true}
              />
              <div className={`absolute bottom-3 right-3 text-xs font-medium px-2 py-1 rounded ${getOverviewCharCount(primaryProductOverview).isError
                ? "bg-red-100 text-red-700"
                : getOverviewCharCount(primaryProductOverview).isWarning
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-zinc-100 text-zinc-600"
                }`}>
                {getOverviewCharCount(primaryProductOverview).current} / {getOverviewCharCount(primaryProductOverview).max}
              </div>
            </div>
            {primaryProductOverview.length > 0 && primaryProductOverview.length < MIN_OVERVIEW_LENGTH && (
              <p className="mt-1 text-xs text-amber-600">
                {MIN_OVERVIEW_LENGTH - primaryProductOverview.length} more characters needed
              </p>
            )}
          </FormField>

          <FormField
            label="Product URL"
          >
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  type="text"
                  name="productUrl-0"
                  data-field="products.0.url"
                  value={primaryProduct.url || ""}
                  onChange={(e) => updateProduct(0, "url", e.target.value)}
                  onBlur={() => handleResolveUrl(0)}
                  placeholder="Optional: Direct link to the product page or documentation"
                  error={false}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const fullUrl = getFullUrl(primaryProduct.url);
                  if (fullUrl) {
                    // Update state to full URL if it's not already
                    if (primaryProduct.url !== fullUrl) {
                      updateProduct(0, "url", fullUrl);
                    }
                    window.open(fullUrl, '_blank');
                  }
                }}
                disabled={!primaryProduct.url}
                className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:bg-zinc-400 flex items-center gap-2 whitespace-nowrap"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Visit
              </button>
            </div>
          </FormField>
        </div>


        {/* Additional Products */}
        {additionalProducts.length > 0 && (
          <div className="space-y-4">
            {additionalProducts.map((product, index) => {
              const actualIndex = index + 1;
              const productOverview = product.overview || "";
              const overviewCharCount = getOverviewCharCount(productOverview);
              const overviewLength = productOverview.length;

              return (
                <div key={actualIndex} className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6 space-y-5">
                  <div className="flex items-center justify-end pb-4 border-b border-zinc-100">
                    <button
                      type="button"
                      onClick={() => removeProduct(actualIndex)}
                      className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                      Remove
                    </button>
                  </div>

                  <FormField
                    label="Product Name"
                    required
                    error={getFieldError("products", actualIndex)}
                  >
                    <Input
                      type="text"
                      name={`productName-${actualIndex}`}
                      data-field={`products.${actualIndex}.name`}
                      value={product.name}
                      onChange={(e) => updateProduct(actualIndex, "name", e.target.value)}
                      placeholder="The name of your product or solution"
                      required
                      error={!!getFieldError("products", actualIndex)}
                    />
                  </FormField>

                  <FormField
                    label="Product Overview"
                    required
                    error={getFieldError(`products.${actualIndex}.overview`)}
                  >
                    <div className="relative">
                      <Textarea
                        name={`productOverview-${actualIndex}`}
                        data-field={`products.${actualIndex}.overview`}
                        value={productOverview}
                        onChange={(e) => updateProduct(actualIndex, "overview", e.target.value)}
                        placeholder="Describe your product, its key features, target use cases, and how it helps healthcare institutions improve their operations..."
                        required
                        error={!!getFieldError(`products.${actualIndex}.overview`) || overviewCharCount.isError}
                        className="pr-20"
                        autoResize={true}
                      />
                      <div className={`absolute bottom-3 right-3 text-xs font-medium px-2 py-1 rounded ${overviewCharCount.isError
                        ? "bg-red-100 text-red-700"
                        : overviewCharCount.isWarning
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-zinc-100 text-zinc-600"
                        }`}>
                        {overviewCharCount.current} / {overviewCharCount.max}
                      </div>
                    </div>
                    {overviewLength > 0 && overviewLength < MIN_OVERVIEW_LENGTH && (
                      <p className="mt-1 text-xs text-amber-600">
                        {MIN_OVERVIEW_LENGTH - overviewLength} more characters needed
                      </p>
                    )}
                  </FormField>

                  <FormField
                    label="Product URL"
                  >
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Input
                          type="text"
                          name={`productUrl-${actualIndex}`}
                          data-field={`products.${actualIndex}.url`}
                          value={product.url || ""}
                          onChange={(e) => updateProduct(actualIndex, "url", e.target.value)}
                          onBlur={() => handleResolveUrl(actualIndex)}
                          placeholder="Optional: Direct link to the product page or documentation"
                          error={false}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const fullUrl = getFullUrl(product.url);
                          if (fullUrl) {
                            // Update state to full URL if it's not already
                            if (product.url !== fullUrl) {
                              updateProduct(actualIndex, "url", fullUrl);
                            }
                            window.open(fullUrl, '_blank');
                          }
                        }}
                        disabled={!product.url}
                        className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:bg-zinc-400 flex items-center gap-2 whitespace-nowrap"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Visit
                      </button>
                    </div>
                  </FormField>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
