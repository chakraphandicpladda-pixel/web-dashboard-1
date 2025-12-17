import { useState, useEffect, useMemo } from 'react';
import { ChatRecord, ProcessedChatRecord, FilterState } from '@/types/chat';

const API_URL = 'https://script.google.com/macros/s/AKfycbwBzCKfLXeCCwak1iovS1Hp9wQDj_iZoNgt36UQWOgrJl0FYMGObg1Ir1KVeMPJdc-TMw/exec';

function parseDate(dateString: string): Date {
  // Handle various date formats from Google Sheets
  const date = new Date(dateString);
  if (!isNaN(date.getTime())) return date;
  
  // Try parsing DD/MM/YYYY HH:mm:ss format
  const parts = dateString.match(/(\d+)\/(\d+)\/(\d+)\s*(\d+)?:?(\d+)?:?(\d+)?/);
  if (parts) {
    const [, day, month, year, hours = '0', minutes = '0', seconds = '0'] = parts;
    return new Date(+year, +month - 1, +day, +hours, +minutes, +seconds);
  }
  
  return new Date();
}

export function useChatData() {
  const [data, setData] = useState<ChatRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    startDate: undefined,
    endDate: undefined,
    searchQuery: '',
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = () => setRefreshKey(k => k + 1);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch data');
        const result = await response.json();
        
        // Handle error response from Google Apps Script
        if (result && result.status === 'error') {
          throw new Error(result.message || 'API returned an error');
        }
        
        // Handle success response - data might be in result.data or directly as array
        const records = Array.isArray(result) ? result : (result.data || []);
        
        // Debug: Log the first record to see the structure
        if (records.length > 0) {
          console.log('Sample record from API:', records[0]);
          console.log('Available fields:', Object.keys(records[0]));
          
          // Check if displayName field exists
          if (!records[0].hasOwnProperty('displayName')) {
            console.warn('⚠️ displayName field not found in API response. Please update Google Apps Script to include displayName from column B.');
          } else {
            console.log('✅ displayName field found in API response');
          }
        }
        
        setData(records);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setData([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [refreshKey]);

  const processedData: ProcessedChatRecord[] = useMemo(() => {
    return data.map((record) => {
      const parsedDate = parseDate(record.date);
      return {
        ...record,
        parsedDate,
        hour: parsedDate.getHours(),
        formattedDate: parsedDate.toLocaleDateString('th-TH', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
        formattedTime: parsedDate.toLocaleTimeString('th-TH', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
    });
  }, [data]);

  const filteredData = useMemo(() => {
    return processedData.filter((record) => {
      // Date range filter
      if (filters.startDate && record.parsedDate < filters.startDate) return false;
      if (filters.endDate) {
        const endOfDay = new Date(filters.endDate);
        endOfDay.setHours(23, 59, 59, 999);
        if (record.parsedDate > endOfDay) return false;
      }
      
      // Search filter
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        return (
          record.conversation.toLowerCase().includes(query) ||
          record.userID.toLowerCase().includes(query) ||
          (record.displayName && record.displayName.toLowerCase().includes(query))
        );
      }
      
      return true;
    });
  }, [processedData, filters]);

  return {
    data: filteredData,
    allData: processedData,
    loading,
    error,
    filters,
    setFilters,
    totalRecords: data.length,
    refresh,
  };
}
