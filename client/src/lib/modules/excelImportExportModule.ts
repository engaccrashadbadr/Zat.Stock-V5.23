/**
 * Excel Import/Export Module
 * موديول استيراد وتصدير Excel - إدارة قوالب Excel والبيانات
 * 
 * المسؤوليات:
 * - تصدير قوالب Excel فارغة لكل مديول
 * - استيراد البيانات من Excel مع التحقق
 * - منع التكرار والبيانات الخاطئة
 */

import { stateManager, Item, Party, InvoiceItem } from '../stateManager';
import { itemsModule } from './itemsModule';
import { partiesModule } from './partiesModule';

export interface ImportValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  data: any[];
  pendingApproval: boolean;
}

export class ExcelImportExportModule {
  /**
   * تصدير قالب الأصناف
   */
  exportItemsTemplate(): Item[] {
    return [
      {
        name: 'Sample Item 1',
        code: 'ITEM001',
        gs1: '1234567890123',
        unit: 'Piece',
        purchasePrice: 100,
        salePrice: 150,
        openingBalance: 10,
      },
      {
        name: 'Sample Item 2',
        code: 'ITEM002',
        gs1: '1234567890124',
        unit: 'Box',
        purchasePrice: 500,
        salePrice: 750,
        openingBalance: 5,
      },
    ];
  }

  /**
   * تصدير قالب العملاء
   */
  exportCustomersTemplate(): Party[] {
    return [
      {
        name: 'Customer 1',
        code: 'CUST001',
        type: 'customer',
        phone: '01234567890',
        address: 'Cairo, Egypt',
        openingBalance: 0,
      },
      {
        name: 'Customer 2',
        code: 'CUST002',
        type: 'customer',
        phone: '01234567891',
        address: 'Giza, Egypt',
        openingBalance: 0,
      },
    ];
  }

  /**
   * تصدير قالب الموردين
   */
  exportSuppliersTemplate(): Party[] {
    return [
      {
        name: 'Supplier 1',
        code: 'SUPP001',
        type: 'supplier',
        phone: '01234567890',
        address: 'Cairo, Egypt',
        openingBalance: 0,
      },
      {
        name: 'Supplier 2',
        code: 'SUPP002',
        type: 'supplier',
        phone: '01234567891',
        address: 'Alexandria, Egypt',
        openingBalance: 0,
      },
    ];
  }

  /**
   * تصدير قالب الفواتير
   */
  exportInvoicesTemplate(): any[] {
    return [
      {
        invoiceNumber: 'INV001',
        date: '2026-06-22',
        partyCode: 'CUST001',
        partyName: 'Customer Name',
        itemCode: 'ITEM001',
        itemName: 'Item Name',
        quantity: 5,
        price: 150,
        hasTax: true,
      },
    ];
  }

  /**
   * التحقق من صحة بيانات الأصناف
   */
  validateItemsData(items: any[]): ImportValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const validData: Item[] = [];
    const existingItems = itemsModule.getAllItems();

    items.forEach((item: any, index: number) => {
      const rowNum = index + 2; // +2 لأن الصف الأول هو العنوان والعد يبدأ من 1

      // التحقق من الحقول المطلوبة
      if (!item.name || typeof item.name !== 'string') {
        errors.push(`Row ${rowNum}: Item name is required and must be text`);
        return;
      }

      if (!item.code || typeof item.code !== 'string') {
        errors.push(`Row ${rowNum}: Item code is required and must be text`);
        return;
      }

      // التحقق من عدم تكرار الكود
      const isDuplicate = existingItems.some((i: Item) => i.code === item.code);
      if (isDuplicate) {
        warnings.push(`Row ${rowNum}: Item code ${item.code} already exists`);
      }

      // التحقق من الأسعار
      if (typeof item.purchasePrice !== 'number' || item.purchasePrice < 0) {
        errors.push(`Row ${rowNum}: Purchase price must be a positive number`);
        return;
      }

      if (typeof item.salePrice !== 'number' || item.salePrice < 0) {
        errors.push(`Row ${rowNum}: Sale price must be a positive number`);
        return;
      }

      // التحقق من الرصيد
      if (typeof item.openingBalance !== 'number' || item.openingBalance < 0) {
        errors.push(`Row ${rowNum}: Opening balance must be a positive number`);
        return;
      }

      validData.push({
        name: item.name,
        code: item.code,
        gs1: item.gs1 || '',
        unit: item.unit || 'Piece',
        purchasePrice: item.purchasePrice,
        salePrice: item.salePrice,
        openingBalance: item.openingBalance,
      });
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      data: validData,
      pendingApproval: warnings.length > 0,
    };
  }

  /**
   * التحقق من صحة بيانات العملاء/الموردين
   */
  validatePartiesData(
    parties: any[],
    type: 'customer' | 'supplier'
  ): ImportValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const validData: Party[] = [];
    const existingParties =
      type === 'customer' ? partiesModule.getAllCustomers() : partiesModule.getAllSuppliers();

