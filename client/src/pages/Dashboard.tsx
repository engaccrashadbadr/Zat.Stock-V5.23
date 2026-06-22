/**
 * Dashboard Page
 * لوحة التحكم الرئيسية
 */

import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { stateManager } from '@/lib/stateManager';
import { itemsModule } from '@/lib/modules/itemsModule';
import { partiesModule } from '@/lib/modules/partiesModule';
import { financialCenterModule } from '@/lib/modules/financialCenterModule';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Dashboard() {
  const [, navigate] = useLocation();
  const [isInitialized, setIsInitialized] = useState(false);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const initApp = async () => {
      try {
        await stateManager.initialize();
        setIsInitialized(true);

        // تحديث الإحصائيات
        const summary = financialCenterModule.getFinancialSummary();
        setStats(summary);
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initApp();
  }, []);

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="mb-4 text-2xl font-bold">جاري التحميل...</div>
          <div className="text-gray-500">Loading inventory system...</div>
        </div>
      </div>
    );
  }

  const allItems = itemsModule.getAllItems();
  const allCustomers = partiesModule.getAllCustomers();
  const allSuppliers = partiesModule.getAllSuppliers();

  return (
    <div className="min-h-screen bg-gray-50 p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            نظام إدارة المخزون المتكامل
          </h1>
          <p className="text-gray-600">Integrated Inventory Management System v1.0</p>
        </div>

        {/* Quick Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  إجمالي المبيعات
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.totalSales.toLocaleString('ar-EG')} ج.م
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.totalSalesInvoices} فاتورة
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  إجمالي المشتريات
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.totalPurchases.toLocaleString('ar-EG')} ج.م
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.totalPurchaseInvoices} فاتورة
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  قيمة المخزون
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats.inventoryValue.toLocaleString('ar-EG')} ج.م
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {allItems.length} صنف
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">
                  هامش الربح
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {stats.expectedProfit.toLocaleString('ar-EG')} ج.م
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.profitMargin.toFixed(2)}%
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Items Management */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">📦</span>
                تعريف الأصناف
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">
                إدارة المنتجات والمخزون وحساب الأرصدة
              </p>
              <Button className="w-full" variant="outline" onClick={() => navigate('/items')}>
                الدخول
              </Button>
            </CardContent>
          </Card>

          {/* Parties Management */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">👥</span>
                العملاء والموردين
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">
                إدارة بيانات العملاء والموردين والأرصدة المالية
              </p>
              <Button className="w-full" variant="outline" onClick={() => navigate('/discounts')}>
                الدخول
              </Button>
            </CardContent>
          </Card>

          {/* Sales Invoice */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">📝</span>
                فاتورة مبيعات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">
                إنشاء وحفظ فواتير المبيعات
              </p>
              <Button className="w-full" variant="outline" onClick={() => navigate('/create-invoice')}>
                الدخول
              </Button>
            </CardContent>
          </Card>

          {/* Purchase Invoice */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">📥</span>
                فاتورة مشتريات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">
                إنشاء وحفظ فواتير المشتريات
              </p>
              <Button className="w-full" variant="outline">
                الدخول
              </Button>
            </CardContent>
          </Card>

          {/* Proforma */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">📋</span>
                البروفورما
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">
                إنشاء فواتير مؤقتة وتحويلها لفواتير نهائية
              </p>
              <Button className="w-full" variant="outline">
                الدخول
              </Button>
            </CardContent>
          </Card>

          {/* Financial Center */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">💰</span>
                المركز المالي
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">
                تقارير شاملة وتحليلات مالية
              </p>
              <Button className="w-full" variant="outline" onClick={() => navigate('/reports')}>
                الدخول
              </Button>
            </CardContent>
          </Card>

          {/* Account Statement */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">📊</span>
                كشف حساب
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">
                عرض حركات العملاء والموردين
              </p>
              <Button className="w-full" variant="outline">
                الدخول
              </Button>
            </CardContent>
          </Card>

          {/* Invoices Report */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">📑</span>
                استيراد/تصدير
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">
                تحميل قوالب Excel وإعادة رفع البيانات
              </p>
              <Button className="w-full" variant="outline" onClick={() => navigate('/import-export')}>
                الدخول
              </Button>
            </CardContent>
          </Card>

          {/* Vouchers */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">🎫</span>
                السندات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 text-sm">
                سندات السداد والتحصيل
              </p>
              <Button className="w-full" variant="outline">
                الدخول
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Footer Info */}
        <div className="mt-12 p-6 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-bold text-blue-900 mb-2">معلومات النظام</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-blue-800">
            <div>
              <span className="font-semibold">عدد الأصناف:</span> {allItems.length}
            </div>
            <div>
              <span className="font-semibold">عدد العملاء:</span> {allCustomers.length}
            </div>
            <div>
              <span className="font-semibold">عدد الموردين:</span> {allSuppliers.length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
