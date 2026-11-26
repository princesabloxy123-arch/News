import { useState, useEffect, useCallback } from 'react';

const FLASH_DURATION_SECONDS = 20 * 60; // 20 minutes = 1200 seconds
const STORAGE_KEY_END = 'pn_flash_sale_end_time';
const STORAGE_KEY_PRICE = 'pn_flash_sale_price';
const BASE_PURCHASE_PRICE = 100.0;

// Curated attractive flash promo prices between R$ 70,00 and R$ 100,00
const PROMO_PRICE_CANDIDATES = [
  70.00, 71.90, 73.50, 74.90, 77.00, 79.90, 
  81.50, 83.00, 85.90, 87.00, 89.90, 92.50, 
  94.00, 96.90, 98.00, 100.00
];

function getRandomPromoPrice(): number {
  const index = Math.floor(Math.random() * PROMO_PRICE_CANDIDATES.length);
  return PROMO_PRICE_CANDIDATES[index];
}

export interface FlashSaleState {
  basePrice: number;
  currentPrice: number;
  savings: number;
  discountPercent: number;
  timeLeftSeconds: number;
  formattedTime: string;
  isExpiringSoon: boolean;
  progressPercent: number;
  cycleMinutes: number;
  rollNewDiscount: () => void;
  formatCurrency: (value: number) => string;
}

export function useFlashSale(): FlashSaleState {
  // Read or initialize end timestamp and current price
  const getStoredOrNewState = useCallback(() => {
    try {
      const storedEnd = localStorage.getItem(STORAGE_KEY_END);
      const storedPrice = localStorage.getItem(STORAGE_KEY_PRICE);
      const now = Date.now();

      if (storedEnd && storedPrice) {
        const endTime = parseInt(storedEnd, 10);
        const price = parseFloat(storedPrice);
        if (endTime > now && price >= 70 && price <= 100) {
          const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
          return { endTime, price, remaining };
        }
      }

      // Expired or not set: create new 20 minute cycle
      const newEndTime = now + FLASH_DURATION_SECONDS * 1000;
      const newPrice = getRandomPromoPrice();
      localStorage.setItem(STORAGE_KEY_END, newEndTime.toString());
      localStorage.setItem(STORAGE_KEY_PRICE, newPrice.toFixed(2));
      return { endTime: newEndTime, price: newPrice, remaining: FLASH_DURATION_SECONDS };
    } catch {
      return {
        endTime: Date.now() + FLASH_DURATION_SECONDS * 1000,
        price: 74.90,
        remaining: FLASH_DURATION_SECONDS,
      };
    }
  }, []);

  const [state, setState] = useState(getStoredOrNewState);

  // Sync across tabs and modal windows
  useEffect(() => {
    const handleStorage = () => {
      setState(getStoredOrNewState());
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('flash_sale_updated', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('flash_sale_updated', handleStorage);
    };
  }, [getStoredOrNewState]);

  // Tick countdown every second
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const diffSeconds = Math.max(0, Math.floor((state.endTime - now) / 1000));

      if (diffSeconds <= 0) {
        // 20 minutes completed! Generate new random price between R$ 70 and R$ 100 and reset 20m clock
        const newEndTime = now + FLASH_DURATION_SECONDS * 1000;
        const newPrice = getRandomPromoPrice();
        try {
          localStorage.setItem(STORAGE_KEY_END, newEndTime.toString());
          localStorage.setItem(STORAGE_KEY_PRICE, newPrice.toFixed(2));
          window.dispatchEvent(new CustomEvent('flash_sale_updated'));
        } catch {
          // ignore storage error
        }
        setState({
          endTime: newEndTime,
          price: newPrice,
          remaining: FLASH_DURATION_SECONDS,
        });
      } else {
        setState((prev) => ({
          ...prev,
          remaining: diffSeconds,
        }));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [state.endTime]);

  const rollNewDiscount = useCallback(() => {
    const now = Date.now();
    const newEndTime = now + FLASH_DURATION_SECONDS * 1000;
    // Pick a different price if possible
    let newPrice = getRandomPromoPrice();
    if (newPrice === state.price) {
      newPrice = PROMO_PRICE_CANDIDATES[(PROMO_PRICE_CANDIDATES.indexOf(newPrice) + 1) % PROMO_PRICE_CANDIDATES.length];
    }
    try {
      localStorage.setItem(STORAGE_KEY_END, newEndTime.toString());
      localStorage.setItem(STORAGE_KEY_PRICE, newPrice.toFixed(2));
      window.dispatchEvent(new CustomEvent('flash_sale_updated'));
    } catch {
      // ignore
    }
    setState({
      endTime: newEndTime,
      price: newPrice,
      remaining: FLASH_DURATION_SECONDS,
    });
  }, [state.price]);

  const minutes = Math.floor(state.remaining / 60);
  const seconds = state.remaining % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const savings = Math.max(0, BASE_PURCHASE_PRICE - state.price);
  const discountPercent = Math.round((savings / BASE_PURCHASE_PRICE) * 100);
  const progressPercent = Math.min(100, Math.max(0, (state.remaining / FLASH_DURATION_SECONDS) * 100));

  const formatCurrency = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return {
    basePrice: BASE_PURCHASE_PRICE,
    currentPrice: state.price,
    savings,
    discountPercent,
    timeLeftSeconds: state.remaining,
    formattedTime,
    isExpiringSoon: state.remaining < 180, // under 3 minutes
    progressPercent,
    cycleMinutes: 20,
    rollNewDiscount,
    formatCurrency,
  };
}
