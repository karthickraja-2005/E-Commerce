// ============================================================
// Supabase Data Access Layer
// All database operations for the e-commerce platform
// ============================================================

import { supabase } from './supabase'

// ====-========================================================
// PRODUCTS
// ============================================================

/** Fetch all active products, optionally filtered by category */
export async function getProducts({ categorySlug, limit = 20, offset = 0, featured } = {}) {
  let query = supabase
    .from('products')
    .select(`
      *,
      categories (id, name, slug, icon)
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (categorySlug) {
    query = query.eq('categories.slug', categorySlug)
  }

  if (featured !== undefined) {
    query = query.eq('is_featured', featured)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

/** Fetch a single product by slug */
export async function getProductBySlug(slug) {
  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      categories (id, name, slug, icon)
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (error) throw error
  return data
}

/** Full-text search across products */
export async function searchProducts(query) {
  const { data, error } = await supabase.rpc('search_products', { query })
  if (error) throw error
  return data
}

/** Fetch featured products */
export async function getFeaturedProducts(limit = 6) {
  return getProducts({ featured: true, limit })
}

// ============================================================
// CATEGORIES
// ============================================================

/** Fetch all categories */
export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  if (error) throw error
  return data
}

// ============================================================
// CART
// ============================================================

/** Get current user's cart with product details */
export async function getCart() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('cart_items')
    .select(`
      *,
      products (id, name, slug, price, images, stock, brand)
    `)
    .eq('user_id', user.id)
    .order('added_at', { ascending: false })

  if (error) throw error
  return data
}

/** Add item to cart (or increment quantity if exists) */
export async function addToCart(productId, quantity = 1) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Must be logged in to add to cart')

  const { data, error } = await supabase
    .from('cart_items')
    .upsert(
      { user_id: user.id, product_id: productId, quantity },
      { onConflict: 'user_id,product_id', ignoreDuplicates: false }
    )
    .select()

  if (error) throw error
  return data
}

/** Update cart item quantity */
export async function updateCartQuantity(cartItemId, quantity) {
  if (quantity <= 0) return removeFromCart(cartItemId)

  const { data, error } = await supabase
    .from('cart_items')
    .update({ quantity })
    .eq('id', cartItemId)
    .select()

  if (error) throw error
  return data
}

/** Remove item from cart */
export async function removeFromCart(cartItemId) {
  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('id', cartItemId)

  if (error) throw error
}

/** Clear entire cart */
export async function clearCart() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', user.id)

  if (error) throw error
}

// ============================================================
// WISHLIST
// ============================================================

/** Get user's wishlist */
export async function getWishlist() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('wishlist')
    .select(`
      *,
      products (id, name, slug, price, images, brand, rating)
    `)
    .eq('user_id', user.id)

  if (error) throw error
  return data
}

/** Toggle product in wishlist */
export async function toggleWishlist(productId) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Must be logged in')

  const { data: existing } = await supabase
    .from('wishlist')
    .select('id')
    .eq('user_id', user.id)
    .eq('product_id', productId)
    .single()

  if (existing) {
    const { error } = await supabase.from('wishlist').delete().eq('id', existing.id)
    if (error) throw error
    return false // removed
  } else {
    const { error } = await supabase
      .from('wishlist')
      .insert({ user_id: user.id, product_id: productId })
    if (error) throw error
    return true // added
  }
}

// ============================================================
// ORDERS
// ============================================================

/** Get user's order history */
export async function getOrders() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*, products (name, images)),
      addresses (*)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

/** Get single order by ID */
export async function getOrder(orderId) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (*),
      addresses (*)
    `)
    .eq('id', orderId)
    .single()

  if (error) throw error
  return data
}

/** Place a new order (from cart) */
export async function placeOrder({ addressId, paymentMethod, notes } = {}) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Must be logged in to place an order')

  // 1. Get cart items
  const cartItems = await getCart()
  if (!cartItems.length) throw new Error('Cart is empty')

  // 2. Calculate totals
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.products.price * item.quantity,
    0
  )
  const shippingFee = subtotal > 10000 ? 0 : 499
  const tax = subtotal * 0.18
  const total = subtotal + shippingFee + tax

  // 3. Create order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      address_id: addressId,
      payment_method: paymentMethod,
      notes,
      subtotal,
      shipping_fee: shippingFee,
      tax,
      total,
    })
    .select()
    .single()

  if (orderError) throw orderError

  // 4. Create order items
  const orderItems = cartItems.map(item => ({
    order_id: order.id,
    product_id: item.product_id,
    product_name: item.products.name,
    product_image: item.products.images?.[0] || null,
    price: item.products.price,
    quantity: item.quantity,
  }))

  const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
  if (itemsError) throw itemsError

  // 5. Clear cart
  await clearCart()

  return order
}

// ============================================================
// REVIEWS
// ============================================================

/** Get reviews for a product */
export async function getProductReviews(productId) {
  const { data, error } = await supabase
    .from('reviews')
    .select(`
      *,
      profiles (username, avatar_url, full_name)
    `)
    .eq('product_id', productId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

/** Submit a product review */
export async function submitReview({ productId, rating, title, body }) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Must be logged in to review')

  const { data, error } = await supabase
    .from('reviews')
    .upsert(
      { user_id: user.id, product_id: productId, rating, title, body },
      { onConflict: 'product_id,user_id' }
    )
    .select()

  if (error) throw error
  return data
}

// ============================================================
// PC BUILDS
// ============================================================

/** Get user's saved builds */
export async function getMyBuilds() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('pc_builds')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return data
}

/** Save or update a PC build */
export async function saveBuild({ id, name, description, components, totalPrice, isPublic = false }) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Must be logged in to save builds')

  const payload = {
    user_id: user.id,
    name,
    description,
    components,
    total_price: totalPrice,
    is_public: isPublic,
  }

  if (id) {
    // Update existing
    const { data, error } = await supabase
      .from('pc_builds')
      .update(payload)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()

    if (error) throw error
    return data?.[0]
  } else {
    // Create new
    const { data, error } = await supabase
      .from('pc_builds')
      .insert(payload)
      .select()
      .single()

    if (error) throw error
    return data
  }
}

/** Delete a PC build */
export async function deleteBuild(buildId) {
  const { error } = await supabase
    .from('pc_builds')
    .delete()
    .eq('id', buildId)

  if (error) throw error
}

// ============================================================
// USER PROFILE
// ============================================================

/** Get current user's profile */
export async function getProfile() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) throw error
  return data
}

/** Update profile */
export async function updateProfile(updates) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single()

  if (error) throw error
  return data
}

// ============================================================
// AUTH HELPERS
// ============================================================

export async function signUp({ email, password, fullName }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  })
  if (error) throw error
  return data
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}
