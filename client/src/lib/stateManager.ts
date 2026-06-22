/**
 * State Manager Module
 * مدير الحالة - يدير تحميل وحفظ جميع البيانات من/إلى localStorage
 * 
 * المسؤوليات:
 * - تحميل البيانات الأولية (seed data)
 * - حفظ وتحميل البيانات من localStorage
 * - إدارة حالة التطبيق المركزية
 */

export interface Item {
  id?: string;
  name: string;
  code: string;
  gs1: string;
  unit: string;
  purchasePrice: number;
  salePrice: number;
  openingBalance: number;
  incoming?: number;
  outgoing?: number;
}

export interface Party {
  id?: string;
  name: string;
  code: string;
  type: 'customer' | 'supplier';
  phone: string;
  address: string;
  openingBalance: number;
}

export interface InvoiceItem {
  itemCode: string;
  itemName: string;
  quantity: number;
  price: number;
  hasTax: boolean;
  total: number;
}

export interface Invoice {
  id?: string;
  invoiceNumber: string;
  date: string;
  partyCode: string;
  partyName: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  type: 'sales' | 'purchase';
  status: 'pending' | 'completed';
}

export interface Proforma {
  id?: string;
  proformaNumber: string;
  date: string;
  partyCode: string;
  partyName: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  type: 'sales' | 'purchase';
  status: 'pending' | 'completed';
}

export interface Voucher {
  id?: string;
  voucherNumber: string;
  date: string;
  partyCode: string;
  partyName: string;
  amount: number;
  type: 'payment' | 'collection';
}

export interface AppState {
  items: Item[];
  customers: Party[];
  suppliers: Party[];
  salesArchive: Invoice[];
  purchaseArchive: Invoice[];
  proformas: Proforma[];
  paymentVouchers: Voucher[];
  collectionVouchers: Voucher[];
  discountTiers?: any[];
  lastInvoiceNumbers: {
    sales: number;
    purchase: number;
    proforma: number;
    payment: number;
    collection: number;
  };
}

const STORAGE_KEY = 'inventory_app_state';
const SEED_DATA_URL = '/seed-data.json';

class StateManager {
  private state: AppState | null = null;

  /**
   * تهيئة مدير الحالة وتحميل البيانات
   */
  async initialize(): Promise<AppState> {
    // محاولة تحميل البيانات من localStorage
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      this.state = JSON.parse(stored);
      return this.state as AppState;
    }

    // تحميل البيانات الأولية (seed data)
    try {
      const response = await fetch(SEED_DATA_URL);
      const seedData = await response.json();
      this.state = {
        ...seedData,
        lastInvoiceNumbers: seedData.lastInvoiceNumbers || {
          sales: 0,
          purchase: 0,
          proforma: 0,
          payment: 0,
          collection: 0,
        },
      };
      this.save();
      return this.state as AppState;
    } catch (error) {
      console.error('Failed to load seed data:', error);
      // إنشاء حالة فارغة كبديل
      this.state = {
        items: [],
        customers: [],
        suppliers: [],
        salesArchive: [],
        purchaseArchive: [],
        proformas: [],
        paymentVouchers: [],
        collectionVouchers: [],
        lastInvoiceNumbers: {
          sales: 0,
          purchase: 0,
          proforma: 0,
          payment: 0,
          collection: 0,
        },
      };
      this.save();
      return this.state as AppState;
    }
  }

  /**
   * الحصول على الحالة الحالية
   */
  getState(): AppState {
    if (!this.state) {
      throw new Error('State not initialized. Call initialize() first.');
    }
    return this.state;
  }

  /**
   * حفظ الحالة إلى localStorage
   */
  save(): void {
    if (this.state) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    }
  }

  /**
   * إعادة تعيين البيانات (حذف جميع البيانات المحفوظة)
   */
  reset(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.state = null;
  }

  /**
   * تصدير البيانات كملف JSON
   */
  exportData(): string {
    if (!this.state) {
      throw new Error('State not initialized');
    }
    return JSON.stringify(this.state, null, 2);
  }

  /**
   * استيراد البيانات من ملف JSON
   */
  importData(jsonString: string): void {
    try {
      this.state = JSON.parse(jsonString);
      this.save();
    } catch (error) {
      console.error('Failed to import data:', error);
      throw new Error('Invalid JSON format');
    }
  }

  /**
   * الحصول على رقم فاتورة جديد
   */
  getNextInvoiceNumber(type: 'sales' | 'purchase' | 'proforma' | 'payment' | 'collection'): string {
    if (!this.state) {
      throw new Error('State not initialized');
    }

    this.state.lastInvoiceNumbers[type]++;
    this.save();

    const prefix = {
      sales: 'INV-S',
      purchase: 'INV-P',
      proforma: 'PRO',
      payment: 'PAY',
      collection: 'COL',
    }[type];

    const number = String(this.state.lastInvoiceNumbers[type]).padStart(3, '0');
    return `${prefix}-${number}`;
  }

  /**
   * حساب الرصيد الحالي للصنف
   * الرصيد الحالي = الرصيد الافتتاحي + الوارد - المنصرف
   */
  calculateItemBalance(itemCode: string): number {
    if (!this.state) {
      throw new Error('State not initialized');
    }

    const item = this.state.items.find((i) => i.code === itemCode);
    if (!item) return 0;

    let incoming = 0;
    let outgoing = 0;

    // حساب الوارد من أرشيف المشتريات
    this.state.purchaseArchive.forEach((invoice) => {
      invoice.items.forEach((invoiceItem) => {
        if (invoiceItem.itemCode === itemCode) {
          incoming += invoiceItem.quantity;
        }
      });
    });

    // حساب المنصرف من أرشيف المبيعات
    this.state.salesArchive.forEach((invoice) => {
      invoice.items.forEach((invoiceItem) => {
        if (invoiceItem.itemCode === itemCode) {
          outgoing += invoiceItem.quantity;
        }
      });
    });

    return item.openingBalance + incoming - outgoing;
  }

  /**
   * حساب الرصيد الحالي للعميل/المورد
   * الرصيد = الرصيد الافتتاحي + المدين - الدائن
   */
  calculatePartyBalance(partyCode: string, type: 'customer' | 'supplier'): number {
    if (!this.state) {
      throw new Error('State not initialized');
    }

    const party = type === 'customer'
      ? this.state.customers.find((c) => c.code === partyCode)
      : this.state.suppliers.find((s) => s.code === partyCode);

    if (!party) return 0;

    let debit = 0; // مدين
    let credit = 0; // دائن

    if (type === 'customer') {
      // للعملاء: المدين من المبيعات، الدائن من التحصيلات
      this.state.salesArchive.forEach((invoice) => {
        if (invoice.partyCode === partyCode) {
          debit += invoice.total;
        }
      });

      this.state.collectionVouchers.forEach((voucher) => {
        if (voucher.partyCode === partyCode) {
          credit += voucher.amount;
        }
      });
    } else {
      // للموردين: المدين من السدادات، الدائن من المشتريات
      this.state.paymentVouchers.forEach((voucher) => {
        if (voucher.partyCode === partyCode) {
          debit += voucher.amount;
        }
      });

      this.state.purchaseArchive.forEach((invoice) => {
        if (invoice.partyCode === partyCode) {
          credit += invoice.total;
        }
      });
    }

    return party.openingBalance + debit - credit;
  }
}

// إنشاء نسخة واحدة من مدير الحالة (Singleton)
export const stateManager = new StateManager();
