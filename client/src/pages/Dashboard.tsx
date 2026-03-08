import { useMemo } from "react";
import { useInventory } from "@/hooks/use-inventory";
import { InventoryCard } from "@/components/InventoryCard";
import { AddInventoryDialog } from "@/components/AddInventoryDialog";
import { ClearInventoryDialog } from "@/components/ClearInventoryDialog";
import { ReportActions } from "@/components/ReportActions";
import { AlertCircle, PackageSearch, Layers, TrendingDown, RefreshCcw } from "lucide-react";
import type { InventoryItem } from "@shared/schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

function groupInventoryByArticle(items: InventoryItem[]) {
  const groups: Record<string, InventoryItem[]> = {};
  items.forEach(item => {
    if (!groups[item.article]) {
      groups[item.article] = [];
    }
    groups[item.article].push(item);
  });
  
  // Sort articles alphabetically
  return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));
}

export function Dashboard() {
  const { data: inventory, isLoading, isError, error, refetch } = useInventory();

  const { groupedItems, stats } = useMemo(() => {
    if (!inventory) return { groupedItems: [], stats: { totalItems: 0, totalQty: 0, needsOrder: 0 } };
    
    const groups = groupInventoryByArticle(inventory);
    
    const totalQty = inventory.reduce((sum, item) => sum + item.quantity, 0);
    const needsOrder = inventory.filter(i => i.quantity <= 6).length;
    
    return {
      groupedItems: groups,
      stats: {
        totalItems: groups.length,
        totalQty,
        needsOrder
      }
    };
  }, [inventory]);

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
            <h1 className="text-2xl font-display font-bold text-slate-900 tracking-tight">Система склада</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <ReportActions />
            <AddInventoryDialog />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-slate-900">
              <Layers className="w-24 h-24" />
            </div>
            <p className="text-sm font-medium text-slate-500 mb-1">Всего артикулов</p>
            <h3 className="text-4xl font-display font-bold text-slate-800">
              {isLoading ? <Skeleton className="h-10 w-20 mt-1" /> : stats.totalItems}
            </h3>
          </div>
          
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-indigo-900">
              <PackageSearch className="w-24 h-24" />
            </div>
            <p className="text-sm font-medium text-slate-500 mb-1">Всего единиц товара</p>
            <h3 className="text-4xl font-display font-bold text-indigo-600">
              {isLoading ? <Skeleton className="h-10 w-24 mt-1" /> : stats.totalQty}
            </h3>
          </div>

          <div className={`p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow relative overflow-hidden ${stats.needsOrder > 0 ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'}`}>
            <div className={`absolute top-0 right-0 p-4 opacity-10 ${stats.needsOrder > 0 ? 'text-amber-900' : 'text-slate-900'}`}>
              <TrendingDown className="w-24 h-24" />
            </div>
            <p className={`text-sm font-medium mb-1 ${stats.needsOrder > 0 ? 'text-amber-700' : 'text-slate-500'}`}>
              Требуют дозаказа (≤ 6)
            </p>
            <h3 className={`text-4xl font-display font-bold ${stats.needsOrder > 0 ? 'text-amber-600' : 'text-slate-800'}`}>
              {isLoading ? <Skeleton className="h-10 w-16 mt-1" /> : stats.needsOrder}
            </h3>
          </div>
        </section>

        {/* Content Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
            <TabsList className="bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
              <TabsTrigger value="all" className="rounded-lg px-6 font-medium data-[state=active]:bg-slate-100 data-[state=active]:text-indigo-700 data-[state=active]:shadow-sm">
                Сводка (Все товары)
              </TabsTrigger>
              <TabsTrigger value="needs-order" className="rounded-lg px-6 font-medium data-[state=active]:bg-amber-100 data-[state=active]:text-amber-800 data-[state=active]:shadow-sm">
                Дозаказ
                {stats.needsOrder > 0 && (
                  <span className="ml-2 bg-amber-500 text-white text-xs py-0.5 px-2 rounded-full">
                    {stats.needsOrder}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
            
            <ClearInventoryDialog />
          </div>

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
          ) : (
            <>
              {/* ALL ITEMS TAB */}
              <TabsContent value="all" className="mt-0 outline-none">
                {groupedItems.length === 0 ? (
                  <div className="bg-white border border-slate-200 border-dashed rounded-3xl p-16 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-4">
                      <PackageSearch className="w-10 h-10" />
                    </div>
                    <h3 className="text-xl font-display font-semibold text-slate-700 mb-2">Склад пуст</h3>
                    <p className="text-slate-500 max-w-md mx-auto mb-6">
                      Добавьте первый товар, чтобы начать работу с системой управления запасами.
                    </p>
                    <AddInventoryDialog />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6">
                    {groupedItems.map(([article, items]) => (
                      <InventoryCard key={article} article={article} items={items} />
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* NEEDS ORDER TAB */}
              <TabsContent value="needs-order" className="mt-0 outline-none">
                {stats.needsOrder === 0 ? (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-16 flex flex-col items-center justify-center text-center shadow-sm">
                    <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-4">
                      <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-display font-semibold text-emerald-800 mb-2">Всё в порядке!</h3>
                    <p className="text-emerald-600 max-w-md mx-auto">
                      На данный момент нет товаров, требующих дозаказа. Все запасы превышают минимальный порог.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6">
                    {groupedItems.map(([article, items]) => {
                      const needsOrderItems = items.filter(i => i.quantity <= 6);
                      if (needsOrderItems.length === 0) return null;
                      return (
                        <InventoryCard key={article} article={article} items={needsOrderItems} />
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            </>
          )}
        </Tabs>
      </main>
    </div>
  );
}
