import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../services/apiClient';

const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    company_name: 'Apex Real Estate Developments',
    company_currency: 'ETB',
    currency_symbol: 'ETB',
    contact_email: 'sales@apexrealestate.com',
    contact_phone: '+251 911 234 567',
    company_address: 'Bole Road, Mega Center 6th Floor, Addis Ababa, Ethiopia'
  });
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await apiClient.get('/settings');
      if (res.data) {
        setSettings(prev => ({ ...prev, ...res.data }));
      }
    } catch (err) {
      console.warn('Failed to load settings, using defaults:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Format price consistently across the entire platform
  const formatPrice = (amount, customCurrency = null) => {
    if (amount === undefined || amount === null) return 'N/A';
    const num = Number(amount);
    if (isNaN(num)) return 'N/A';

    const formattedNum = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0
    }).format(num);

    const currencyLabel = customCurrency || settings.company_currency || 'ETB';
    return `${currencyLabel} ${formattedNum}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        settings,
        currencyCode: settings.company_currency || 'ETB',
        currencySymbol: settings.currency_symbol || 'ETB',
        companyName: settings.company_name || 'Apex Real Estate',
        formatPrice,
        refreshSettings: fetchSettings,
        loading
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
