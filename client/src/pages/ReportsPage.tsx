import { useEffect, useState } from 'react';
import { financialCenterModule } from '@/lib/modules/financialCenterModule';
import { invoicesModule } from '@/lib/modules/invoicesModule';
import { discountTiersModule } from '@/lib/modules/discountTiersModule';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ReportsPage() {
  const [summary, setSummary] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [discountStats, setDiscountStats] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = () => {
    const financialSummary = financialCenterModule.getFinancialSummary();
    setSummary(financialSummary);

    const salesInvoices = invoicesModule.getAllSalesInvoices();
    const purchaseInvoices = invoicesModule.getAllPurchaseInvoices();
    const allInvoices = [...salesInvoices, ...purchaseInvoices];
    setInvoices(allInvoices);

    const stats = discountTiersModule.getDiscountStats();
    setDiscountStats(stats);

    // Prepare chart data
    const invoicesByType = {
      sales: allInvoices.filter((i: any) => i.type === 'sales').length,
      purchase: allInvoices.filter((i: any) => i.type === 'purchase').length,
    };

    setChartData([
      { name: 'Sales', value: invoicesByType.sales },
      { name: 'Purchase', value: invoicesByType.purchase },
    ]);
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handleExportReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      summary,
      invoices,
      discountStats,
    };

    const json = JSON.stringify(reportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b'];

  return (
    <div className="min-h-screen bg-gray-50 p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
            <p className="text-gray-600">Comprehensive business analysis and insights</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handlePrintReport} className="bg-blue-600 hover:bg-blue-700">
              Print Report
            </Button>
            <Button onClick={handleExportReport} className="bg-green-600 hover:bg-green-700">
              Export JSON
            </Button>
          </div>
        </div>

        <Tabs defaultValue="summary" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="summary">Financial Summary</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="discounts">Discounts</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Financial Summary Tab */}
          <TabsContent value="summary" className="space-y-4">
            {summary && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Total Sales
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {summary.totalSales.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {summary.totalSalesInvoices} invoices
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Total Purchases
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {summary.totalPurchases.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {summary.totalPurchaseInvoices} invoices
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Inventory Value
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {summary.inventoryValue.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Current stock value
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Expected Profit
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">
                      {summary.expectedProfit.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {summary.profitMargin.toFixed(2)}% margin
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Invoices Tab */}
          <TabsContent value="invoices" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Invoice Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Invoice #</th>
                        <th className="text-left p-2">Date</th>
                        <th className="text-left p-2">Party</th>
                        <th className="text-left p-2">Type</th>
                        <th className="text-left p-2">Amount</th>
                        <th className="text-left p-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.slice(0, 10).map((invoice: any) => (
                        <tr key={invoice.id} className="border-b hover:bg-gray-50">
                          <td className="p-2">{invoice.invoiceNumber}</td>
                          <td className="p-2">{invoice.date}</td>
                          <td className="p-2">{invoice.partyName}</td>
                          <td className="p-2 capitalize">{invoice.type}</td>
                          <td className="p-2 font-semibold">
                            {invoice.total.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م
                          </td>
                          <td className="p-2">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                invoice.status === 'completed'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {invoice.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Discounts Tab */}
          <TabsContent value="discounts" className="space-y-4">
            {discountStats && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Total Tiers
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{discountStats.totalTiers}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Active Tiers
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">
                      {discountStats.activeTiers}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Item Discounts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{discountStats.itemDiscounts}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      Invoice Discounts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{discountStats.invoiceDiscounts}</div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Invoice Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Financial Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      {
                        name: 'Sales',
                        value: summary?.totalSales || 0,
                      },
                      {
                        name: 'Purchases',
                        value: summary?.totalPurchases || 0,
                      },
                      {
                        name: 'Profit',
                        value: summary?.expectedProfit || 0,
                      },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
