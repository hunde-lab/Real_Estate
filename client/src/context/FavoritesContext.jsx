import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../services/apiClient';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const { isAuthenticated, isCustomer } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFavorites = async () => {
    if (!isAuthenticated || !isCustomer) {
      setFavorites([]);
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.get('/favorites');
      setFavorites(res.data || []);
    } catch (err) {
      console.warn('Could not load favorites:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, [isAuthenticated, isCustomer]);

  const isFavorited = ({ unitId, privatePropertyId }) => {
    return favorites.some(fav => {
      if (unitId && fav.unit_id === Number(unitId)) return true;
      if (privatePropertyId && fav.private_property_id === Number(privatePropertyId)) return true;
      return false;
    });
  };

  const toggleFavorite = async ({ unitId, privatePropertyId }) => {
    if (!isAuthenticated) {
      throw new Error('Please log in to save favorites');
    }

    const res = await apiClient.post('/favorites/toggle', {
      unitId: unitId ? Number(unitId) : null,
      privatePropertyId: privatePropertyId ? Number(privatePropertyId) : null
    });

    await fetchFavorites();
    return res.data?.isFavorite;
  };

  const removeFavorite = async (favoriteId) => {
    await apiClient.delete(`/favorites/${favoriteId}`);
    setFavorites(prev => prev.filter(f => f.favorite_id !== favoriteId));
  };

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        favoritesCount: favorites.length,
        isFavorited,
        toggleFavorite,
        removeFavorite,
        refreshFavorites: fetchFavorites,
        loading
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
