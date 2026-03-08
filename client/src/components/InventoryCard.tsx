import { useUpdateInventory, useDeleteInventory, useDeleteArticle } from "@/hooks/use-inventory";
import type { InventoryItem } from "@shared/schema";
import { AlertCircle, Trash2, PlusCircle, Package } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EditQuantityDialog } from "./EditQuantityDialog";
import { AddInventoryDialog } from "./AddInventoryDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface InventoryCardProps {
  article: string;
  items: InventoryItem[];
}

export function InventoryCard({ article, items }: InventoryCardProps) {
  const updateMutation = useUpdateInventory();
  const deleteMutation = useDeleteInventory();
  const deleteArticleMutation = useDeleteArticle();

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const needsOrderCount = items.filter(item => item.quantity <= 6).length;

  const handleAddSix = (id: number, currentQty: number) => {
    updateMutation.mutate({ id, quantity: currentQty + 6 });
  };

  const handleDeleteItem = (id: number) => {
    deleteMutation.mutate(id);
  };

  const handleDeleteArticle = () => {
    deleteArticleMutation.mutate(article);
  };

  return (
    <Card className="rounded-2xl border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden bg-white group">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-4 px-5 flex flex-row items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-xl font-display text-slate-800">{article}</CardTitle>
            <div className="flex items-center text-xs text-slate-500 mt-1 space-x-2">
              <span>Цветов: {items.length}</span>
              <span>•</span>
              <span className="font-medium text-slate-700">Всего шт: {totalQuantity}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {needsOrderCount > 0 && (
            <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200 hidden sm:flex">
              <AlertCircle className="w-3 h-3 mr-1" />
              Дозаказ: {needsOrderCount}
            </Badge>
          )}

          <AddInventoryDialog 
            prefilledArticle={article}
            triggerButtonSize="sm"
            triggerVariant="ghost"
          />

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Удалить артикул {article}?</AlertDialogTitle>
                <AlertDialogDescription>
                  Это действие удалит артикул и все связанные с ним цвета. Отменить это действие будет невозможно.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteArticle} className="bg-red-600 hover:bg-red-700 rounded-xl">Удалить</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-white border-b border-slate-100 text-slate-400">
              <tr>
                <th className="px-5 py-3 font-medium">Цвет</th>
                <th className="px-5 py-3 font-medium text-center">Кол-во</th>
                <th className="px-5 py-3 font-medium text-center">Статус</th>
                <th className="px-5 py-3 font-medium text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {items.map((item) => {
                const needsOrder = item.quantity <= 6;
                return (
                  <tr key={item.id} className={`hover:bg-slate-50/50 transition-colors ${needsOrder ? 'bg-amber-50/10' : ''}`}>
                    <td className="px-5 py-3 font-medium text-slate-700">
                      {item.color}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span className={`inline-flex items-center justify-center w-12 h-8 rounded-lg font-display font-semibold text-base ${
                        needsOrder ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {item.quantity}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-center">
                      {needsOrder ? (
                        <div className="flex items-center justify-center text-amber-600 font-medium text-xs">
                          <AlertCircle className="w-4 h-4 mr-1.5" />
                          Дозаказ
                        </div>
                      ) : (
                        <span className="text-emerald-500 font-medium text-xs">В норме</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end space-x-1">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleAddSix(item.id, item.quantity)}
                              className="h-8 px-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-medium"
                              disabled={updateMutation.isPending}
                            >
                              <PlusCircle className="w-4 h-4 mr-1" />
                              6
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Быстро добавить 6 шт.</TooltipContent>
                        </Tooltip>

                        <EditQuantityDialog item={item} />
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-2xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Удалить цвет?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Вы уверены, что хотите удалить цвет "{item.color}" из артикула {item.article}?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteItem(item.id)} className="bg-red-600 hover:bg-red-700 rounded-xl">Удалить</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
