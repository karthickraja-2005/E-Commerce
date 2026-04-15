import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Shield, Truck, RotateCcw, Heart, Share2, ShoppingCart, Loader2 } from 'lucide-react';
import { Button } from '../components/Button';
import { getProductBySlug } from '../lib/api';
import { useCart } from '../context/CartContext';

export default function ProductDetail() {
  const { id: slug } = useParams(); // Using the id param as a slug or uuid mapping
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('specs');
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  
  const { addToCart } = useCart();

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
         // Assuming getProductBySlug works if we pass the slug or id, let's fix the query to actually use slug
        const data = await getProductBySlug(slug);
        if (!data) throw new Error("Not found");
        setProduct(data);
      } catch (err) {
        console.error(err);
        navigate('/products');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug, navigate]);

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    await addToCart(product, quantity);
    setAdding(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-24">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16 mt-8">
        {/* Product Image Gallery */}
        <div className="space-y-4">
          <div className="glass-panel p-10 flex items-center justify-center rounded-sm aspect-square relative group overflow-hidden bg-white/5">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <motion.img 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              src={product.images?.[0] || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800'} 
              alt={product.name} 
              className="w-full h-full object-contain drop-shadow-2xl mix-blend-lighten"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
              {product.images.map((img, num) => (
                <div key={num} className="w-24 h-24 flex-shrink-0 glass-panel p-2 flex items-center justify-center rounded-sm cursor-pointer border border-transparent hover:border-primary/50 transition-colors bg-white/5">
                  <img src={img} className="w-full h-full object-cover mix-blend-lighten opacity-70 hover:opacity-100" alt={`Thumbnail ${num}`} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="mb-6">
            <p className="text-primary font-medium text-sm tracking-widest uppercase mb-2">{product.categories?.name || 'Hardware'}</p>
            <h1 className="text-3xl md:text-5xl font-serif text-white mb-4 leading-tight">{product.name}</h1>
            <div className="flex items-center space-x-4 mb-6">
              <div className="flex text-primary">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating || 0) ? 'fill-current' : 'opacity-30'}`} />
                ))}
              </div>
              <span className="text-gray-400 text-sm">({product.review_count || 0} reviews)</span>
            </div>
            
            <div className="flex items-baseline space-x-4 mb-6">
              <span className="text-4xl font-bold text-white">₹{(product.price).toLocaleString('en-IN')}</span>
              {product.original_price && <span className="text-lg text-gray-500 line-through">₹{(product.original_price).toLocaleString('en-IN')}</span>}
              {product.stock > 0 ? (
                <span className="bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 text-xs font-bold rounded-sm ml-4">IN STOCK</span>
              ) : (
                <span className="bg-red-500/20 text-red-500 border border-red-500/30 px-2 py-0.5 text-xs font-bold rounded-sm ml-4">OUT OF STOCK</span>
              )}
            </div>
            
            <p className="text-gray-400 leading-relaxed max-w-lg mb-8">{product.description}</p>
          </div>

          <div className="border-t border-white/10 py-6 mb-6">
            <ul className="space-y-3">
               {product.tags && product.tags.map((tag, idx) => (
                 <li key={idx} className="flex items-center text-sm text-gray-300">
                   <span className="w-1.5 h-1.5 rounded-full bg-primary mr-3"></span>
                   {tag}
                 </li>
               ))}
            </ul>
          </div>

          <div className="flex items-center space-x-4 mb-8 mt-auto">
            <div className="flex items-center border border-white/20 rounded-sm h-12">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 text-gray-400 hover:text-white transition-colors">-</button>
              <span className="px-4 text-white font-medium border-x border-white/20 h-full flex items-center min-w-[3rem] justify-center">{quantity}</span>
              <button 
                onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} 
                className="px-4 text-gray-400 hover:text-white transition-colors"
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>
            <Button 
              size="lg" 
              className="flex-1 flex items-center justify-center gap-2"
              onClick={handleAddToCart}
              disabled={adding || product.stock === 0}
            >
              {adding ? <Loader2 className="w-5 h-5 animate-spin"/> : <ShoppingCart className="w-5 h-5" />} 
              {adding ? 'Adding...' : 'Add to Cart'}
            </Button>
            <button className="w-12 h-12 flex items-center justify-center border border-white/20 rounded-sm text-gray-400 hover:text-primary hover:border-primary transition-all group">
              <Heart className="w-5 h-5" />
            </button>
            <button className="w-12 h-12 flex items-center justify-center border border-white/20 rounded-sm text-gray-400 hover:text-white hover:border-white transition-all">
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div className="flex flex-col items-center justify-center p-4 bg-white/5 rounded-sm text-center">
              <Shield className="w-6 h-6 text-primary mb-2" />
              <span className="text-xs text-gray-400">3 Year Warranty</span>
            </div>
            <div className="flex flex-col items-center justify-center p-4 bg-white/5 rounded-sm text-center">
              <Truck className="w-6 h-6 text-primary mb-2" />
              <span className="text-xs text-gray-400">Free Shipping</span>
            </div>
            <div className="flex flex-col items-center justify-center p-4 bg-white/5 rounded-sm text-center">
              <RotateCcw className="w-6 h-6 text-primary mb-2" />
              <span className="text-xs text-gray-400">30 Day Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-t border-white/10 pt-10">
        <div className="flex space-x-8 border-b border-white/10 mb-8 overflow-x-auto no-scrollbar">
          {['specs', 'description', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-sm font-semibold uppercase tracking-wider transition-colors whitespace-nowrap relative ${
                activeTab === tab ? 'text-primary' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          ))}
        </div>

        <div className="min-h-[300px]">
          {activeTab === 'specs' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel p-8 rounded-sm">
              <h3 className="text-xl font-serif text-white mb-6">Technical Specifications</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 text-sm">
                {product.specs && Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="flex border-b border-white/5 pb-4">
                    <span className="w-1/3 text-gray-500">{key}</span>
                    <span className="w-2/3 text-gray-300 font-medium">{val}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
          {activeTab === 'description' && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prose prose-invert max-w-none text-gray-300">
               <p>{product.description}</p>
             </motion.div>
          )}
          {activeTab === 'reviews' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
               <p className="text-gray-400">No reviews yet for this product.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
