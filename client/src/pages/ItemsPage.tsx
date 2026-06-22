import { useEffect, useState } from 'react';
import { itemsModule } from '@/lib/modules/itemsModule';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ItemsPage() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const allItems = itemsModule.getAllItems();
    setItems(allItems);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Items Management</h1>
        <Card>
          <CardHeader>
            <CardTitle>Items ({items.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Code</th>
                    <th className="text-left p-2">Unit</th>
                    <th className="text-left p-2">Purchase</th>
                    <th className="text-left p-2">Sale</th>
                    <th className="text-left p-2">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.code} className="border-b hover:bg-gray-50">
                      <td className="p-2">{item.name}</td>
                      <td className="p-2">{item.code}</td>
                      <td className="p-2">{item.unit}</td>
                      <td className="p-2">{item.purchasePrice}</td>
                      <td className="p-2">{item.salePrice}</td>
                      <td className="p-2 bg-green-50">{item.openingBalance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
