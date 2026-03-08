import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus } from "lucide-react";
import { api } from "@shared/routes";
import { useCreateInventory } from "@/hooks/use-inventory";

import {
  Dialog,
  DialogContent,
  DialogDescription,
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

const formSchema = api.inventory.create.input.extend({
  quantity: z.coerce.number().min(0, "Количество не может быть отрицательным"),
});

type FormValues = z.infer<typeof formSchema>;

interface AddInventoryDialogProps {
  prefilledArticle?: string;
  triggerButtonSize?: "sm" | "default" | "lg";
  triggerVariant?: "default" | "outline" | "ghost";
}

export function AddInventoryDialog({ 
  prefilledArticle,
  triggerButtonSize = "default",
  triggerVariant = "default"
}: AddInventoryDialogProps = {}) {
  const [open, setOpen] = useState(false);
  const createMutation = useCreateInventory();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      article: prefilledArticle || "",
      color: "",
      quantity: 0,
    },
  });

  function onSubmit(values: FormValues) {
    createMutation.mutate(values, {
      onSuccess: () => {
        form.reset();
        setOpen(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          size={triggerButtonSize}
          variant={triggerVariant}
          className={triggerVariant === "default" ? "bg-primary hover:bg-primary/90 text-white font-medium shadow-md shadow-primary/20" : ""}
        >
          <Plus className="w-4 h-4 mr-2" />
          {prefilledArticle ? "Добавить цвет" : "Добавить товар"}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {prefilledArticle ? `Добавить цвет к ${prefilledArticle}` : "Новый товар"}
          </DialogTitle>
          <DialogDescription>
            {prefilledArticle 
              ? "Добавьте новый цвет к существующему артикулу."
              : "Добавьте новый артикул и цвет в систему склада."
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            {!prefilledArticle && (
              <FormField
                control={form.control}
                name="article"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Артикул</FormLabel>
                    <FormControl>
                      <Input placeholder="Например: ART-12345" className="rounded-xl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {prefilledArticle && (
              <div className="bg-slate-100 p-3 rounded-xl text-sm font-medium text-slate-700">
                Артикул: <span className="font-bold text-slate-900">{prefilledArticle}</span>
              </div>
            )}
            
            <div className={prefilledArticle ? "space-y-4" : "grid grid-cols-2 gap-4"}>
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Цвет</FormLabel>
                    <FormControl>
                      <Input placeholder="Черный" className="rounded-xl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Количество</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" className="rounded-xl" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="pt-4 flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                Отмена
              </Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending}
                className="rounded-xl bg-gradient-to-r from-primary to-blue-600 shadow-md"
              >
                {createMutation.isPending ? "Сохранение..." : "Сохранить"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
