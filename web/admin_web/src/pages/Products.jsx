import React, { useEffect, useState, useRef } from "react";
import api from "../utils/api";
import { Dialog } from "@headlessui/react";

export default function ProductsCategories() {
  // State management
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Search filters
  const [searchName, setSearchName] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [searchPriceMin, setSearchPriceMin] = useState("");
  const [searchPriceMax, setSearchPriceMax] = useState("");
  const [searchStockMin, setSearchStockMin] = useState("");
  const [searchStockMax, setSearchStockMax] = useState("");

  // Product form
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState({
    id: null,
    title: "",
    price: "",
    description: "",
    stock_quantity: 0,
    image: "",
    category: "",
  });

  // Category form
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
  });
  const [editingCategory, setEditingCategory] = useState(null);

  // UI state
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef();
  const [isLoading, setIsLoading] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [apiError, setApiError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch data from API
  const fetchData = async () => {
    try {
      setIsLoading(true);
      setApiError(null);

      // Fetch categories
      const categoriesRes = await api.get("/get-all-categories");
      const categoriesData = categoriesRes.data?.data;
      if (!Array.isArray(categoriesData)) {
        throw new Error("Failed to load categories");
      }

      // Fetch products
      const productsRes = await api.get("/get-all-products");
      const productsData = productsRes.data?.data;
      if (!Array.isArray(productsData)) {
        throw new Error("Failed to load products");
      }

      // Create category map
      const categoryMap = {};
      categoriesData.forEach((category) => {
        categoryMap[category.id] = category.name;
      });

      // Transform product data for frontend
      const transformedProducts = productsData.map((product) => ({
        id: product.id,
        title: product.name,
        price: product.price,
        description: product.description || "",
        stock_quantity: product.stock_quantity || 0,
        image: product.image_url || "https://via.placeholder.com/150",
        category: product.category_id
          ? categoryMap[product.category_id]
          : "Uncategorized",
      }));

      // Set state
      setProducts(transformedProducts);
      setAllProducts(transformedProducts);
      setCategories(categoriesData);
    } catch (error) {
      console.error("API Error:", error);
      setApiError(error.message || "Failed to load data");
      setProducts([]);
      setCategories([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial data load
  useEffect(() => {
    fetchData();
  }, []);

  // Handle outside clicks for dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter products based on search criteria
  useEffect(() => {
    let filtered = [...allProducts];

    if (searchName.trim()) {
      filtered = filtered.filter((p) =>
        p.title.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    if (searchCategory) {
      filtered = filtered.filter((p) => p.category === searchCategory);
    } else if (selectedCategory) {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    if (searchPriceMin) {
      const minPrice = parseFloat(searchPriceMin);
      filtered = filtered.filter((p) => p.price >= minPrice);
    }

    if (searchPriceMax) {
      const maxPrice = parseFloat(searchPriceMax);
      filtered = filtered.filter((p) => p.price <= maxPrice);
    }

    if (searchStockMin) {
      const minStock = parseInt(searchStockMin);
      filtered = filtered.filter((p) => p.stock_quantity >= minStock);
    }

    if (searchStockMax) {
      const maxStock = parseInt(searchStockMax);
      filtered = filtered.filter((p) => p.stock_quantity <= maxStock);
    }

    setProducts(filtered);
  }, [
    searchName,
    searchCategory,
    searchPriceMin,
    searchPriceMax,
    searchStockMin,
    searchStockMax,
    allProducts,
    selectedCategory,
  ]);

  // Handle product save (create/update)
  const handleProductSave = async () => {
    try {
      setIsSaving(true);
      setApiError(null);

      // ✅ Validate required fields
      const trimmedTitle = productForm.title.trim();
      if (!trimmedTitle) throw new Error("Product name is required");

      const price = parseFloat(productForm.price);
      if (isNaN(price) || price <= 0) throw new Error("Valid price is required");

      const stock = parseInt(productForm.stock_quantity);
      if (isNaN(stock) || stock < 0) throw new Error("Stock quantity must be non-negative");

      // ✅ Prepare FormData
      const formData = new FormData();
      formData.append("name", trimmedTitle);
      formData.append("price", price);
      formData.append("description", productForm.description || "");
      formData.append("stock_quantity", stock);

      // Add category if selected
      if (productForm.category && productForm.category !== "Uncategorized") {
        const category = categories.find(c => c.name === productForm.category);
        if (category) formData.append("category_id", category.id);
      }

      // ✅ Handle image upload
      if (imageFile) {
        // New image selected
        formData.append("image", imageFile);
      } else if (productForm.image && !productForm.image.startsWith("data:")) {
        // Keep existing image if no new one
        formData.append("image_url", productForm.image);
      }

      let response;
      if (productForm.id) {
        // ✅ Update product: use POST + _method=PUT
        formData.append("_method", "PUT");
        response = await api.post(`/update-product/${productForm.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        // ✅ Add product
        response = await api.post("/add-product", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      // ✅ Check response
      if (response.status !== 200 && response.status !== 201) {
        throw new Error(response.data?.message || "Operation failed");
      }

      // ✅ Refresh product list
      await fetchData();

      // ✅ Reset modal & form
      setIsProductModalOpen(false);
      setImageFile(null);
      setProductForm({
        id: null,
        title: "",
        price: "",
        description: "",
        stock_quantity: 0,
        image: "",
        category: "",
      });

    } catch (error) {
      setApiError(error.response?.data?.message || error.message || "Failed to save product");
    } finally {
      setIsSaving(false);
    }
};

  // Handle product deletion
    const handleProductDelete = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this product? This action cannot be undone."
      )
    ) return;
    try {
      setApiError(null);
      const response = await api.delete(`/delete-product/${id}`);
      if (!response.data?.success) {
        throw new Error(response.data?.message || "Delete failed");
      }
      await fetchData();
    } catch (error) {
      console.error("Delete Error:", error);
      setApiError(error.response?.data?.message || error.message || "Delete failed");
    }
  };

    const handleImageUpload = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      setImageFile(file);

      const reader = new FileReader();
      reader.onloadend = () => {
        setProductForm((prev) => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    };
    // Handle category operations
  const handleCategorySave = async () => {
    try {
      setApiError(null); 
      const trimmedName = categoryForm.name.trim();
      if (!trimmedName) {
        throw new Error("Category name cannot be empty");
      }
      if (editingCategory !== null) {
        const updatedCategory = {
          ...categories[editingCategory],
          name: trimmedName,
          description: categoryForm.description,
        };

        const response = await api.put(
            `/update-category/${updatedCategory.id}`,
            updatedCategory
          );
        if (![200, 201].includes(response.status)) {
          throw new Error("Update failed");
        }

        const updated = categories.map((cat, i) =>
          i === editingCategory ? response.data.data : cat
        );

        setCategories(updated);
        setEditingCategory(null);
      } else {
        const newCategory = {
          name: trimmedName,
          description: categoryForm.description,
        };
        const response = await api.post("/add-category", newCategory);

        if (![200, 201].includes(response.status)) {
          throw new Error("Create failed");
        }
      }
      setCategoryForm({ name: "", description: "" });
      await fetchData();
    } catch (error) {
      console.error("Category Error:", error);
      setApiError(error.message || "An error occurred");
    }
  };

  const handleCategoryDelete = async (index) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category? Products in this category will become uncategorized."
    );
    if (!confirmDelete) return;

    try {
      setApiError(null);

      const categoryToDelete = categories[index];
      const response = await api.delete(`/delete-category/${categoryToDelete.id}`);

      // if (!response.data.success) {
      //   throw new Error(response.data.message || "Delete failed");
      // }

      // Update categories without the deleted one
      setCategories((prevCategories) =>
        prevCategories.filter((_, i) => i !== index)
      );

      // Update products to uncategorized if needed
      setAllProducts((prevProducts) =>
        prevProducts.map((p) =>
          p.category === categoryToDelete.name
            ? { ...p, category: "Uncategorized" }
            : p
        )
      );

      // Reset selected category if it was the deleted one
      if (selectedCategory === categoryToDelete.name) {
        setSelectedCategory(null);
      }

    } catch (error) {
      console.error("Delete Error:", error);
      setApiError(error.message);
    }
  };

  const filterByCategory = (cat) => {
    setSelectedCategory(cat);
    setActiveTab("products");
    setSearchCategory("");
    setDropdownOpen(false);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSearchName("");
    setSearchCategory("");
    setSearchPriceMin("");
    setSearchPriceMax("");
    setSearchStockMin("");
    setSearchStockMax("");
    setSelectedCategory(null);
    setProducts([...allProducts]);
  };

  // Check if product form is valid
  const isProductFormValid = () => {
    return (
      productForm.title.trim() &&
      productForm.price &&
      parseFloat(productForm.price) > 0 &&
      productForm.category
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="p-6 flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <span className="ml-4 text-gray-600">Loading data...</span>
      </div>
    );
  }

  // Error state
  if (apiError) {
    return (
      <div className="p-6">
        <div
          className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded"
          role="alert"
        >
          <p className="font-bold">Error</p>
          <p>{apiError}</p>
          <button
            onClick={fetchData}
            className="mt-2 bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Tabs */}
      <div className="flex gap-4 mb-6">
        <button
          className={`px-4 py-2 rounded transition-colors ${
            activeTab === "products"
              ? "bg-blue-500 text-white"
              : "bg-gray-200 hover:bg-gray-300"
          }`}
          onClick={() => setActiveTab("products")}
        >
          Products
        </button>
        <button
          className={`px-4 py-2 rounded transition-colors ${
            activeTab === "categories"
              ? "bg-blue-500 text-white"
              : "bg-gray-200 hover:bg-gray-300"
          }`}
          onClick={() => setActiveTab("categories")}
        >
          Categories
        </button>
      </div>

      {/* Products Tab */}
      {activeTab === "products" && (
        <>
          <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4 gap-4">
            <h1 className="text-2xl font-bold">
              Products {selectedCategory && `(Filtered by ${selectedCategory})`}
            </h1>
            <button
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition-colors w-full md:w-auto"
              onClick={() => {
                setProductForm({
                  id: null,
                  title: "",
                  price: "",
                  description: "",
                  stock_quantity: 0,
                  image: "",
                  category: "",
                });
                setImageFile(null);
                setIsProductModalOpen(true);
              }}
            >
              Add Product
            </button>
          </div>

          {/* Search/filter inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <input
              type="text"
              placeholder="Search by name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="border p-2 rounded col-span-2"
            />
            <select
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value)}
              className="border p-2 rounded"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Min Price"
              value={searchPriceMin}
              onChange={(e) => setSearchPriceMin(e.target.value)}
              className="border p-2 rounded"
              min="0"
              step="0.01"
            />
            <input
              type="number"
              placeholder="Max Price"
              value={searchPriceMax}
              onChange={(e) => setSearchPriceMax(e.target.value)}
              className="border p-2 rounded"
              min="0"
              step="0.01"
            />
            <input
              type="number"
              placeholder="Min Stock"
              value={searchStockMin}
              onChange={(e) => setSearchStockMin(e.target.value)}
              className="border p-2 rounded"
              min="0"
            />
            <input
              type="number"
              placeholder="Max Stock"
              value={searchStockMax}
              onChange={(e) => setSearchStockMax(e.target.value)}
              className="border p-2 rounded"
              min="0"
            />
            <button
              onClick={clearAllFilters}
              className="bg-gray-300 hover:bg-gray-400 rounded px-4 py-2 transition-colors col-span-2 md:col-span-1"
            >
              Clear Filters
            </button>
          </div>

          {/* Products grid */}
          {products.length === 0 ? (
            <div className="bg-gray-100 p-8 rounded-lg text-center">
              {allProducts.length === 0 ? (
                <div>
                  <p className="text-gray-600 mb-4">No products available</p>
                  <button
                    onClick={() => {
                      setProductForm({
                        id: null,
                        title: "",
                        price: "",
                        description: "",
                        stock_quantity: 0,
                        image: "",
                        category: "",
                      });
                      setImageFile(null);
                      setIsProductModalOpen(true);
                    }}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
                  >
                    Add Your First Product
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-gray-600">
                    No products match your filters
                  </p>
                  <button
                    onClick={clearAllFilters}
                    className="mt-4 text-blue-500 hover:text-blue-700 font-medium"
                  >
                    Clear all filters
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="border rounded-lg overflow-hidden shadow hover:shadow-lg transition duration-300 cursor-pointer bg-white flex flex-col h-full"
                  onClick={() => {
                    setProductForm({
                      ...product,
                      title: product.title,
                      image: product.image, // This should be a valid URL from your backend
                    });
                    setImageFile(null);
                    setIsProductModalOpen(true);
                  }}
                >
                  <div className="relative h-48 bg-gray-100">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/300";
                      }}
                    />
                    {product.stock_quantity <= 0 && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                        <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                          OUT OF STOCK
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex flex-col flex-grow">
                    <h3 className="text-lg font-semibold truncate">
                      {product.title}
                    </h3>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-green-600 font-bold">
                        $
                        {typeof product.price === "number"
                          ? product.price.toFixed(2)
                          : Number(product.price || 0).toFixed(2)}
                      </span>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          product.stock_quantity > 0
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        Stock: {product.stock_quantity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1 truncate">
                      Category: {product.category}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleProductDelete(product.id);
                      }}
                      className="mt-3 text-red-500 hover:text-red-700 text-sm self-start"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Categories Tab */}
      {activeTab === "categories" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Categories</h2>

          {/* Category form */}
          <div className="bg-white p-4 rounded-lg shadow mb-6 max-w-md">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category Name*
                </label>
                <input
                  type="text"
                  placeholder="Electronics, Clothing, etc."
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm({ ...categoryForm, name: e.target.value })
                  }
                  className="border p-2 rounded w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  placeholder="Brief description of the category"
                  value={categoryForm.description}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      description: e.target.value,
                    })
                  }
                  className="border p-2 rounded w-full"
                  rows={2}
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCategorySave}
                  disabled={!categoryForm.name.trim()}
                  className={`bg-blue-500 text-white px-4 py-2 rounded transition-colors ${
                    !categoryForm.name.trim()
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:bg-blue-600"
                  }`}
                >
                  {editingCategory !== null
                    ? "Update Category"
                    : "Add Category"}
                </button>
                {editingCategory !== null && (
                  <button
                    onClick={() => {
                      setEditingCategory(null);
                      setCategoryForm({ name: "", description: "" });
                    }}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Categories list */}
          {categories.length === 0 ? (
            <div className="bg-gray-100 p-8 rounded-lg text-center">
              <p className="text-gray-600 mb-4">No categories found</p>
              <button
                onClick={() => {
                  setEditingCategory(null);
                  setCategoryForm({ name: "", description: "" });
                }}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
              >
                Create Your First Category
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <ul className="divide-y divide-gray-200">
                {categories.map((category, index) => (
                  <li
                    key={category.id}
                    className="p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {category.name}
                        </h3>
                        {category.description && (
                          <p className="text-sm text-gray-500 mt-1">
                            {category.description}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingCategory(index);
                            setCategoryForm({
                              name: category.name,
                              description: category.description || "",
                            });
                          }}
                          className="text-blue-500 hover:text-blue-700 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleCategoryDelete(index)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Product Modal */}
      <Dialog
        open={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        className="relative z-50"
      >
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <Dialog.Panel className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <Dialog.Title className="text-xl font-bold mb-4">
                {productForm.id ? "Update Product" : "Add New Product"}
              </Dialog.Title>

              {apiError && (
                <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded">
                  <p>{apiError}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name*
                  </label>
                  <input
                    type="text"
                    placeholder="Product Name"
                    value={productForm.title}
                    onChange={(e) =>
                      setProductForm({ ...productForm, title: e.target.value })
                    }
                    className="border p-2 rounded w-full"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price*
                    </label>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={productForm.price}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          price: e.target.value,
                        })
                      }
                      className="border p-2 rounded w-full"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stock Quantity*
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      value={productForm.stock_quantity}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          stock_quantity: e.target.value,
                        })
                      }
                      className="border p-2 rounded w-full"
                      min="0"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    placeholder="Product description"
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        description: e.target.value,
                      })
                    }
                    className="border p-2 rounded w-full"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category*
                  </label>
                  <select
                    className="border p-2 rounded w-full"
                    value={productForm.category || ""}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                    <option value="Uncategorized">Uncategorized</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Image
                    <span className="text-gray-500 text-xs ml-1">
                      (JPEG, PNG, GIF under 2MB)
                    </span>
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg, image/png, image/gif"
                    onChange={handleImageUpload}
                    className="border p-2 rounded w-full"
                  />
                  {productForm.image && (
                    <div className="mt-2">
                      <img
                        src={productForm.image}
                        alt="Preview"
                        className="w-full h-40 object-contain rounded border"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://via.placeholder.com/300";
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button
                  onClick={() => {
                    setIsProductModalOpen(false);
                    setImageFile(null);
                    setApiError(null);
                    setProductForm({
                      id: null,
                      title: "",
                      price: "",
                      description: "",
                      stock_quantity: 0,
                      image: "",
                      category: "",
                    });
                  }}
                  className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded transition-colors"
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleProductSave}
                  disabled={!isProductFormValid() || isSaving}
                  className={`px-4 py-2 text-white rounded transition-colors ${
                    !isProductFormValid() || isSaving
                      ? "bg-blue-300 cursor-not-allowed"
                      : "bg-blue-500 hover:bg-blue-600"
                  }`}
                >
                  {isSaving ? (
                    <span className="flex items-center">
                      <svg
                        className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      {productForm.id ? "Updating..." : "Creating..."}
                    </span>
                  ) : productForm.id ? (
                    "Update Product"
                  ) : (
                    "Add Product"
                  )}
                </button>
              </div>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </div>
  );
}
