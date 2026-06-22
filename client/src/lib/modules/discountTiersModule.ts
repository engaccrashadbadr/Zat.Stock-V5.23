/**
 * Discount Tiers Module
 * موديول شرايح الخصم - إدارة الخصومات المتنوعة للعملاء
 * 
 * المسؤوليات:
 * - إنشاء شرايح خصم للعملاء
 * - حساب الخصومات المركبة (خصم على الخصم)
 * - تطبيق الخصومات على الفواتير
 */

import { stateManager } from '../stateManager';

export interface DiscountTier {
  id: string;
  customerCode: string;
  itemCode?: string;
  discountPercentage: number;
  discountType: 'item' | 'invoice'; // خصم على صنف أو على الفاتورة
  isActive: boolean;
  createdAt: string;
}

export interface CompoundDiscount {
  firstDiscount: number;
  secondDiscount: number;
}

export class DiscountTiersModule {
  /**
   * الحصول على جميع شرايح الخصم
   */
  getAllDiscountTiers(): DiscountTier[] {
    const state = stateManager.getState();
    if (!state.discountTiers) {
      state.discountTiers = [];
    }
    return state.discountTiers;
  }

  /**
   * الحصول على شرايح خصم عميل معين
   */
  getCustomerDiscountTiers(customerCode: string): DiscountTier[] {
    return this.getAllDiscountTiers().filter(
      (tier: DiscountTier) => tier.customerCode === customerCode && tier.isActive
    );
  }

  /**
   * الحصول على خصم صنف معين للعميل
   */
  getItemDiscount(customerCode: string, itemCode: string): DiscountTier | undefined {
    return this.getAllDiscountTiers().find(
      (tier: DiscountTier) =>
        tier.customerCode === customerCode &&
        tier.itemCode === itemCode &&
        tier.discountType === 'item' &&
        tier.isActive
    );
  }

  /**
   * الحصول على خصم الفاتورة الإجمالي للعميل
   */
  getInvoiceDiscount(customerCode: string): DiscountTier | undefined {
    return this.getAllDiscountTiers().find(
      (tier: DiscountTier) =>
        tier.customerCode === customerCode &&
        !tier.itemCode &&
        tier.discountType === 'invoice' &&
        tier.isActive
    );
  }

