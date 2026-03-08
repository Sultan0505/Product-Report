import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Download, Loader2 } from "lucide-react";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function ReportActions() {
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);

  const handlePreview = () => {
    // Open the PDF endpoint in a new tab
    window.open(api.reports.pdf.path, "_blank");
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const res = await fetch(api.reports.pdf.path, { credentials: "include" });
      
      if (!res.ok) {
        throw new Error("Не удалось сгенерировать PDF");
      }
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      // Provide a nice filename with current date
      const date = new Date().toISOString().split('T')[0];
      a.download = `Отчет_Склад_${date}.pdf`;
      
      document.body.appendChild(a);
      a.click();
      
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Успешно",
        description: "PDF отчет скачан",
      });
    } catch (error) {
      toast({
        title: "Ошибка",
        description: error instanceof Error ? error.message : "Произошла неизвестная ошибка",
        variant: "destructive"
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <Button 
        variant="outline" 
        onClick={handlePreview}
        className="bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-sm"
      >
        <FileText className="w-4 h-4 mr-2 text-indigo-500" />
        Предпросмотр PDF
      </Button>
      
      <Button 
        onClick={handleDownload}
        disabled={isDownloading}
        className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all"
      >
        {isDownloading ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Download className="w-4 h-4 mr-2" />
        )}
        Скачать PDF
      </Button>
    </div>
  );
}
