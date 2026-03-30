import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSearch } from '@/context/SearchContext';
import MapplsAutocompleteInput from './MapplsAutocompleteInput';

const SearchBar = () => {
  const [input, setInput] = useState('');
  const { triggerSearch, isSearching, searchError } = useSearch();

  return (
    <div className="relative w-full">
      <motion.div
        className="relative w-full"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      >
        <MapplsAutocompleteInput
          value={input}
          onValueChange={setInput}
          onManualSearch={(query) => {
            void triggerSearch(query);
          }}
          disabled={isSearching}
          error={searchError}
          placeholder="Search any place on Mappls..."
          inputClassName="glass-input w-full pr-28"
          wrapperClassName="relative w-full"
          searchButtonClassName="absolute right-10 top-1/2 -translate-y-1/2 rounded-full bg-ev-blue/80 px-4 py-2 text-sm font-semibold text-white"
          clearButtonClassName="absolute inset-y-0 right-3 flex items-center"
          errorClassName="absolute left-0 top-full mt-1 rounded bg-[#1a1a1a] px-2 py-1 text-xs text-[#ff4d4d]"
        />
      </motion.div>
    </div>
  );
};

export default SearchBar;
