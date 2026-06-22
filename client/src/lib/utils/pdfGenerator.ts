/**
 * PDF Generator Utility
 * أداة توليد ملفات PDF للفواتير
 */

export interface InvoicePDFData {
  invoiceNumber: string;
  date: string;
  partyName: string;
  partyCode: string;
  items: Array<{
    itemName: string;
    itemCode: string;
    quantity: number;
    price: number;
    discount1: number;
    discount2: number;
    total: number;
  }>;
  subtotal: number;
  totalDiscount: number;
  tax: number;
  total: number;
}

export class PDFGenerator {
  /**
   * Generate HTML for invoice
   */
  static generateInvoiceHTML(data: InvoicePDFData): string {
    const itemsHTML = data.items
      .map(
        (item) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.itemCode}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.itemName}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">${item.price.toLocaleString('en-US', { maximumFractionDigits: 2 })}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.discount1}${item.discount2 ? `+${item.discount2}` : ''}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right; font-weight: bold;">${item.total.toLocaleString('en-US', { maximumFractionDigits: 2 })}</td>
      </tr>
    `
      )
      .join('');

    return `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Invoice ${data.invoiceNumber}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: Arial, sans-serif;
            background-color: #f5f5f5;
            padding: 20px;
            direction: rtl;
          }
          .invoice-container {
            background-color: white;
            max-width: 900px;
            margin: 0 auto;
            padding: 40px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
            border-radius: 8px;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #3b82f6;
            padding-bottom: 20px;
          }
          .company-info h1 {
            color: #3b82f6;
            font-size: 28px;
            margin-bottom: 5px;
          }
          .company-info p {
            color: #666;
            font-size: 12px;
          }
          .invoice-info {
            text-align: left;
          }
          .invoice-info div {
            margin-bottom: 8px;
            font-size: 14px;
          }
          .invoice-info strong {
            display: inline-block;
            width: 100px;
          }
          .party-section {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            gap: 40px;
          }
          .party-info {
            flex: 1;
          }
          .party-info h3 {
            color: #333;
            margin-bottom: 10px;
            font-size: 14px;
            border-bottom: 2px solid #3b82f6;
            padding-bottom: 5px;
          }
          .party-info p {
            font-size: 13px;
            color: #666;
            margin-bottom: 5px;
          }
          .items-table {
            width: 100%;
            margin-bottom: 30px;
            border-collapse: collapse;
          }
          .items-table thead {
            background-color: #3b82f6;
            color: white;
          }
          .items-table th {
            padding: 12px;
            text-align: right;
            font-weight: bold;
            font-size: 13px;
          }
          .items-table td {
            padding: 10px;
            font-size: 13px;
          }
          .items-table tbody tr:hover {
            background-color: #f9f9f9;
          }
          .summary-section {
            display: flex;
            justify-content: flex-end;
            margin-bottom: 30px;
          }
          .summary-box {
            width: 300px;
            border: 1px solid #ddd;
            border-radius: 4px;
            overflow: hidden;
          }
          .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 15px;
            border-bottom: 1px solid #eee;
            font-size: 13px;
          }
          .summary-row.total {
            background-color: #3b82f6;
            color: white;
            font-weight: bold;
            font-size: 16px;
            border-bottom: none;
          }
          .summary-row.total-discount {
            color: #ef4444;
            font-weight: bold;
          }
          .summary-label {
            font-weight: 500;
          }
          .summary-value {
            text-align: left;
          }
          .footer {
            text-align: center;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #999;
            font-size: 12px;
          }
          @media print {
            body {
              background-color: white;
              padding: 0;
            }
            .invoice-container {
              box-shadow: none;
              max-width: 100%;
            }
          }
        </style>
      </head>
      <body>
        <div class="invoice-container">
          <div class="header">
            <div class="company-info">
              <h1>نظام إدارة المخزون</h1>
              <p>Integrated Inventory Management System</p>
            </div>
            <div class="invoice-info">
              <div><strong>Invoice #:</strong> ${data.invoiceNumber}</div>
              <div><strong>Date:</strong> ${data.date}</div>
            </div>
          </div>

          <div class="party-section">
            <div class="party-info">
              <h3>Customer / Supplier</h3>
              <p><strong>Name:</strong> ${data.partyName}</p>
              <p><strong>Code:</strong> ${data.partyCode}</p>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Item Name</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Discount %</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>

          <div class="summary-section">
            <div class="summary-box">
              <div class="summary-row">
                <span class="summary-label">Subtotal:</span>
                <span class="summary-value">${data.subtotal.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م</span>
              </div>
              ${data.totalDiscount > 0 ? `
              <div class="summary-row total-discount">
                <span class="summary-label">Total Discount:</span>
                <span class="summary-value">-${data.totalDiscount.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م</span>
              </div>
              ` : ''}
              ${data.tax > 0 ? `
              <div class="summary-row">
                <span class="summary-label">Tax (14%):</span>
                <span class="summary-value">${data.tax.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م</span>
              </div>
              ` : ''}
              <div class="summary-row total">
                <span class="summary-label">Total:</span>
                <span class="summary-value">${data.total.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م</span>
              </div>
            </div>
          </div>

          <div class="footer">
            <p>Generated on ${new Date().toLocaleString('en-US')}</p>
            <p>This is a computer-generated invoice. No signature is required.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Print invoice directly
   */
  static printInvoice(data: InvoicePDFData): void {
    const html = this.generateInvoiceHTML(data);
    const printWindow = window.open('', '', 'width=900,height=600');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  }

  /**
   * Download invoice as HTML file
   */
  static downloadInvoiceHTML(data: InvoicePDFData): void {
    const html = this.generateInvoiceHTML(data);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${data.invoiceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Generate CSV for invoice
   */
  static generateInvoiceCSV(data: InvoicePDFData): string {
    let csv = 'Invoice Report\n';
    csv += `Invoice Number,${data.invoiceNumber}\n`;
    csv += `Date,${data.date}\n`;
    csv += `Party,${data.partyName}\n`;
    csv += `Party Code,${data.partyCode}\n\n`;

    csv += 'Item Code,Item Name,Quantity,Price,Discount 1,Discount 2,Total\n';
    data.items.forEach((item) => {
      csv += `${item.itemCode},"${item.itemName}",${item.quantity},${item.price},${item.discount1},${item.discount2},${item.total}\n`;
    });

    csv += `\nSubtotal,${data.subtotal}\n`;
    csv += `Total Discount,${data.totalDiscount}\n`;
    csv += `Tax,${data.tax}\n`;
    csv += `Total,${data.total}\n`;

    return csv;
  }

  /**
   * Download invoice as CSV
   */
  static downloadInvoiceCSV(data: InvoicePDFData): void {
    const csv = this.generateInvoiceCSV(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${data.invoiceNumber}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
