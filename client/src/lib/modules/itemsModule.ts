/**
 * Items Module
 * موديول الأصناف - إدارة المنتجات والمخزون
 * 
 * المسؤوليات:
 * - عرض الأصناف في جدول تفاعلي
 * - إضافة/تعديل/حذف أصناف
 * - حساب الرصيد الحالي (الافتتاحي + الوارد - المنصرف)
 * - توليد أكواد أصناف تلقائياً
 */

import { stateManager, Item } from '../stateManager';

export class ItemsModule {
  /**
   * الحصول على جميع الأصناف
   */
  getAllItems(): Item[] {
    const state = stateManager.getState();
    return state.items.map((item: Item) => ({
      ...item,
      incoming: this.calculateIncoming(item.code),
      outgoing: this.calculateOutgoing(item.code),
    }));
  }

  /**
   * الحصول على صنف واحد بناءً على الكود
   */
  getItemByCode(code: string): Item | undefined {
    const state = stateManager.getState();
    const item = state.items.find((i: Item) => i.code === code);
    if (!item) return undefined;

    return {
      ...item,
      incoming: this.calculateIncoming(item.code),
      outgoing: this.calculateOutgoing(item.code),
    };
  }

  /**
   * إضافة صنف جديد
   */
  addItem(item: Omit<Item, 'id' | 'code'>): Item {
    const state = stateManager.getState();
    const newCode = this.generateItemCode();

    const newItem: Item = {
      ...item,
      code: newCode,
      id: `item-${Date.now()}`,
      incoming: 0,
      outgoing: 0,
    };

    state.items.push(newItem);
    stateManager.save();

    return newItem;
  }

  /**
   * تحديث صنف
   */
  updateItem(code: string, updates: Partial<Item>): Item {
    const state = stateManager.getState();
    const item = state.items.find((i: Item) => i.code === code);

    if (!item) {
      throw new Error(`Item with code ${code} not found`);
    }

    Object.assign(item, updates);
    stateManager.save();

    return {
      ...item,
      incoming: this.calculateIncoming(item.code),
      outgoing: this.calculateOutgoing(item.code),
    };
  }

  /**
   * حذف صنف
   */
  deleteItem(code: string): void {
    const state = stateManager.getState();
    const index = state.items.findIndex((i: Item) => i.code === code);

    if (index === -1) {
      throw new Error(`Item with code ${code} not found`);
    }

    state.items.splice(index, 1);
    stateManager.save();
  }

  /**
   * حساب الكمية الواردة (من أرشيف المشتريات)
   */
  private calculateIncoming(itemCode: string): number {
    const state = stateManager.getState();
    let total = 0;

    state.purchaseArchive.forEach((invoice: any) => {
      invoice.items.forEach((item: any) => {
        if (item.itemCode === itemCode) {
          total += item.quantity;
        }
      });
    });

    return total;
  }

  /**
   * حساب الكمية المنصرفة (من أرشيف المبيعات)
   */
  private calculateOutgoing(itemCode: string): number {
    const state = stateManager.getState();
    let total = 0;

    state.salesArchive.forEach((invoice: any) => {
      invoice.items.forEach((item: any) => {
        if (item.itemCode === itemCode) {
          total += item.quantity;
        }
      });
    });

    return total;
  }

  /**
   * حساب الرصيد الحالي
   * الرصيد الحالي = الرصيد الافتتاحي + الوارد - المنصرف
   */
  calculateCurrentBalance(itemCode: string): number {
    const item = this.getItemByCode(itemCode);
    if (!item) return 0;

    const incoming = this.calculateIncoming(itemCode);
    const outgoing = this.calculateOutgoing(itemCode);

    return item.openingBalance + incoming - outgoing;
  }

  /**
   * توليد كود صنف جديد تلقائياً
   * مثال: PRD-001, PRD-002, إلخ
   */
  private generateItemCode(): string {
    const state = stateManager.getState();
    const codes = state.items.map((item: Item) => item.code);

    // استخراج الأرقام من الأكواد
    const numbers = codes
      .map((code: string) => {
        const match = code.match(/PRD-(\d+)/);
        return match ? parseInt(match[1], 10) : 0;
      })
      .sort((a: number, b: number) => b - a);

    const nextNumber = (numbers[0] || 0) + 1;
    return `PRD-${String(nextNumber).padStart(3, '0')}`;
  }

  /**
   * حساب إجمالي قيمة المخزون بسعر التكلفة
   */
  calculateInventoryValue(): number {
    let total = 0;

    this.getAllItems().forEach((item) => {
      const balance = this.calculateCurrentBalance(item.code);
      total += balance * item.purchasePrice;
    });

    return total;
  }

  /**
   * البحث عن أصناف
   */
  searchItems(query: string): Item[] {
    const items = this.getAllItems();
    const lowerQuery = query.toLowerCase();

    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(lowerQuery) ||
        item.code.toLowerCase().includes(lowerQuery) ||
        item.gs1.toLowerCase().includes(lowerQuery)
    );
  }
}

// إنشاء نسخة واحدة من موديول الأصناف
export const itemsModule = new ItemsModule();
