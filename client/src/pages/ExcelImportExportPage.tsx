import { useState } from 'react';
import { excelImportExportModule } from '@/lib/modules/excelImportExportModule';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function ExcelImportExportPage() {
  const [selectedModule, setSelectedModule] = useState<string>('');
  const [isImporting, setIsImporting] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [showApprovalDialog, setShowApprovalDialog] = useState(false);

  const modules = [
    { id: 'items', label: 'Items', icon: '📦' },
    { id: 'customers', label: 'Customers', icon: '👥' },
    { id: 'suppliers', label: 'Suppliers', icon: '🏭' },
    { id: 'invoices', label: 'Invoices', icon: '📝' },
  ];

  const handleExportTemplate = () => {
    try {
      let data: any[] = [];
      let filename = '';

      switch (selectedModule) {
        case 'items':
          data = excelImportExportModule.exportItemsTemplate();
          filename = 'items_template.json';
          break;
        case 'customers':
          data = excelImportExportModule.exportCustomersTemplate();
          filename = 'customers_template.json';
          break;
        case 'suppliers':
          data = excelImportExportModule.exportSuppliersTemplate();
          filename = 'suppliers_template.json';
          break;
        case 'invoices':
          data = excelImportExportModule.exportInvoicesTemplate();
          filename = 'invoices_template.json';
          break;
      }

      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting template:', error);
    }
  };

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        let result: any = null;

        switch (selectedModule) {
          case 'items':
            result = excelImportExportModule.validateItemsData(data);
            break;
          case 'customers':
            result = excelImportExportModule.validatePartiesData(data, 'customer');
            break;
          case 'suppliers':
            result = excelImportExportModule.validatePartiesData(data, 'supplier');
            break;
          case 'invoices':
            result = excelImportExportModule.validateInvoicesData(data);
            break;
        }

        setValidationResult(result);
        if (result.isValid || result.warnings.length > 0) {
          setShowApprovalDialog(true);
        }
      } catch (error) {
        console.error('Error parsing file:', error);
        alert('Error parsing file. Make sure it is valid JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleApproveImport = () => {
    try {
      let result: any = null;

      switch (selectedModule) {
        case 'items':
          result = excelImportExportModule.importItems(validationResult.data, true);
          break;
        case 'customers':
          result = excelImportExportModule.importParties(validationResult.data, 'customer', true);
          break;
        case 'suppliers':
          result = excelImportExportModule.importParties(validationResult.data, 'supplier', true);
          break;
      }

      if (result?.success) {
        alert(`Success: ${result.message}`);
        setShowApprovalDialog(false);
        setValidationResult(null);
      }
    } catch (error) {
      console.error('Error importing data:', error);
      alert('Error importing data');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Excel Import/Export</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {modules.map((module) => (
            <Card
              key={module.id}
              className={`cursor-pointer transition-all ${
                selectedModule === module.id ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => setSelectedModule(module.id)}
            >
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-2">{module.icon}</div>
                <div className="font-semibold">{module.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {selectedModule && (
          <Card>
            <CardHeader>
              <CardTitle>
                {modules.find((m) => m.id === selectedModule)?.label} Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Button onClick={handleExportTemplate} className="bg-green-600 hover:bg-green-700">
                  Download Template
                </Button>
                <label className="cursor-pointer">
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    Upload File
                  </Button>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </label>
              </div>

              {validationResult && (
                <div className="space-y-4">
                  {validationResult.errors.length > 0 && (
                    <Alert className="bg-red-50 border-red-200">
                      <AlertDescription className="text-red-800">
                        <strong>Errors:</strong>
                        <ul className="mt-2 space-y-1">
                          {validationResult.errors.map((error: string, i: number) => (
                            <li key={i}>- {error}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  {validationResult.warnings.length > 0 && (
                    <Alert className="bg-yellow-50 border-yellow-200">
                      <AlertDescription className="text-yellow-800">
                        <strong>Warnings:</strong>
                        <ul className="mt-2 space-y-1">
                          {validationResult.warnings.map((warning: string, i: number) => (
                            <li key={i}>- {warning}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  {validationResult.isValid && (
                    <Alert className="bg-green-50 border-green-200">
                      <AlertDescription className="text-green-800">
                        Data validation successful! Ready to import {validationResult.data.length}{' '}
                        records.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Approve Import</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p>
                Are you sure you want to import {validationResult?.data?.length} records? This
                action cannot be undone.
              </p>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowApprovalDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleApproveImport} className="bg-blue-600">
                  Approve Import
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
