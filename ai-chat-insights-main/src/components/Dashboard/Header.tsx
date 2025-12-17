import { MessageSquareText, Database, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  totalRecords: number;
  filteredRecords: number;
  loading: boolean;
  onRefresh: () => void;
}

export function Header({ totalRecords, filteredRecords, loading, onRefresh }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <MessageSquareText className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                AI Chat Analytics Dashboard
              </h1>
              <p className="text-muted-foreground text-sm">
                ระบบวิเคราะห์ข้อมูลการสนทนา AI
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-muted/50 px-4 py-2 rounded-lg">
              <Database className="h-5 w-5 text-primary" />
              <div className="text-sm">
                {loading ? (
                  <span className="text-muted-foreground">Loading...</span>
                ) : (
                  <>
                    <span className="font-semibold text-foreground">{filteredRecords.toLocaleString()}</span>
                    <span className="text-muted-foreground"> / {totalRecords.toLocaleString()} records</span>
                  </>
                )}
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onRefresh}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
