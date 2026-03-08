import { useMemo, useState } from "react";
import { useInventory } from "@/hooks/use-inventory";
import { InventoryCard } from "@/components/InventoryCard";
import { AddInventoryDialog } from "@/components/AddInventoryDialog";
import { AlertCircle, PackageSearch, Search, RefreshCcw } from "lucide-react";
import type { InventoryItem } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";

function groupInventoryByArticle(items: InventoryItem[]) {
  const groups: Record<string, InventoryItem[]> = {};
  items.forEach(item => {
    if (!groups[item.article]) {
      groups[item.article] = [];
    }
    groups[item.article].push(item);
  });
  return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));
}

export function Inventory() {
  const { data: inventory, isLoading, isError, error, refetch } = useInventory();
  const [searchQuery, setSearchQuery] = useState("");

  const groupedItems = useMemo(() => {
    if (!inventory) return [];
    
    const filtered = inventory.filter(item =>
      item.article.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.color.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    return groupInventoryByArticle(filtered);
  }, [inventory, searchQuery]);

  if (isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-800">
        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-red-900/5 border border-red-100 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-display font-bold mb-2">Ошибка загрузки</h2>
          <p className="text-slate-500 mb-6">{error.message}</p>
          <button 
            onClick={() => refetch()}
            className="flex items-center justify-center w-full py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors font-medium"
          >
            <RefreshCcw className="w-4 h-4 mr-2" /> Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm shadow-slate-200/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-xl shadow-md shadow-blue-600/30 flex items-center justify-center text-white">
              <PackageSearch className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">Управление товарами</h1>
          </div>
          
          <AddInventoryDialog />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            <Input
              placeholder="Поиск по артикулу или цвету..."
              className="pl-12 py-6 rounded-xl border-slate-200 text-base shadow-sm hover:shadow-md transition-shadow"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-inventory"
            />
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <Skeleton className="h-8 w-1/4 mb-4" />
                <Skeleton className="h-12 w-full mb-2" />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>
        ) : groupedItems.length === 0 ? (
          <div className="bg-white border border-slate-200 border-dashed rounded-3xl p-16 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-4">
              <PackageSearch className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-display font-semibold text-slate-700 mb-2">
              {searchQuery ? "Товары не найдены" : "Склад пуст"}
            </h3>
            <p className="text-slate-500 max-w-md mx-auto mb-6">
              {searchQuery 
                ? "Попробуйте изменить запрос"
                : "Добавьте первый товар, чтобы начать работу с системой управления запасами."
              }
            </p>
            {!searchQuery && <AddInventoryDialog />}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {groupedItems.map(([article, items]) => (
              <InventoryCard key={article} article={article} items={items} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
