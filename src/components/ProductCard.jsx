import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProductCard({ id, slug, name, category, price, oldPrice, rating, image, horizontal = false, featured = false }) {
  if (featured) {
    return (
      <motion.div 
        whileHover={{ y: -5 }}
        className="glass-card flex flex-col md:flex-row rounded-sm overflow-hidden group cursor-pointer"
      >
        <div className="w-full md:w-1/2 p-6 md:p-10 bg-gradient-to-br from-white/5 to-transparent relative">
          <img src={image} alt={name} className="w-full h-auto object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-500" />
        </div>
        <div className="w-full md:w-1/2 p-6 md:p-10 flex flex-col justify-center">
          <h3 className="text-xl md:text-3xl font-serif text-white mb-2 leading-tight">{name}</h3>
          
          <div className="flex items-center space-x-1 mb-6 text-primary">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-4 h-4 ${i < Math.floor(rating || 0) ? 'fill-current' : 'opacity-30'}`} />
            ))}
            <span className="text-sm text-gray-500 ml-2">{rating || 0} Reviews</span>
          </div>
          
          <div className="flex space-x-4 mb-8">
            <div className="border border-white/10 bg-white/5 p-4 rounded-sm flex-1">
              <p className="text-xs text-gray-500 mb-1">Lowest Price</p>
              <p className="text-2xl font-bold text-white">₹{price?.toLocaleString('en-IN') || 0} {oldPrice && <span className="text-sm font-normal text-gray-500 line-through">₹{oldPrice?.toLocaleString('en-IN')}</span>}</p>
            </div>
            <div className="border border-white/10 bg-white/5 p-4 rounded-sm flex-1">
              <p className="text-xs text-gray-500 mb-1">Mo 24 Mths</p>
              <p className="text-2xl font-bold text-white text-primary">₹{Math.round((price || 0)/24).toLocaleString('en-IN')}<span className="text-sm font-normal text-gray-400">/month</span></p>
            </div>
          </div>
          
          <div className="mt-auto flex items-end justify-between">
             <div className="text-xs text-gray-400 space-y-1">
                <p>• Premium Quality</p>
                <p>High Performance Architecture</p>
                <p>Ideal for Gaming</p>
             </div>
             <Link to={`/products/${slug || id}`} className="w-12 h-12 flex items-center justify-center border border-white/10 rounded-sm hover:border-primary group-hover:text-primary transition-colors">
               <ArrowUpRight className="w-5 h-5 text-gray-400 group-hover:text-primary" />
             </Link>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className={`glass-card p-4 rounded-sm group relative overflow-hidden flex ${horizontal ? 'flex-row items-center space-x-4' : 'flex-col'}`}
    >
      <div className={`${horizontal ? 'w-1/3' : 'w-full mb-4'} bg-gradient-to-br from-white/5 to-transparent aspect-square flex items-center justify-center p-4 relative`}>
        {oldPrice && (
          <span className="absolute top-2 left-2 text-[10px] bg-primary text-white px-2 py-0.5 font-bold tracking-wider rounded-sm z-10">
            SALE
          </span>
        )}
        <img src={image || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800'} alt={name} className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-500 drop-shadow-xl" />
      </div>
      <div className={`${horizontal ? 'w-2/3' : 'w-full flex-1'} flex flex-col justify-between`}>
        <div>
          <h4 className="text-sm font-medium text-gray-300 group-hover:text-primary transition-colors line-clamp-2 mb-2 min-h-[2.5rem]">{name}</h4>
          <p className="text-xs text-gray-500 mb-2">{category || 'Hardware'}</p>
        </div>
        <div className="flex items-end justify-between mt-auto pt-2">
          <p className="text-lg font-bold text-white flex items-center space-x-2">
            <span>₹{price?.toLocaleString('en-IN') || 0}</span> 
            {oldPrice && <span className="text-xs font-normal text-gray-500 line-through">₹{oldPrice?.toLocaleString('en-IN')}</span>}
          </p>
          <Link to={`/products/${slug || id}`} className="text-gray-500 group-hover:text-primary transition-colors">
            <ArrowUpRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
