import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Loader2 } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getProducts, getCategories } from '../lib/api';

export default function Products() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [cats, prods] = await Promise.all([
          getCategories(),
          getProducts({ categorySlug: selectedCategory })
        ]);
        setCategories(cats || []);
        setProducts(prods || []);
      } catch (err) {
        console.error("Error loading products:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <div className="flex justify-between items-end border-b border-white/10 pb-6 mb-8 mt-12">
        <div>
          <h1 className="text-4xl font-serif text-white mb-2">All Products</h1>
          <p className="text-gray-400 text-sm">Showing {products.length} results</p>
        </div>
        <div className="flex items-center space-x-4">
          <select className="bg-white/5 border border-white/10 text-white text-sm rounded-sm px-3 py-2 outline-none focus:border-primary">
            <option value="new">Newest Arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          <button 
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="md:hidden flex items-center justify-center p-2 bg-white/5 border border-white/10 rounded-sm text-gray-300"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className={`w-full md:w-64 flex-shrink-0 ${isFilterOpen ? 'block' : 'hidden md:block'}`}>
          <div className="glass-panel p-6 rounded-sm sticky top-24">
            <h3 className="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Categories</h3>
            <ul className="space-y-3 mb-8 text-sm">
              <li>
                <label className="flex items-center cursor-pointer group">
                  <input 
                    type="radio" 
                    name="category"
                    checked={selectedCategory === null}
                    onChange={() => setSelectedCategory(null)}
                    className="form-radio h-4 w-4 text-primary bg-transparent border-white/20 focus:ring-primary" 
                  />
                  <span className="ml-3 text-gray-400 group-hover:text-white transition-colors">All Components</span>
                </label>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <label className="flex items-center cursor-pointer group">
                    <input 
                      type="radio" 
                      name="category"
                      checked={selectedCategory === cat.slug}
                      onChange={() => setSelectedCategory(cat.slug)}
                      className="form-radio h-4 w-4 text-primary bg-transparent border-white/20 focus:ring-primary" 
                    />
                    <span className="ml-3 text-gray-400 group-hover:text-white transition-colors">{cat.name}</span>
                  </label>
                </li>
              ))}
            </ul>

            <h3 className="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Price Range</h3>
            <div className="mb-8">
              <input type="range" min="0" max="250000" className="w-full accent-primary" />
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>₹0</span>
                <span>₹2,50,000+</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center items-center py-32">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={product.id}
                >
                  <ProductCard 
                    id={product.id}
                    slug={product.slug}
                    name={product.name}
                    category={product.categories?.name}
                    price={product.price}
                    oldPrice={product.original_price}
                    rating={product.rating}
                    image={product.images?.[0]}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center glass-panel rounded-lg">
              <p className="text-xl text-white font-medium mb-2">No products found</p>
              <p className="text-gray-400 text-sm">Try adjusting your filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
