/**
 * Parties Module
 * موديول الأطراف - إدارة العملاء والموردين
 * 
 * المسؤوليات:
 * - إدارة بيانات العملاء والموردين
 * - حساب الأرصدة المالية
 * - تحديث الأرصدة تلقائياً بناءً على الفواتير والسندات
 */

import { stateManager, Party } from '../stateManager';

export class PartiesModule {
  /**
   * الحصول على جميع العملاء
   */
  getAllCustomers(): Party[] {
    const state = stateManager.getState();
    return state.customers.map((customer: Party) => ({
      ...customer,
      currentBalance: this.calculateBalance(customer.code, 'customer'),
    } as any));
  }

  /**
   * الحصول على جميع الموردين
   */
  getAllSuppliers(): Party[] {
    const state = stateManager.getState();
    return state.suppliers.map((supplier: Party) => ({
      ...supplier,
      currentBalance: this.calculateBalance(supplier.code, 'supplier'),
    } as any));
  }

  /**
   * الحصول على جميع الأطراف (عملاء وموردين)
   */
  getAllParties(): Party[] {
    return [...this.getAllCustomers(), ...this.getAllSuppliers()];
  }

  /**
   * الحصول على طرف واحد بناءً على الكود
   */
  getPartyByCode(code: string): Party | undefined {
    const state = stateManager.getState();
    let party = state.customers.find((c: Party) => c.code === code);

    if (!party) {
      party = state.suppliers.find((s: Party) => s.code === code);
    }

    if (!party) return undefined;

    return {
      ...party,
      currentBalance: this.calculateBalance(party.code, party.type),
    } as any;
  }

  /**
   * إضافة عميل جديد
   */
  addCustomer(customer: Omit<Party, 'id' | 'type'>): Party {
    const state = stateManager.getState();

    const newCustomer: Party = {
      ...customer,
      type: 'customer',
      id: `customer-${Date.now()}`,
    };

    state.customers.push(newCustomer);
    stateManager.save();

    return {
      ...newCustomer,
      currentBalance: this.calculateBalance(newCustomer.code, 'customer'),
    } as any;
  }

  /**
   * إضافة مورد جديد
   */
  addSupplier(supplier: Omit<Party, 'id' | 'type'>): Party {
    const state = stateManager.getState();

    const newSupplier: Party = {
      ...supplier,
      type: 'supplier',
      id: `supplier-${Date.now()}`,
    };

    state.suppliers.push(newSupplier);
    stateManager.save();

    return {
      ...newSupplier,
      currentBalance: this.calculateBalance(newSupplier.code, 'supplier'),
    } as any;
  }

  /**
   * تحديث بيانات طرف
   */
  updateParty(code: string, updates: Partial<Party>): Party {
    const state = stateManager.getState();
    let party = state.customers.find((c: Party) => c.code === code);
    let isCustomer = true;

    if (!party) {
      party = state.suppliers.find((s: Party) => s.code === code);
      isCustomer = false;
    }

    if (!party) {
      throw new Error(`Party with code ${code} not found`);
    }

    Object.assign(party, updates);
    stateManager.save();

    return {
      ...party,
      currentBalance: this.calculateBalance(party.code, party.type),
    } as any;
  }

  /**
   * حذف طرف
   */
  deleteParty(code: string): void {
    const state = stateManager.getState();

    let index = state.customers.findIndex((c: Party) => c.code === code);
    if (index !== -1) {
      state.customers.splice(index, 1);
      stateManager.save();
      return;
    }

    index = state.suppliers.findIndex((s: Party) => s.code === code);
    if (index !== -1) {
      state.suppliers.splice(index, 1);
      stateManager.save();
      return;
    }

    throw new Error(`Party with code ${code} not found`);
  }

  /**
   * حساب الرصيد الحالي للطرف
   * للعملاء: الرصيد = الافتتاحي + المبيعات - التحصيلات
   * للموردين: الرصيد = الافتتاحي + السدادات - المشتريات
   */
  private calculateBalance(partyCode: string, type: 'customer' | 'supplier'): number {
    const state = stateManager.getState();
    const party = type === 'customer'
      ? state.customers.find((c: Party) => c.code === partyCode)
      : state.suppliers.find((s: Party) => s.code === partyCode);

    if (!party) return 0;

    let debit = 0; // مدين
    let credit = 0; // دائن

    if (type === 'customer') {
      // للعملاء: المدين من المبيعات، الدائن من التحصيلات
      state.salesArchive.forEach((invoice: any) => {
        if (invoice.partyCode === partyCode) {
          debit += invoice.total;
        }
      });

      state.collectionVouchers.forEach((voucher: any) => {
        if (voucher.partyCode === partyCode) {
          credit += voucher.amount;
        }
      });
    } else {
      // للموردين: المدين من السدادات، الدائن من المشتريات
      state.paymentVouchers.forEach((voucher: any) => {
        if (voucher.partyCode === partyCode) {
          debit += voucher.amount;
        }
      });

      state.purchaseArchive.forEach((invoice: any) => {
        if (invoice.partyCode === partyCode) {
          credit += invoice.total;
        }
      });
    }

    return party.openingBalance + debit - credit;
  }

  /**
   * البحث عن أطراف
   */
  searchParties(query: string, type?: 'customer' | 'supplier'): Party[] {
    let parties = this.getAllParties();

    if (type) {
      parties = parties.filter((p: Party) => p.type === type);
    }

    const lowerQuery = query.toLowerCase();
    return parties.filter(
      (party: Party) =>
        party.name.toLowerCase().includes(lowerQuery) ||
        party.code.toLowerCase().includes(lowerQuery) ||
        party.phone.includes(lowerQuery)
    );
  }

  /**
   * الحصول على حركات طرف معين
   */
  getPartyTransactions(partyCode: string, type: 'customer' | 'supplier'): any[] {
    const state = stateManager.getState();
    const transactions: any[] = [];

    if (type === 'customer') {
      // فواتير المبيعات
      state.salesArchive.forEach((invoice: any) => {
        if (invoice.partyCode === partyCode) {
          transactions.push({
            date: invoice.date,
            type: 'sale',
            number: invoice.invoiceNumber,
            amount: invoice.total,
            description: `فاتورة مبيعات #${invoice.invoiceNumber}`,
          });
        }
      });

      // سندات التحصيل
      state.collectionVouchers.forEach((voucher: any) => {
        if (voucher.partyCode === partyCode) {
          transactions.push({
            date: voucher.date,
            type: 'collection',
            number: voucher.voucherNumber,
            amount: -voucher.amount,
            description: `سند تحصيل #${voucher.voucherNumber}`,
          });
        }
      });
    } else {
      // فواتير المشتريات
      state.purchaseArchive.forEach((invoice: any) => {
        if (invoice.partyCode === partyCode) {
          transactions.push({
            date: invoice.date,
            type: 'purchase',
            number: invoice.invoiceNumber,
            amount: invoice.total,
            description: `فاتورة مشتريات #${invoice.invoiceNumber}`,
          });
        }
      });

      // سندات السداد
      state.paymentVouchers.forEach((voucher: any) => {
        if (voucher.partyCode === partyCode) {
          transactions.push({
            date: voucher.date,
            type: 'payment',
            number: voucher.voucherNumber,
            amount: -voucher.amount,
            description: `سند سداد #${voucher.voucherNumber}`,
          });
        }
      });
    }

    // ترتيب الحركات حسب التاريخ
    return transactions.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }
}

// إنشاء نسخة واحدة من موديول الأطراف
export const partiesModule = new PartiesModule();
