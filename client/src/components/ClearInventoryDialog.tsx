import { useClearInventory } from "@/hooks/use-inventory";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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

export function ClearInventoryDialog() {
  const clearMutation = useClearInventory();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors shadow-sm">
          <Trash2 className="w-4 h-4 mr-2" />
          Очистить склад
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="rounded-2xl border-red-100">
        <AlertDialogHeader>
          <div className="flex items-center space-x-3 text-red-600 mb-2">
            <div className="bg-red-100 p-2 rounded-full">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <AlertDialogTitle className="text-xl">Критическое действие</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-base">
            Вы уверены, что хотите полностью очистить склад? Будут удалены абсолютно <strong>все артикулы и цвета</strong>.
            Это действие невозможно будет отменить.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
          <AlertDialogAction 
            onClick={() => clearMutation.mutate()}
            className="bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-md shadow-red-600/20 font-medium"
          >
            Да, удалить все
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
