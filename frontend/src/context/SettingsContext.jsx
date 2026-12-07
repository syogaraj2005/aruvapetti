import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const SettingsContext = createContext(null);

const defaultSettings = {
  businessName: 'ARUVAPETTI',
  tamilBusinessName: 'அருவாப்பெட்டி',
  tagline: 'Traditional Craftsmanship. Modern Shopping.',
  tamilTagline: 'பாரம்பரிய கைத்திறன். நவீன வணிகம்.',
  logoUrl: '',
  phone: '+91 98765 43210',
  whatsappNumber: '919876543210',
  email: 'contact@aruvapetti.com',
  address: 'Traditional Craft Unit, Pollachi Main Road, Coimbatore District, Tamil Nadu 642001',
  tamilAddress: 'பாரம்பரிய தயாரிப்பு கூடம், பொள்ளாச்சி சாலை, கோயம்புத்தூர் மாவட்டம், தமிழ்நாடு 642001',
  deliveryCharge: 120,
  freeDeliveryThreshold: 2500,
  socialLinks: { facebook: '', instagram: '', youtube: '' },
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);

  const refreshSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      if (data.settings) setSettings(data.settings);
    } catch {
      // Fallback to defaults if API unavailable
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, setSettings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
};
