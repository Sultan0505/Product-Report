import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Edit2 } from "lucide-react";
import { useUpdateInventory } from "@/hooks/use-inventory";
import type { InventoryItem } from "@shared/schema";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const formSchema = z.object({
  quantity: z.coerce.number().min(0, "Количество не может быть отрицательным"),
});

export function EditQuantityDialog({ item }: { item: InventoryItem }) {
  const [open, setOpen] = useState(false);
  const updateMutation = useUpdateInventory();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      quantity: item.quantity,
    },
  });

  // Reset form when opened with latest data
  useEffect(() => {
    if (open) {
      form.reset({ quantity: item.quantity });
    }
  }, [open, item.quantity, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    updateMutation.mutate(
      { id: item.id, quantity: values.quantity },
      {
        onSuccess: () => setOpen(false),
      }
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50">
          <Edit2 className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[350px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Изменить количество</DialogTitle>
        </DialogHeader>
        
        <div className="bg-slate-50 p-4 rounded-xl mb-2 text-sm">
          <p className="text-slate-500">Артикул: <span className="font-semibold text-slate-800">{item.article}</span></p>
          <p className="text-slate-500">Цвет: <span className="font-semibold text-slate-800">{item.color}</span></p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Новое количество</FormLabel>
                  <FormControl>
                    <Input type="number" min="0" className="rounded-xl text-lg font-medium" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="pt-2 flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                Отмена
              </Button>
              <Button 
                type="submit" 
                disabled={updateMutation.isPending}
                className="rounded-xl bg-primary hover:bg-primary/90"
              >
                Сохранить
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