  /**
   * إضافة شريحة خصم جديدة
   */
  addDiscountTier(
    customerCode: string,
    discountPercentage: number,
    itemCode?: string,
    discountType: 'item' | 'invoice' = 'item'
  ): DiscountTier {
    const state = stateManager.getState();
    if (!state.discountTiers) {
      state.discountTiers = [];
    }

    const newTier: DiscountTier = {
      id: `discount-${Date.now()}`,
      customerCode,
      itemCode,
      discountPercentage,
      discountType,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    state.discountTiers.push(newTier);
    stateManager.save();

    return newTier;
  }

  /**
   * تحديث شريحة خصم
   */
  updateDiscountTier(tierId: string, updates: Partial<DiscountTier>): DiscountTier {
    const state = stateManager.getState();
    if (!state.discountTiers) {
      state.discountTiers = [];
    }

    const tier = state.discountTiers.find((t: DiscountTier) => t.id === tierId);
    if (!tier) {
      throw new Error(`Discount tier ${tierId} not found`);
    }

    Object.assign(tier, updates);
    stateManager.save();

    return tier;
  }

  /**
   * حذف شريحة خصم
   */
  deleteDiscountTier(tierId: string): void {
    const state = stateManager.getState();
    if (!state.discountTiers) {
      state.discountTiers = [];
    }

    const index = state.discountTiers.findIndex((t: DiscountTier) => t.id === tierId);
    if (index === -1) {
      throw new Error(`Discount tier ${tierId} not found`);
    }

    state.discountTiers.splice(index, 1);
    stateManager.save();
  }

  /**
   * تعطيل/تفعيل شريحة خصم
   */
  toggleDiscountTier(tierId: string): DiscountTier {
    const state = stateManager.getState();
    if (!state.discountTiers) {
      state.discountTiers = [];
    }

    const tier = state.discountTiers.find((t: DiscountTier) => t.id === tierId);
    if (!tier) {
      throw new Error(`Discount tier ${tierId} not found`);
    }

    tier.isActive = !tier.isActive;
    stateManager.save();

    return tier;
  }

  /**
   * حساب الخصم البسيط
   * مثال: 100 بخصم 20% = 80
   */
  calculateSimpleDiscount(amount: number, discountPercentage: number): number {
    return amount * (discountPercentage / 100);
  }

  /**
   * حساب الخصم المركب (خصم على الخصم)
   * مثال: 100 بخصم 20% ثم خصم 30% على الباقي
   * الخطوة 1: 100 - (100 * 20%) = 80
   * الخطوة 2: 80 - (80 * 30%) = 56
   */
  calculateCompoundDiscount(
    amount: number,
    firstDiscount: number,
    secondDiscount: number
  ): {
    afterFirstDiscount: number;
    afterSecondDiscount: number;
    totalDiscount: number;
    finalAmount: number;
  } {
    const afterFirstDiscount = amount - this.calculateSimpleDiscount(amount, firstDiscount);
    const afterSecondDiscount =
      afterFirstDiscount -
      this.calculateSimpleDiscount(afterFirstDiscount, secondDiscount);
    const totalDiscount = amount - afterSecondDiscount;

    return {
      afterFirstDiscount,
      afterSecondDiscount,
      totalDiscount,
      finalAmount: afterSecondDiscount,
    };
  }

  /**
   * تطبيق الخصومات على قيمة
   * يمكن تطبيق خصم واحد أو خصمين مركبين
   */
  applyDiscount(
    amount: number,
    discount1: number,
    discount2?: number
  ): {
    originalAmount: number;
    discountAmount: number;
    finalAmount: number;
    breakdown: any;
  } {
    let discountAmount = 0;
    let finalAmount = amount;
    let breakdown: any = {};

    if (discount2 !== undefined && discount2 > 0) {
      // خصم مركب
      const compound = this.calculateCompoundDiscount(amount, discount1, discount2);
      discountAmount = compound.totalDiscount;
      finalAmount = compound.finalAmount;
      breakdown = {
        type: 'compound',
        firstDiscount: discount1,
        secondDiscount: discount2,
        afterFirstDiscount: compound.afterFirstDiscount,
        afterSecondDiscount: compound.afterSecondDiscount,
      };
    } else {
      // خصم بسيط
      discountAmount = this.calculateSimpleDiscount(amount, discount1);
      finalAmount = amount - discountAmount;
      breakdown = {
        type: 'simple',
        discount: discount1,
      };
    }

    return {
      originalAmount: amount,
      discountAmount,
      finalAmount,
      breakdown,
    };
  }

  /**
   * حساب الخصم على عنصر فاتورة
   */
  calculateItemDiscount(
    customerCode: string,
    itemCode: string,
    itemAmount: number,
    manualDiscount1?: number,
    manualDiscount2?: number
  ): {
    itemAmount: number;
    tierDiscount: number;
    manualDiscount: number;
    finalAmount: number;
    details: any;
  } {
    let tierDiscount = 0;
    let manualDiscountAmount = 0;

    // الحصول على خصم الشريحة
    const itemTier = this.getItemDiscount(customerCode, itemCode);
    if (itemTier) {
      tierDiscount = this.calculateSimpleDiscount(itemAmount, itemTier.discountPercentage);
    }

    // تطبيق الخصم اليدوي (قد يكون مركب)
    const amountAfterTier = itemAmount - tierDiscount;
    if (manualDiscount1 && manualDiscount1 > 0) {
      const manualResult = this.applyDiscount(amountAfterTier, manualDiscount1, manualDiscount2);
      manualDiscountAmount = manualResult.discountAmount;
    }

    const finalAmount = itemAmount - tierDiscount - manualDiscountAmount;

    return {
      itemAmount,
      tierDiscount,
      manualDiscount: manualDiscountAmount,
      finalAmount,
      details: {
        tierDiscountPercentage: itemTier?.discountPercentage || 0,
        manualDiscountPercentage1: manualDiscount1 || 0,
        manualDiscountPercentage2: manualDiscount2 || 0,
      },
    };
  }

  /**
   * حساب الخصم الإجمالي على الفاتورة
   */
  calculateInvoiceDiscount(
    customerCode: string,
    invoiceAmount: number,
    manualDiscount1?: number,
    manualDiscount2?: number
  ): {
    invoiceAmount: number;
    tierDiscount: number;
    manualDiscount: number;
    finalAmount: number;
  } {
    let tierDiscount = 0;
    let manualDiscountAmount = 0;

    // الحصول على خصم الفاتورة من الشريحة
    const invoiceTier = this.getInvoiceDiscount(customerCode);
    if (invoiceTier) {
      tierDiscount = this.calculateSimpleDiscount(invoiceAmount, invoiceTier.discountPercentage);
    }

    // تطبيق الخصم اليدوي (قد يكون مركب)
    const amountAfterTier = invoiceAmount - tierDiscount;
    if (manualDiscount1 && manualDiscount1 > 0) {
      const manualResult = this.applyDiscount(amountAfterTier, manualDiscount1, manualDiscount2);
      manualDiscountAmount = manualResult.discountAmount;
    }

    const finalAmount = invoiceAmount - tierDiscount - manualDiscountAmount;

    return {
      invoiceAmount,
      tierDiscount,
      manualDiscount: manualDiscountAmount,
      finalAmount,
    };
  }

  /**
   * الحصول على إحصائيات الخصومات
   */
  getDiscountStats(): {
    totalTiers: number;
    activeTiers: number;
    itemDiscounts: number;
    invoiceDiscounts: number;
  } {
    const tiers = this.getAllDiscountTiers();
    const activeTiers = tiers.filter((t: DiscountTier) => t.isActive);
    const itemDiscounts = activeTiers.filter((t: DiscountTier) => t.discountType === 'item');
    const invoiceDiscounts = activeTiers.filter((t: DiscountTier) => t.discountType === 'invoice');

    return {
      totalTiers: tiers.length,
      activeTiers: activeTiers.length,
      itemDiscounts: itemDiscounts.length,
      invoiceDiscounts: invoiceDiscounts.length,
    };
  }
}

export const discountTiersModule = new DiscountTiersModule();
