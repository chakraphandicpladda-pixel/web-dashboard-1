import { useChatData } from '@/hooks/useChatData';
import { Header } from '@/components/Dashboard/Header';
import { FilterSection } from '@/components/Dashboard/FilterSection';
import { ActivityChart } from '@/components/Dashboard/ActivityChart';
import { PeakHoursChart } from '@/components/Dashboard/PeakHoursChart';
import { TopUsersChart } from '@/components/Dashboard/TopUsersChart';
import { DataTable } from '@/components/Dashboard/DataTable';
import { AlertCircle } from 'lucide-react';

const Index = () => {
  const { data, loading, error, filters, setFilters, totalRecords, refresh } = useChatData();

  return (
    <div className="min-h-screen bg-background">
      <Header 
        totalRecords={totalRecords} 
        filteredRecords={data.length}
        loading={loading}
        onRefresh={refresh}
      />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <div>
              <p className="font-medium text-destructive">Error loading data</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
          </div>
        )}

        <FilterSection filters={filters} onFilterChange={setFilters} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ActivityChart data={data} loading={loading} />
          <PeakHoursChart data={data} loading={loading} />
        </div>

        <TopUsersChart data={data} loading={loading} />

        <DataTable data={data} loading={loading} />
      </main>

      <footer className="border-t border-border py-4 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          AI Chat Analytics Dashboard © {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  );
};

export default Index;
