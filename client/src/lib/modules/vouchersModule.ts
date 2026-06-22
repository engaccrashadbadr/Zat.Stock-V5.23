/**
 * Vouchers Module
 * موديول السندات - إدارة سندات الدفع والتحصيل
 * 
 * المسؤوليات:
 * - إنشاء وحفظ سندات السداد (للموردين)
 * - إنشاء وحفظ سندات التحصيل (من العملاء)
 * - تحديث أرصدة الأطراف
 */

import { stateManager, Voucher } from '../stateManager';

export class VouchersModule {
  /**
   * الحصول على جميع سندات السداد
   */
  getAllPaymentVouchers(): Voucher[] {
    const state = stateManager.getState();
    return state.paymentVouchers;
  }

  /**
   * الحصول على جميع سندات التحصيل
   */
  getAllCollectionVouchers(): Voucher[] {
    const state = stateManager.getState();
    return state.collectionVouchers;
  }

  /**
   * الحصول على سند واحد
   */
  getVoucherByNumber(voucherNumber: string): Voucher | undefined {
    const state = stateManager.getState();

    let voucher = state.paymentVouchers.find((v: Voucher) => v.voucherNumber === voucherNumber);
    if (voucher) return voucher;

    voucher = state.collectionVouchers.find((v: Voucher) => v.voucherNumber === voucherNumber);
    return voucher;
  }

  /**
   * إنشاء سند سداد جديد (للموردين)
   */
  createPaymentVoucher(
    partyCode: string,
    partyName: string,
    amount: number,
    date: string = new Date().toISOString().split('T')[0]
  ): Voucher {
    const state = stateManager.getState();

    const voucherNumber = stateManager.getNextInvoiceNumber('payment');

    const voucher: Voucher = {
      id: `voucher-${Date.now()}`,
      voucherNumber,
      date,
      partyCode,
      partyName,
      amount,
      type: 'payment',
    };

    state.paymentVouchers.push(voucher);
    stateManager.save();

    return voucher;
  }

  /**
   * إنشاء سند تحصيل جديد (من العملاء)
   */
  createCollectionVoucher(
    partyCode: string,
    partyName: string,
    amount: number,
    date: string = new Date().toISOString().split('T')[0]
  ): Voucher {
    const state = stateManager.getState();

    const voucherNumber = stateManager.getNextInvoiceNumber('collection');

    const voucher: Voucher = {
      id: `voucher-${Date.now()}`,
      voucherNumber,
      date,
      partyCode,
      partyName,
      amount,
      type: 'collection',
    };

    state.collectionVouchers.push(voucher);
    stateManager.save();

    return voucher;
  }

  /**
   * حذف سند
   */
  deleteVoucher(voucherNumber: string): void {
    const state = stateManager.getState();

    let index = state.paymentVouchers.findIndex((v: Voucher) => v.voucherNumber === voucherNumber);
    if (index !== -1) {
      state.paymentVouchers.splice(index, 1);
      stateManager.save();
      return;
    }

    index = state.collectionVouchers.findIndex((v: Voucher) => v.voucherNumber === voucherNumber);
    if (index !== -1) {
      state.collectionVouchers.splice(index, 1);
      stateManager.save();
      return;
    }

    throw new Error(`Voucher ${voucherNumber} not found`);
  }

  /**
   * البحث عن سندات
   */
  searchVouchers(query: string, type?: 'payment' | 'collection'): Voucher[] {
    let vouchers: Voucher[] = [];

    if (type === 'payment' || !type) {
      vouchers = vouchers.concat(this.getAllPaymentVouchers());
    }

    if (type === 'collection' || !type) {
      vouchers = vouchers.concat(this.getAllCollectionVouchers());
    }

    const lowerQuery = query.toLowerCase();

    return vouchers.filter(
      (voucher: Voucher) =>
        voucher.voucherNumber.toLowerCase().includes(lowerQuery) ||
        voucher.partyName.toLowerCase().includes(lowerQuery) ||
        voucher.partyCode.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * الحصول على سندات طرف معين
   */
  getPartyVouchers(partyCode: string, type?: 'payment' | 'collection'): Voucher[] {
    let vouchers: Voucher[] = [];

    if (type === 'payment' || !type) {
      vouchers = vouchers.concat(
        this.getAllPaymentVouchers().filter((v: Voucher) => v.partyCode === partyCode)
      );
    }

    if (type === 'collection' || !type) {
      vouchers = vouchers.concat(
        this.getAllCollectionVouchers().filter((v: Voucher) => v.partyCode === partyCode)
      );
    }

    return vouchers;
  }

  /**
   * حساب إجمالي السدادات
   */
  calculateTotalPayments(): number {
    const state = stateManager.getState();
    let total = 0;

    state.paymentVouchers.forEach((voucher: Voucher) => {
      total += voucher.amount;
    });

    return total;
  }

  /**
   * حساب إجمالي التحصيلات
   */
  calculateTotalCollections(): number {
    const state = stateManager.getState();
    let total = 0;

    state.collectionVouchers.forEach((voucher: Voucher) => {
      total += voucher.amount;
    });

    return total;
  }

  /**
   * الحصول على إحصائيات السندات
   */
  getVoucherStats(): {
    totalPayments: number;
    totalCollections: number;
    paymentVouchersCount: number;
    collectionVouchersCount: number;
  } {
    const state = stateManager.getState();

    let totalPayments = 0;
    let totalCollections = 0;

    state.paymentVouchers.forEach((voucher: Voucher) => {
      totalPayments += voucher.amount;
    });

    state.collectionVouchers.forEach((voucher: Voucher) => {
      totalCollections += voucher.amount;
    });

    return {
      totalPayments,
      totalCollections,
      paymentVouchersCount: state.paymentVouchers.length,
      collectionVouchersCount: state.collectionVouchers.length,
    };
  }
}

// إنشاء نسخة واحدة من موديول السندات
export const vouchersModule = new VouchersModule();
