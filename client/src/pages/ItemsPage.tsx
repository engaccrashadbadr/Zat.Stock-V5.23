import { useEffect, useState } from 'react';
import { itemsModule } from '@/lib/modules/itemsModule';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ItemsPage() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const allItems = itemsModule.getAllItems();
    setItems(allItems);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8" dir="rtl">\n      <div className="max-w-7xl mx-auto">\n        <h1 className="text-3xl font-bold mb-8">Items Management</h1>\n        <Card>\n          <CardHeader>\n            <CardTitle>Items ({items.length})</CardTitle>\n          </CardHeader>\n          <CardContent>\n            <div className="overflow-x-auto">\n              <table className="w-full text-sm">\n                <thead>\n                  <tr className="border-b">\n                    <th className="text-left p-2">Name</th>\n                    <th className="text-left p-2">Code</th>\n                    <th className="text-left p-2">Unit</th>\n                    <th className="text-left p-2">Purchase</th>\n                    <th className="text-left p-2">Sale</th>\n                    <th className="text-left p-2">Balance</th>\n                  </tr>\n                </thead>\n                <tbody>\n                  {items.map((item) => (\n                    <tr key={item.code} className="border-b hover:bg-gray-50">\n                      <td className="p-2">{item.name}</td>\n                      <td className="p-2">{item.code}</td>\n                      <td className="p-2">{item.unit}</td>\n                      <td className="p-2">{item.purchasePrice}</td>\n                      <td className="p-2">{item.salePrice}</td>\n                      <td className="p-2 bg-green-50">{item.openingBalance}</td>\n                    </tr>\n                  ))}\n                </tbody>\n              </table>\n            </div>\n          </CardContent>\n        </Card>\n      </div>\n    </div>\n  );\n}
