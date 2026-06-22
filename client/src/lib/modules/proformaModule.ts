/**
 * Proforma Module
 * موديول البروفورما - إدارة الفواتير المؤقتة
 * 
 * المسؤوليات:
 * - إنشاء وحفظ فواتير مؤقتة (بروفورما)
 * - تحويل البروفورما إلى فاتورة نهائية
 * - إدارة حالة البروفورما (معلق/مكتمل)
 */

import { stateManager, Proforma, InvoiceItem, Invoice } from '../stateManager';
import { invoicesModule } from './invoicesModule';

export class ProformaModule {
  /**
   * الحصول على جميع البروفورما
   */
  getAllProformas(): Proforma[] {
    const state = stateManager.getState();
    return state.proformas;
  }

  /**
   * الحصول على البروفورما المعلقة فقط
   */
  getPendingProformas(): Proforma[] {
    const state = stateManager.getState();
    return state.proformas.filter((p: Proforma) => p.status === 'pending');
  }

  /**
   * الحصول على بروفورما واحدة
   */
  getProformaByNumber(proformaNumber: string): Proforma | undefined {
    const state = stateManager.getState();
    return state.proformas.find((p: Proforma) => p.proformaNumber === proformaNumber);
  }

  /**
   * إنشاء بروفورما جديدة
   */
  createProforma(
    partyCode: string,
    partyName: string,
    items: InvoiceItem[],
    type: 'sales' | 'purchase',
    date: string = new Date().toISOString().split('T')[0]
  ): Proforma {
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

    const proformaNumber = stateManager.getNextInvoiceNumber('proforma');

    const proforma: Proforma = {
      id: `proforma-${Date.now()}`,
      proformaNumber,
      date,
      partyCode,
      partyName,
      items,
      subtotal,
      tax: taxAmount,
      total: subtotal + taxAmount,
      type,
      status: 'pending',
    };

    state.proformas.push(proforma);
    stateManager.save();

    return proforma;
  }

  /**
   * تحديث بروفورما
   */
  updateProforma(proformaNumber: string, updates: Partial<Proforma>): Proforma {
    const state = stateManager.getState();
    const proforma = state.proformas.find((p: Proforma) => p.proformaNumber === proformaNumber);

    if (!proforma) {
      throw new Error(`Proforma ${proformaNumber} not found`);
    }

    Object.assign(proforma, updates);
    stateManager.save();

    return proforma;
  }

  /**
   * تحويل بروفورما إلى فاتورة نهائية
   */
  convertToInvoice(proformaNumber: string): Invoice {
    const state = stateManager.getState();
    const proforma = state.proformas.find((p: Proforma) => p.proformaNumber === proformaNumber);

    if (!proforma) {
      throw new Error(`Proforma ${proformaNumber} not found`);
    }

    if (proforma.status === 'completed') {
      throw new Error(`Proforma ${proformaNumber} is already completed`);
    }

    // إنشاء فاتورة من البروفورما
    const invoice: Invoice = {
      id: `invoice-${Date.now()}`,
      invoiceNumber: stateManager.getNextInvoiceNumber(proforma.type),
      date: proforma.date,
      partyCode: proforma.partyCode,
      partyName: proforma.partyName,
      items: proforma.items,
      subtotal: proforma.subtotal,
      tax: proforma.tax,
      total: proforma.total,
      type: proforma.type,
      status: 'completed',
    };

    // إضافة الفاتورة إلى الأرشيف
    invoicesModule.saveInvoice(invoice);

    // تحديث حالة البروفورما
    proforma.status = 'completed';
    stateManager.save();

    return invoice;
  }

  /**
   * حذف بروفورما
   */
  deleteProforma(proformaNumber: string): void {
    const state = stateManager.getState();
    const index = state.proformas.findIndex((p: Proforma) => p.proformaNumber === proformaNumber);

    if (index === -1) {
      throw new Error(`Proforma ${proformaNumber} not found`);
    }

    state.proformas.splice(index, 1);
    stateManager.save();
  }

  /**
   * البحث عن بروفورما
   */
  searchProformas(query: string): Proforma[] {
    const state = stateManager.getState();
    const lowerQuery = query.toLowerCase();

    return state.proformas.filter(
      (proforma: Proforma) =>
        proforma.proformaNumber.toLowerCase().includes(lowerQuery) ||
        proforma.partyName.toLowerCase().includes(lowerQuery) ||
        proforma.partyCode.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * حساب إجمالي قيمة البروفورما المعلقة
   */
  calculatePendingProformasValue(): number {
    let total = 0;
    this.getPendingProformas().forEach((proforma: Proforma) => {
      total += proforma.total;
    });
    return total;
  }

  /**
   * الحصول على إحصائيات البروفورما
   */
  getProformaStats(): {
    totalProformas: number;
    pendingProformas: number;
    completedProformas: number;
    pendingValue: number;
  } {
    const state = stateManager.getState();
    const pending = state.proformas.filter((p: Proforma) => p.status === 'pending');
    const completed = state.proformas.filter((p: Proforma) => p.status === 'completed');

    let pendingValue = 0;
    pending.forEach((p: Proforma) => {
      pendingValue += p.total;
    });

    return {
      totalProformas: state.proformas.length,
      pendingProformas: pending.length,
      completedProformas: completed.length,
      pendingValue,
    };
  }
}

// إنشاء نسخة واحدة من موديول البروفورما
export const proformaModule = new ProformaModule();
