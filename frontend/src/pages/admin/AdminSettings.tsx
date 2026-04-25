import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const AdminSettings = () => {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="font-heading text-xl text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground">Manage store configuration</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-base">Store Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Store Name</Label>
            <Input defaultValue="Shree Jii Clothing" />
          </div>
          <div className="space-y-2">
            <Label>Contact Email</Label>
            <Input defaultValue="contact@shreejiiclothing.com" />
          </div>
          <div className="space-y-2">
            <Label>Phone Number</Label>
            <Input defaultValue="+91 98765 43210" />
          </div>
          <Button variant="maroon">Save Changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-base">Shipping</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Free Shipping Threshold (₹)</Label>
            <Input type="number" defaultValue="1500" />
          </div>
          <div className="space-y-2">
            <Label>Standard Shipping Cost (₹)</Label>
            <Input type="number" defaultValue="99" />
          </div>
          <Button variant="maroon">Save Changes</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSettings;
