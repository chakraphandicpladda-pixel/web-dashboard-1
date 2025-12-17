import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, MessageCircle, Bot } from 'lucide-react';
import { ProcessedChatRecord } from '@/types/chat';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface DataTableProps {
  data: ProcessedChatRecord[];
  loading: boolean;
}

type SortField = 'parsedDate' | 'displayName';
type SortDirection = 'asc' | 'desc';

const ITEMS_PER_PAGE = 10;

export function DataTable({ data, loading }: DataTableProps) {
  const [sortField, setSortField] = useState<SortField>('parsedDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'parsedDate') {
        comparison = a.parsedDate.getTime() - b.parsedDate.getTime();
      } else {
        comparison = (a.displayName || a.userID).localeCompare(b.displayName || b.userID);
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [data, sortField, sortDirection]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedData.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedData, currentPage]);

  const totalPages = Math.ceil(data.length / ITEMS_PER_PAGE);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setCurrentPage(1);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? 
      <ChevronUp className="h-4 w-4" /> : 
      <ChevronDown className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="p-6">
          <Skeleton className="h-6 w-48 mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="p-6 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground">Conversation Details</h2>
        <p className="text-sm text-muted-foreground">
          Showing {paginatedData.length} of {data.length} records
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th 
                className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                onClick={() => handleSort('parsedDate')}
              >
                <div className="flex items-center gap-1">
                  Date/Time
                  <SortIcon field="parsedDate" />
                </div>
              </th>
              <th 
                className="text-left p-4 font-medium text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                onClick={() => handleSort('displayName')}
              >
                <div className="flex items-center gap-1">
                  Display Name
                  <SortIcon field="displayname" />
                </div>
              </th>
              <th className="text-left p-4 font-medium text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  User Question
                </div>
              </th>
              <th className="text-left p-4 font-medium text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4" />
                  AI Response
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-muted-foreground">
                  No data available
                </td>
              </tr>
            ) : (
              paginatedData.map((record, index) => (
                <tr 
                  key={`${record.userID}-${record.date}-${index}`}
                  className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                >
                  <td className="p-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-foreground">{record.formattedDate}</div>
                    <div className="text-xs text-muted-foreground">{record.formattedTime}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-medium text-foreground">
                        {record.displayName || record.userID || 'Unknown'}
                      </span>
                      {record.displayName && (
                        <span className="text-xs font-mono text-muted-foreground">
                          ID: {record.userID}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 max-w-xs">
                    <p className="text-sm text-foreground line-clamp-2">
                      {record.conversation}
                    </p>
                  </td>
                  <td className="p-4 max-w-xs">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {record.aiResponse}
                    </p>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="p-4 border-t border-border flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
