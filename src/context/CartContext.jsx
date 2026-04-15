import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(false);

  // Load cart from Supabase (logged-in) or localStorage (guest)
  const loadCart = useCallback(async () => {
    if (!user) {
      try {
        const local = JSON.parse(localStorage.getItem('nexus_cart') || '[]');
        setItems(local);
      } catch { setItems([]); }
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, products(id, name, slug, price, original_price, images, stock, brand)')
      .eq('user_id', user.id)
      .order('added_at', { ascending: false });
    if (!error) setItems(data || []);
    setLoading(false);
  }, [user]);

  useEffect(() => { loadCart(); }, [loadCart]);

  const addToCart = async (product, quantity = 1) => {
    if (!user) {
      // Guest cart in localStorage
      setItems(prev => {
        const existing = prev.find(i => i.product_id === product.id);
        let updated;
        if (existing) {
          updated = prev.map(i =>
            i.product_id === product.id ? { ...i, quantity: i.quantity + quantity } : i
          );
        } else {
          updated = [...prev, { product_id: product.id, quantity, products: product }];
        }
        localStorage.setItem('nexus_cart', JSON.stringify(updated));
        return updated;
      });
      return;
    }

    // Supabase cart
    const { error } = await supabase.from('cart_items').upsert(
      { user_id: user.id, product_id: product.id, quantity },
      { onConflict: 'user_id,product_id' }
    );
    if (!error) loadCart();
  };

  const removeFromCart = async (cartItemId) => {
    if (!user) {
      setItems(prev => {
        const updated = prev.filter(i => i.product_id !== cartItemId);
        localStorage.setItem('nexus_cart', JSON.stringify(updated));
        return updated;
      });
      return;
    }
    await supabase.from('cart_items').delete().eq('id', cartItemId);
    setItems(prev => prev.filter(i => i.id !== cartItemId));
  };

  const updateQuantity = async (cartItemId, quantity) => {
    if (quantity <= 0) return removeFromCart(cartItemId);
    if (!user) {
      setItems(prev => {
        const updated = prev.map(i =>
          i.product_id === cartItemId ? { ...i, quantity } : i
        );
        localStorage.setItem('nexus_cart', JSON.stringify(updated));
        return updated;
      });
      return;
    }
    await supabase.from('cart_items').update({ quantity }).eq('id', cartItemId);
    setItems(prev => prev.map(i => i.id === cartItemId ? { ...i, quantity } : i));
  };

  const clearCart = async () => {
    if (!user) {
      localStorage.removeItem('nexus_cart');
      setItems([]);
      return;
    }
    await supabase.from('cart_items').delete().eq('user_id', user.id);
    setItems([]);
  };

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = items.reduce((sum, i) => sum + (i.products?.price || 0) * i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, loading, cartCount, cartTotal, addToCart, removeFromCart, updateQuantity, clearCart, reload: loadCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
