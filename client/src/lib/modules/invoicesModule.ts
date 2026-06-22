/**
 * Invoices Module
 * موديول الفواتير - إدارة فواتير المبيعات والمشتريات
 * 
 * المسؤوليات:
 * - إنشاء وحفظ فواتير المبيعات والمشتريات
 * - حساب الضرائب والإجماليات
 * - تحديث أرصدة الأصناف والأطراف
 */

import { stateManager, Invoice, InvoiceItem } from '../stateManager';

export class InvoicesModule {
  /**
   * الحصول على جميع فواتير المبيعات
   */
  getAllSalesInvoices(): Invoice[] {
    const state = stateManager.getState();
    return state.salesArchive;
  }

  /**
   * الحصول على جميع فواتير المشتريات
   */
  getAllPurchaseInvoices(): Invoice[] {
    const state = stateManager.getState();
    return state.purchaseArchive;
  }

  /**
   * الحصول على فاتورة واحدة
   */
  getInvoiceByNumber(invoiceNumber: string): Invoice | undefined {
    const state = stateManager.getState();

    let invoice = state.salesArchive.find((inv: Invoice) => inv.invoiceNumber === invoiceNumber);
    if (invoice) return invoice;

    invoice = state.purchaseArchive.find((inv: Invoice) => inv.invoiceNumber === invoiceNumber);
    return invoice;
  }

  /**
   * إنشاء فاتورة جديدة
   */
  createInvoice(
    partyCode: string,
    partyName: string,
    items: InvoiceItem[],
    type: 'sales' | 'purchase',
    date: string = new Date().toISOString().split('T')[0]
  ): Invoice {
    const state = stateManager.getState();

    // حساب الإجماليات
    let subtotal = 0;
    let taxAmount = 0;

    items.forEach((item: InvoiceItem) => {
      subtotal += item.total;
      if (item.hasTax) {
        taxAmount += item.total * 0.14; // 14% tax
      }
    });

    const invoiceNumber = stateManager.getNextInvoiceNumber(type);

    const invoice: Invoice = {
      id: `invoice-${Date.now()}`,
      invoiceNumber,
      date,
      partyCode,
      partyName,
      items,
      subtotal,
      tax: taxAmount,
      total: subtotal + taxAmount,
      type,
      status: 'completed',
    };

    // إضافة الفاتورة إلى الأرشيف المناسب
    if (type === 'sales') {
      state.salesArchive.push(invoice);
    } else {
      state.purchaseArchive.push(invoice);
    }

    stateManager.save();

    return invoice;
  }

  /**
   * حفظ فاتورة (إضافتها إلى الأرشيف)
   */
  saveInvoice(invoice: Invoice): void {
    const state = stateManager.getState();

    if (invoice.type === 'sales') {
      state.salesArchive.push(invoice);
    } else {
      state.purchaseArchive.push(invoice);
    }

    stateManager.save();
  }

  /**
   * حذف فاتورة
   */
  deleteInvoice(invoiceNumber: string): void {
    const state = stateManager.getState();

    let index = state.salesArchive.findIndex((inv: Invoice) => inv.invoiceNumber === invoiceNumber);
    if (index !== -1) {
      state.salesArchive.splice(index, 1);
      stateManager.save();
      return;
    }

    index = state.purchaseArchive.findIndex((inv: Invoice) => inv.invoiceNumber === invoiceNumber);
    if (index !== -1) {
      state.purchaseArchive.splice(index, 1);
      stateManager.save();
      return;
    }

    throw new Error(`Invoice ${invoiceNumber} not found`);
  }

  /**
   * حساب الضريبة على فاتورة
   * الضريبة = 14% من الإجمالي للأصناف المختارة
   */
  calculateTax(items: InvoiceItem[]): number {
    let tax = 0;

    items.forEach((item: InvoiceItem) => {
      if (item.hasTax) {
        tax += item.total * 0.14;
      }
    });

    return tax;
  }

  /**
   * حساب الإجمالي النهائي للفاتورة
   */
  calculateTotal(items: InvoiceItem[]): number {
    let subtotal = 0;

    items.forEach((item: InvoiceItem) => {
      subtotal += item.total;
    });

    const tax = this.calculateTax(items);
    return subtotal + tax;
  }

  /**
   * البحث عن فواتير
   */
  searchInvoices(query: string, type?: 'sales' | 'purchase'): Invoice[] {
    let invoices: Invoice[] = [];

    if (type === 'sales' || !type) {
      invoices = invoices.concat(this.getAllSalesInvoices());
    }

    if (type === 'purchase' || !type) {
      invoices = invoices.concat(this.getAllPurchaseInvoices());
    }

    const lowerQuery = query.toLowerCase();

    return invoices.filter(
      (invoice: Invoice) =>
        invoice.invoiceNumber.toLowerCase().includes(lowerQuery) ||
        invoice.partyName.toLowerCase().includes(lowerQuery) ||
        invoice.partyCode.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * الحصول على فواتير طرف معين
   */
  getPartyInvoices(partyCode: string, type?: 'sales' | 'purchase'): Invoice[] {
    let invoices: Invoice[] = [];

    if (type === 'sales' || !type) {
      invoices = invoices.concat(
        this.getAllSalesInvoices().filter((inv: Invoice) => inv.partyCode === partyCode)
      );
    }

    if (type === 'purchase' || !type) {
      invoices = invoices.concat(
        this.getAllPurchaseInvoices().filter((inv: Invoice) => inv.partyCode === partyCode)
      );
    }

    return invoices;
  }

  /**
   * حساب إجمالي المبيعات
   */
  calculateTotalSales(): number {
    const state = stateManager.getState();
    let total = 0;

    state.salesArchive.forEach((invoice: Invoice) => {
      total += invoice.total;
    });

    return total;
  }

  /**
   * حساب إجمالي المشتريات
   */
  calculateTotalPurchases(): number {
    const state = stateManager.getState();
    let total = 0;

    state.purchaseArchive.forEach((invoice: Invoice) => {
      total += invoice.total;
    });

    return total;
  }

  /**
   * الحصول على إحصائيات الفواتير
   */
  getInvoiceStats(): {
    totalSales: number;
    totalPurchases: number;
    totalSalesInvoices: number;
    totalPurchaseInvoices: number;
    totalTax: number;
  } {
    const state = stateManager.getState();

    let totalSales = 0;
    let totalPurchases = 0;
    let totalTax = 0;

    state.salesArchive.forEach((invoice: Invoice) => {
      totalSales += invoice.total;
      totalTax += invoice.tax;
    });

    state.purchaseArchive.forEach((invoice: Invoice) => {
      totalPurchases += invoice.total;
      totalTax += invoice.tax;
    });

    return {
      totalSales,
      totalPurchases,
      totalSalesInvoices: state.salesArchive.length,
      totalPurchaseInvoices: state.purchaseArchive.length,
      totalTax,
    };
  }
}

// إنشاء نسخة واحدة من موديول الفواتير
export const invoicesModule = new InvoicesModule();
