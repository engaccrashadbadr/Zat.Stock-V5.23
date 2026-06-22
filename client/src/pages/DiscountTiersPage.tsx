import { useEffect, useState } from 'react';
import { discountTiersModule } from '@/lib/modules/discountTiersModule';
import { partiesModule } from '@/lib/modules/partiesModule';
import { itemsModule } from '@/lib/modules/itemsModule';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function DiscountTiersPage() {
  const [tiers, setTiers] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [isAddingTier, setIsAddingTier] = useState(false);
  const [formData, setFormData] = useState({
    customerCode: '',
    itemCode: '',
    discountPercentage: 0,
    discountType: 'item' as 'item' | 'invoice',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setTiers(discountTiersModule.getAllDiscountTiers());
    setCustomers(partiesModule.getAllCustomers());
    setItems(itemsModule.getAllItems());
  };

  const handleAddTier = () => {
    try {
      discountTiersModule.addDiscountTier(
        formData.customerCode,
        formData.discountPercentage,
        formData.discountType === 'item' ? formData.itemCode : undefined,
        formData.discountType
      );

      setFormData({
        customerCode: '',
        itemCode: '',
        discountPercentage: 0,
        discountType: 'item',
      });

      setIsAddingTier(false);
      loadData();
    } catch (error) {
      console.error('Error adding discount tier:', error);
    }
  };

  const handleDeleteTier = (tierId: string) => {
    try {
      discountTiersModule.deleteDiscountTier(tierId);
      loadData();
    } catch (error) {
      console.error('Error deleting tier:', error);
    }
  };

  const handleToggleTier = (tierId: string) => {
    try {
      discountTiersModule.toggleDiscountTier(tierId);
      loadData();
    } catch (error) {
      console.error('Error toggling tier:', error);
    }
  };

  const getCustomerName = (code: string) => {
    const customer = customers.find((c) => c.code === code);
    return customer?.name || code;
  };

  const getItemName = (code: string) => {
    const item = items.find((i) => i.code === code);
    return item?.name || code;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Discount Tiers</h1>
            <p className="text-gray-600">Manage customer discount slices</p>
          </div>
          <Button
            onClick={() => setIsAddingTier(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Add Discount Tier
          </Button>
        </div>

        <Dialog open={isAddingTier} onOpenChange={setIsAddingTier}>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>Add New Discount Tier</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Customer</Label>
                <Select
                  value={formData.customerCode}
                  onValueChange={(value) =>
                    setFormData({ ...formData, customerCode: value })
                  }
                >
                  <option value="">Select Customer</option>
                  {customers.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <Label>Discount Type</Label>
                <Select
                  value={formData.discountType}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, discountType: value })
                  }
                >
                  <option value="item">Item Discount</option>
                  <option value="invoice">Invoice Discount</option>
                </Select>
              </div>

              {formData.discountType === 'item' && (
                <div>
                  <Label>Item</Label>
                  <Select
                    value={formData.itemCode}
                    onValueChange={(value) =>
                      setFormData({ ...formData, itemCode: value })
                    }
                  >
                    <option value="">Select Item</option>
                    {items.map((i) => (
                      <option key={i.code} value={i.code}>
                        {i.name} ({i.code})
                      </option>
                    ))}
                  </Select>
                </div>
              )}

              <div>
                <Label>Discount Percentage</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.discountPercentage}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      discountPercentage: parseFloat(e.target.value),
                    })
                  }
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setIsAddingTier(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddTier} className="bg-blue-600">
                  Save
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Card>
          <CardHeader>
            <CardTitle>Discount Tiers ({tiers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">Customer</TableHead>
                    <TableHead className="text-right">Item</TableHead>
                    <TableHead className="text-right">Type</TableHead>
                    <TableHead className="text-right">Discount %</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tiers.map((tier) => (
                    <TableRow key={tier.id}>
                      <TableCell>{getCustomerName(tier.customerCode)}</TableCell>
                      <TableCell>
                        {tier.itemCode ? getItemName(tier.itemCode) : 'All Items'}
                      </TableCell>
                      <TableCell className="capitalize">{tier.discountType}</TableCell>
                      <TableCell className="font-semibold">{tier.discountPercentage}%</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded text-sm ${
                            tier.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {tier.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleTier(tier.id)}
                          >
                            {tier.isActive ? 'Disable' : 'Enable'}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteTier(tier.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
