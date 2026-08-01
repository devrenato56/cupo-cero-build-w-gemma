import React, { createContext, useContext, useState } from 'react';

const FiltersContext = createContext();

export function FiltersProvider({ children }) {
  const [dateRange, setDateRange] = useState('30d');
  const [modalityFilter, setModalityFilter] = useState('todas');
  const [amountFilter, setAmountFilter] = useState('todos');
  const [businessFilter, setBusinessFilter] = useState('todos');

  const resetFilters = () => {
    setDateRange('30d');
    setModalityFilter('todas');
    setAmountFilter('todos');
    setBusinessFilter('todos');
  };

  return (
    <FiltersContext.Provider value={{
      dateRange,
      setDateRange,
      modalityFilter,
      setModalityFilter,
      amountFilter,
      setAmountFilter,
      businessFilter,
      setBusinessFilter,
      resetFilters
    }}>
      {children}
    </FiltersContext.Provider>
  );
}

export function useFilters() {
  const context = useContext(FiltersContext);
  if (!context) throw new Error('useFilters debe usarse dentro de FiltersProvider');
  return context;
}