    parties.forEach((party: any, index: number) => {
      const rowNum = index + 2;

      if (!party.name || typeof party.name !== 'string') {
        errors.push(`Row ${rowNum}: Party name is required and must be text`);
        return;
      }

      if (!party.code || typeof party.code !== 'string') {
        errors.push(`Row ${rowNum}: Party code is required and must be text`);
        return;
      }

      const isDuplicate = existingParties.some((p: Party) => p.code === party.code);
      if (isDuplicate) {
        warnings.push(`Row ${rowNum}: Party code ${party.code} already exists`);
      }

      if (typeof party.openingBalance !== 'number' || party.openingBalance < 0) {
        errors.push(`Row ${rowNum}: Opening balance must be a positive number`);
        return;
      }

      validData.push({
        name: party.name,
        code: party.code,
        type,
        phone: party.phone || '',
        address: party.address || '',
        openingBalance: party.openingBalance,
      });
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      data: validData,
      pendingApproval: warnings.length > 0,
    };
  }

  /**
   * التحقق من صحة بيانات الفواتير
   */
  validateInvoicesData(invoices: any[]): ImportValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const validData: any[] = [];
    const existingItems = itemsModule.getAllItems();
    const existingCustomers = partiesModule.getAllCustomers();

    invoices.forEach((invoice: any, index: number) => {
      const rowNum = index + 2;

      if (!invoice.partyCode) {
        errors.push(`Row ${rowNum}: Party code is required`);
        return;
      }

      const partyExists = existingCustomers.some((c: Party) => c.code === invoice.partyCode);
      if (!partyExists) {
        errors.push(`Row ${rowNum}: Party code ${invoice.partyCode} does not exist`);
        return;
      }

      if (!invoice.itemCode) {
        errors.push(`Row ${rowNum}: Item code is required`);
        return;
      }

      const itemExists = existingItems.some((i: Item) => i.code === invoice.itemCode);
      if (!itemExists) {
        errors.push(`Row ${rowNum}: Item code ${invoice.itemCode} does not exist`);
        return;
      }

      if (typeof invoice.quantity !== 'number' || invoice.quantity <= 0) {
        errors.push(`Row ${rowNum}: Quantity must be a positive number`);
        return;
      }

      if (typeof invoice.price !== 'number' || invoice.price < 0) {
        errors.push(`Row ${rowNum}: Price must be a positive number`);
        return;
      }

      validData.push({
        partyCode: invoice.partyCode,
        partyName: invoice.partyName || '',
        itemCode: invoice.itemCode,
        itemName: invoice.itemName || '',
        quantity: invoice.quantity,
        price: invoice.price,
        hasTax: invoice.hasTax === true || invoice.hasTax === 'true',
        date: invoice.date || new Date().toISOString().split('T')[0],
      });
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      data: validData,
      pendingApproval: false,
    };
  }

  /**
   * استيراد الأصناف
   */
  importItems(items: Item[], approve: boolean = false): {
    success: boolean;
    message: string;
    addedCount: number;
  } {
    if (!approve) {
      return {
        success: false,
        message: 'Import pending approval',
        addedCount: 0,
      };
    }

    let addedCount = 0;
    items.forEach((item: Item) => {
      try {
        itemsModule.addItem(item);
        addedCount++;
      } catch (error) {
        console.error('Error adding item:', error);
      }
    });

    return {
      success: true,
      message: `Successfully imported ${addedCount} items`,
      addedCount,
    };
  }

  /**
   * استيراد العملاء/الموردين
   */
  importParties(
    parties: Party[],
    type: 'customer' | 'supplier',
    approve: boolean = false
  ): {
    success: boolean;
    message: string;
    addedCount: number;
  } {
    if (!approve) {
      return {
        success: false,
        message: 'Import pending approval',
        addedCount: 0,
      };
    }

    let addedCount = 0;
    parties.forEach((party: Party) => {
      try {
        if (type === 'customer') {
          partiesModule.addCustomer({
            name: party.name,
            code: party.code,
            phone: party.phone,
            address: party.address,
            openingBalance: party.openingBalance,
          });
        } else {
          partiesModule.addSupplier({
            name: party.name,
            code: party.code,
            phone: party.phone,
            address: party.address,
            openingBalance: party.openingBalance,
          });
        }
        addedCount++;
      } catch (error) {
        console.error('Error adding party:', error);
      }
    });

    return {
      success: true,
      message: `Successfully imported ${addedCount} ${type}s`,
      addedCount,
    };
  }

  /**
   * الحصول على جميع البيانات الحالية (للتصدير)
   */
  exportAllData(): {
    items: Item[];
    customers: Party[];
    suppliers: Party[];
  } {
    return {
      items: itemsModule.getAllItems(),
      customers: partiesModule.getAllCustomers(),
      suppliers: partiesModule.getAllSuppliers(),
    };
  }
}

export const excelImportExportModule = new ExcelImportExportModule();
