import { useEffect, useState } from 'react';
import { itemsModule } from '@/lib/modules/itemsModule';
import { partiesModule } from '@/lib/modules/partiesModule';
import { invoicesModule } from '@/lib/modules/invoicesModule';
import { discountTiersModule } from '@/lib/modules/discountTiersModule';
import { PDFGenerator } from '@/lib/utils/pdfGenerator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';

interface InvoiceLineItem {
  itemCode: string;
  itemName: string;
  quantity: number;
  price: number;
  discount1: number;
  discount2: number;
  hasTax: boolean;
  total: number;
}

export default function CreateInvoicePage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([]);
  const [invoiceDiscount1, setInvoiceDiscount1] = useState(0);
  const [invoiceDiscount2, setInvoiceDiscount2] = useState(0);

  useEffect(() => {
    setCustomers(partiesModule.getAllCustomers());
    setItems(itemsModule.getAllItems());
  }, []);

  const calculateLineItemTotal = (item: InvoiceLineItem) => {
    const subtotal = item.quantity * item.price;
    const discount = discountTiersModule.applyDiscount(
      subtotal,
      item.discount1,
      item.discount2 > 0 ? item.discount2 : undefined
    );
    return discount.finalAmount;
  };

  const addLineItem = () => {
    const newItem: InvoiceLineItem = {
      itemCode: '',
      itemName: '',
      quantity: 1,
      price: 0,
      discount1: 0,
      discount2: 0,
      hasTax: true,
      total: 0,
    };
    setLineItems([...lineItems, newItem]);
  };

  const updateLineItem = (index: number, field: string, value: any) => {
    const updatedItems = [...lineItems];
    (updatedItems[index] as any)[field] = value;

    if (field === 'itemCode') {
      const item = items.find((i) => i.code === value);
      if (item) {
        updatedItems[index].itemName = item.name;
        updatedItems[index].price = item.salePrice;
      }
    }

    updatedItems[index].total = calculateLineItemTotal(updatedItems[index]);
    setLineItems(updatedItems);
  };

  const removeLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const calculateSubtotal = () => {
    return lineItems.reduce((sum, item) => sum + item.total, 0);
  };

  const calculateInvoiceTotal = () => {
    const subtotal = calculateSubtotal();
    const discountResult = discountTiersModule.applyDiscount(
      subtotal,
      invoiceDiscount1,
      invoiceDiscount2 > 0 ? invoiceDiscount2 : undefined
    );
    return discountResult.finalAmount;
  };

  const handleCreateInvoice = () => {
    if (!selectedCustomer || lineItems.length === 0) {
      alert('Please select a customer and add items');
      return;
    }

    try {
      const customer = customers.find((c) => c.code === selectedCustomer);
      const invoiceItems = lineItems.map((item) => ({
        itemCode: item.itemCode,
        itemName: item.itemName,
        quantity: item.quantity,
        price: item.price,
        hasTax: item.hasTax,
        total: item.total,
      }));

      invoicesModule.createInvoice(
        selectedCustomer,
        customer.name,
        invoiceItems,
        'sales',
        invoiceDate
      );

      alert('Invoice created successfully');
      setLineItems([]);
      setSelectedCustomer('');
      setInvoiceDiscount1(0);
      setInvoiceDiscount2(0);
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('Error creating invoice');
    }
  };

  const subtotal = calculateSubtotal();
  const total = calculateInvoiceTotal();
  const totalDiscount = subtotal - total;

  return (
    <div className="min-h-screen bg-gray-50 p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Create Sales Invoice</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div>
            <Label>Customer</Label>
            <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
              <option value="">Select Customer</option>
              {customers.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.code})
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label>Invoice Date</Label>
            <Input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
            />
          </div>

          <div></div>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Line Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto mb-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Discount 1 %</TableHead>
                    <TableHead>Discount 2 %</TableHead>
                    <TableHead>Tax</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lineItems.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Select
                          value={item.itemCode}
                          onValueChange={(value) => updateLineItem(index, 'itemCode', value)}
                        >
                          <option value="">Select Item</option>
                          {items.map((i) => (
                            <option key={i.code} value={i.code}>
                              {i.name}
                            </option>
                          ))}
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            updateLineItem(index, 'quantity', parseFloat(e.target.value))
                          }
                          className="w-16"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={item.price}
                          onChange={(e) =>
                            updateLineItem(index, 'price', parseFloat(e.target.value))
                          }
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={item.discount1}
                          onChange={(e) =>
                            updateLineItem(index, 'discount1', parseFloat(e.target.value))
                          }
                          className="w-16"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={item.discount2}
                          onChange={(e) =>
                            updateLineItem(index, 'discount2', parseFloat(e.target.value))
                          }
                          className="w-16"
                        />
                      </TableCell>
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={item.hasTax}
                          onChange={(e) => updateLineItem(index, 'hasTax', e.target.checked)}
                        />
                      </TableCell>
                      <TableCell className="font-semibold">
                        {item.total.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeLineItem(index)}
                        >
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <Button onClick={addLineItem} variant="outline" className="mb-4">
              Add Line Item
            </Button>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Invoice Discounts</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div>
              <Label>Discount 1 %</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={invoiceDiscount1}
                onChange={(e) => setInvoiceDiscount1(parseFloat(e.target.value))}
              />
            </div>
            <div>
              <Label>Discount 2 %</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={invoiceDiscount2}
                onChange={(e) => setInvoiceDiscount2(parseFloat(e.target.value))}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-lg">
              <span>Subtotal:</span>
              <span>{subtotal.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م</span>
            </div>
            <div className="flex justify-between text-lg text-red-600">
              <span>Total Discount:</span>
              <span>
                -{totalDiscount.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م
              </span>
            </div>
            <div className="flex justify-between text-2xl font-bold border-t pt-2">
              <span>Total:</span>
              <span>{total.toLocaleString('en-US', { maximumFractionDigits: 2 })} ج.م</span>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-2 flex-wrap">
          <Button onClick={handleCreateInvoice} className="bg-blue-600 hover:bg-blue-700">
            Create Invoice
          </Button>
          <Button
            onClick={() => {
              if (lineItems.length === 0) {
                alert('Please add items first');
                return;
              }
              const customer = customers.find((c) => c.code === selectedCustomer);
              const invoiceData = {
                invoiceNumber: `INV-${Date.now()}`,
                date: invoiceDate,
                partyName: customer?.name || '',
                partyCode: selectedCustomer,
                items: lineItems,
                subtotal,
                totalDiscount,
                tax: 0,
                total,
              };
              PDFGenerator.printInvoice(invoiceData);
            }}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Print Invoice
          </Button>
          <Button
            onClick={() => {
              if (lineItems.length === 0) {
                alert('Please add items first');
                return;
              }
              const customer = customers.find((c) => c.code === selectedCustomer);
              const invoiceData = {
                invoiceNumber: `INV-${Date.now()}`,
                date: invoiceDate,
                partyName: customer?.name || '',
                partyCode: selectedCustomer,
                items: lineItems,
                subtotal,
                totalDiscount,
                tax: 0,
                total,
              };
              PDFGenerator.downloadInvoiceHTML(invoiceData);
            }}
            className="bg-green-600 hover:bg-green-700"
          >
            Export HTML
          </Button>
          <Button
            onClick={() => {
              if (lineItems.length === 0) {
                alert('Please add items first');
                return;
              }
              const customer = customers.find((c) => c.code === selectedCustomer);
              const invoiceData = {
                invoiceNumber: `INV-${Date.now()}`,
                date: invoiceDate,
                partyName: customer?.name || '',
                partyCode: selectedCustomer,
                items: lineItems,
                subtotal,
                totalDiscount,
                tax: 0,
                total,
              };
              PDFGenerator.downloadInvoiceCSV(invoiceData);
            }}
            className="bg-orange-600 hover:bg-orange-700"
          >
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setLineItems([]);
              setSelectedCustomer('');
              setInvoiceDiscount1(0);
              setInvoiceDiscount2(0);
            }}
          >
            Clear
          </Button>
        </div>
      </div>
    </div>
  );
}
