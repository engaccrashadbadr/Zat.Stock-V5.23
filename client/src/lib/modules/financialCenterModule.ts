/**
 * Financial Center Module
 * موديول المركز المالي - تقارير وتحليلات شاملة
 * 
 * المسؤوليات:
 * - حساب إجمالي المبيعات والمشتريات
 * - حساب قيمة المخزون
 * - حساب هامش الربح
 * - إحصائيات شاملة للنظام
 */

import { stateManager } from '../stateManager';
import { itemsModule } from './itemsModule';
import { invoicesModule } from './invoicesModule';
import { vouchersModule } from './vouchersModule';
import { proformaModule } from './proformaModule';

export class FinancialCenterModule {
  /**
   * حساب إجمالي المبيعات
   */
  getTotalSales(): number {
    return invoicesModule.calculateTotalSales();
  }

  /**
   * حساب إجمالي المشتريات
   */
  getTotalPurchases(): number {
    return invoicesModule.calculateTotalPurchases();
  }

  /**
   * حساب قيمة المخزون بسعر التكلفة
   */
  getInventoryValue(): number {
    return itemsModule.calculateInventoryValue();
  }

  /**
   * حساب هامش الربح المتوقع
   * هامش الربح = إجمالي المبيعات - إجمالي المشتريات
   */
  getExpectedProfit(): number {
    return this.getTotalSales() - this.getTotalPurchases();
  }

  /**
   * حساب نسبة الربح
   * نسبة الربح = (هامش الربح / إجمالي المشتريات) × 100
   */
  getProfitMargin(): number {
    const purchases = this.getTotalPurchases();
    if (purchases === 0) return 0;

    const profit = this.getExpectedProfit();
    return (profit / purchases) * 100;
  }

  /**
   * الحصول على ملخص شامل للمركز المالي
   */
  getFinancialSummary(): {
    totalSales: number;
    totalPurchases: number;
    inventoryValue: number;
    expectedProfit: number;
    profitMargin: number;
    totalSalesInvoices: number;
    totalPurchaseInvoices: number;
    totalPayments: number;
    totalCollections: number;
    pendingProformas: number;
    pendingProformasValue: number;
  } {
    const invoiceStats = invoicesModule.getInvoiceStats();
    const voucherStats = vouchersModule.getVoucherStats();
    const proformaStats = proformaModule.getProformaStats();

    return {
      totalSales: this.getTotalSales(),
      totalPurchases: this.getTotalPurchases(),
      inventoryValue: this.getInventoryValue(),
      expectedProfit: this.getExpectedProfit(),
      profitMargin: this.getProfitMargin(),
      totalSalesInvoices: invoiceStats.totalSalesInvoices,
      totalPurchaseInvoices: invoiceStats.totalPurchaseInvoices,
      totalPayments: voucherStats.totalPayments,
      totalCollections: voucherStats.totalCollections,
      pendingProformas: proformaStats.pendingProformas,
      pendingProformasValue: proformaStats.pendingValue,
    };
  }

  /**
   * الحصول على أعلى الأصناف مبيعاً
   */
  getTopSellingItems(limit: number = 10): any[] {
    const state = stateManager.getState();
    const itemSales: { [key: string]: number } = {};

    // حساب كمية المبيعات لكل صنف
    state.salesArchive.forEach((invoice: any) => {
      invoice.items.forEach((item: any) => {
        if (!itemSales[item.itemCode]) {
          itemSales[item.itemCode] = 0;
        }
        itemSales[item.itemCode] += item.quantity;
      });
    });

    // تحويل إلى مصفوفة وترتيب
    const sorted = Object.entries(itemSales)
      .map(([code, quantity]: any) => {
        const item = itemsModule.getItemByCode(code);
        return {
          code,
          name: item?.name || 'Unknown',
          quantity,
          totalValue: quantity * (item?.salePrice || 0),
        };
      })
      .sort((a: any, b: any) => b.quantity - a.quantity)
      .slice(0, limit);

    return sorted;
  }

