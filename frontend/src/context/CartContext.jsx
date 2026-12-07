import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { useSettings } from './SettingsContext';

const CartContext = createContext(null);
const CART_KEY = 'aruvapetti_cart_v1';

export const CartProvider = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  const { settings } = useSettings();

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Sync guest cart to MongoDB when customer logs in
  useEffect(() => {
    if (!isAuthenticated || !token) return;
    const syncWithServer = async () => {
      try {
        const localSaved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        if (localSaved.length > 0) {
          const { data } = await api.post('/cart/sync', { items: localSaved });
          setItems(data.items || []);
        } else {
          const { data } = await api.get('/cart');
          setItems(data.items || []);
        }
      } catch {
        // Ignore silent cart sync failure
      }
    };
    syncWithServer();
  }, [isAuthenticated, token]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addToCart = async (product, quantity = 1, size = '') => {
    if (product.availability === 'Out of Stock') {
      toast.error('This product is currently out of stock.');
      return;
    }

    const selectedSize = size || product.availableSizes?.[0] || '';

    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product._id && (i.size || '') === selectedSize
      );
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          quantity: copy[idx].quantity + quantity,
          price: product.price,
        };
        return copy;
      }
      return [
        ...prev,
        {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          tamilName: product.tamilName,
          image: product.images?.[0] || '',
          price: product.price,
          isDemoPrice: product.isDemoPrice,
          size: selectedSize,
          quantity,
        },
      ];
    });

    toast.success(`Added ${product.name} to cart`);

    if (isAuthenticated) {
      api
        .post('/cart/add', { productId: product._id, quantity, size: selectedSize })
        .catch(() => {});
    }
  };

  const updateQuantity = async (productId, size, quantity) => {
    const qty = Math.max(1, Number(quantity || 1));
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && (i.size || '') === (size || '')
          ? { ...i, quantity: qty }
          : i
      )
    );
    if (isAuthenticated) {
      api.put('/cart/update', { productId, size: size || '', quantity: qty }).catch(() => {});
    }
  };

  const removeFromCart = async (productId, size) => {
    setItems((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && (i.size || '') === (size || ''))
      )
    );
    toast.success('Removed from cart');
    if (isAuthenticated) {
      api
        .delete('/cart/remove', { data: { productId, size: size || '' } })
        .catch(() => {});
    }
  };

  const clearCart = () => {
    setItems([]);
    localStorage.setItem(CART_KEY, JSON.stringify([]));
  };

  const totals = useMemo(() => {
    const threshold = Number(settings?.freeDeliveryThreshold ?? 2500);
    const flatFee = Number(settings?.deliveryCharge ?? 120);
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryCharge = subtotal === 0 || subtotal >= threshold ? 0 : flatFee;
    const totalAmount = subtotal + deliveryCharge;
    return {
      itemCount,
      subtotal,
      deliveryCharge,
      totalAmount,
      freeDeliveryThreshold: threshold,
      amountToFreeDelivery: Math.max(0, threshold - subtotal),
    };
  }, [items, settings]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...totals,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
