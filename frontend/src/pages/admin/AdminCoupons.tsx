import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const mockCoupons = [
  { id: "1", code: "WELCOME10", discount: 10, type: "percentage", expiry: "2026-06-30", active: true, usageCount: 45 },
  { id: "2", code: "FLAT200", discount: 200, type: "flat", expiry: "2026-05-15", active: true, usageCount: 22 },
  { id: "3", code: "SUMMER20", discount: 20, type: "percentage", expiry: "2026-08-31", active: true, usageCount: 8 },
  { id: "4", code: "DIWALI500", discount: 500, type: "flat", expiry: "2025-11-15", active: false, usageCount: 150 },
];

const AdminCoupons = () => {
  const { toast } = useToast();

  const handleDelete = (code: string) => {
    toast({ title: "Coupon deleted", description: `"${code}" removed. (Demo only)` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl text-foreground">Coupons</h2>
          <p className="text-sm text-muted-foreground">{mockCoupons.length} coupons total</p>
        </div>
        <Button variant="maroon" className="gap-2">
          <Plus size={16} /> Add Coupon
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Discount</th>
                  <th className="px-4 py-3 font-medium">Expiry</th>
                  <th className="px-4 py-3 font-medium">Used</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockCoupons.map((coupon) => (
                  <tr key={coupon.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono font-medium">{coupon.code}</td>
                    <td className="px-4 py-3">
                      {coupon.type === "percentage" ? `${coupon.discount}%` : `₹${coupon.discount}`}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{coupon.expiry}</td>
                    <td className="px-4 py-3">{coupon.usageCount} times</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          coupon.active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {coupon.active ? "Active" : "Expired"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleDelete(coupon.code)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminCoupons;