  /**
   * الحصول على أعلى العملاء بالمبيعات
   */
  getTopCustomers(limit: number = 10): any[] {
    const state = stateManager.getState();
    const customerSales: { [key: string]: number } = {};

    // حساب إجمالي المبيعات لكل عميل
    state.salesArchive.forEach((invoice: any) => {
      if (!customerSales[invoice.partyCode]) {
        customerSales[invoice.partyCode] = 0;
      }
      customerSales[invoice.partyCode] += invoice.total;
    });

    // تحويل إلى مصفوفة وترتيب
    const sorted = Object.entries(customerSales)
      .map(([code, total]: any) => {
        const customer = state.customers.find((c: any) => c.code === code);
        return {
          code,
          name: customer?.name || 'Unknown',
          totalSales: total,
          invoicesCount: state.salesArchive.filter((inv: any) => inv.partyCode === code).length,
        };
      })
      .sort((a: any, b: any) => b.totalSales - a.totalSales)
      .slice(0, limit);

    return sorted;
  }

  /**
   * الحصول على أعلى الموردين بالمشتريات
   */
  getTopSuppliers(limit: number = 10): any[] {
    const state = stateManager.getState();
    const supplierPurchases: { [key: string]: number } = {};

    // حساب إجمالي المشتريات من كل مورد
    state.purchaseArchive.forEach((invoice: any) => {
      if (!supplierPurchases[invoice.partyCode]) {
        supplierPurchases[invoice.partyCode] = 0;
      }
      supplierPurchases[invoice.partyCode] += invoice.total;
    });

    // تحويل إلى مصفوفة وترتيب
    const sorted = Object.entries(supplierPurchases)
      .map(([code, total]: any) => {
        const supplier = state.suppliers.find((s: any) => s.code === code);
        return {
          code,
          name: supplier?.name || 'Unknown',
          totalPurchases: total,
          invoicesCount: state.purchaseArchive.filter((inv: any) => inv.partyCode === code).length,
        };
      })
      .sort((a: any, b: any) => b.totalPurchases - a.totalPurchases)
      .slice(0, limit);

    return sorted;
  }

  /**
   * حساب إجمالي الضرائب المحصلة
   */
  getTotalTaxes(): number {
    const invoiceStats = invoicesModule.getInvoiceStats();
    return invoiceStats.totalTax;
  }

  /**
   * الحصول على إحصائيات حسب الفترة الزمنية
   */
  getStatsByPeriod(startDate: string, endDate: string): {
    totalSales: number;
    totalPurchases: number;
    totalInvoices: number;
    totalTax: number;
  } {
    const state = stateManager.getState();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    let totalSales = 0;
    let totalPurchases = 0;
    let totalInvoices = 0;
    let totalTax = 0;

    state.salesArchive.forEach((invoice: any) => {
      const invoiceDate = new Date(invoice.date).getTime();
      if (invoiceDate >= start && invoiceDate <= end) {
        totalSales += invoice.total;
        totalTax += invoice.tax;
        totalInvoices++;
      }
    });

    state.purchaseArchive.forEach((invoice: any) => {
      const invoiceDate = new Date(invoice.date).getTime();
      if (invoiceDate >= start && invoiceDate <= end) {
        totalPurchases += invoice.total;
        totalTax += invoice.tax;
        totalInvoices++;
      }
    });

    return {
      totalSales,
      totalPurchases,
      totalInvoices,
      totalTax,
    };
  }

  /**
   * الحصول على توزيع المبيعات حسب الأصناف
   */
  getSalesDistribution(): any[] {
    const state = stateManager.getState();
    const distribution: { [key: string]: number } = {};

    state.salesArchive.forEach((invoice: any) => {
      invoice.items.forEach((item: any) => {
        if (!distribution[item.itemCode]) {
          distribution[item.itemCode] = 0;
        }
        distribution[item.itemCode] += item.total;
      });
    });

    return Object.entries(distribution)
      .map(([code, value]: any) => {
        const item = itemsModule.getItemByCode(code);
        return {
          code,
          name: item?.name || 'Unknown',
          value,
          percentage: 0, // سيتم حسابه بناءً على الإجمالي
        };
      })
      .sort((a: any, b: any) => b.value - a.value);
  }
}

// إنشاء نسخة واحدة من موديول المركز المالي
export const financialCenterModule = new FinancialCenterModule();
