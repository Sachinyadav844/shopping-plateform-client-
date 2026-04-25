import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { products } from "../../data/products";
import {
  IndianRupee,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

const stats = [
  {
    label: "Total Revenue",
    value: "₹4,85,200",
    change: "+12.5%",
    icon: IndianRupee,
  },
  {
    label: "Total Orders",
    value: "248",
    change: "+8.2%",
    icon: ShoppingCart,
  },
  {
    label: "Total Customers",
    value: "1,024",
    change: "+15.3%",
    icon: Users,
  },
  {
    label: "Products",
    value: String(products.length),
    change: "Active",
    icon: Package,
  },
];

const recentOrders = [
  { id: "ORD-1024", customer: "Rahul Sharma", total: 3498, status: "Delivered", date: "2026-04-02" },
  { id: "ORD-1023", customer: "Vikram Singh", total: 2299, status: "Shipped", date: "2026-04-01" },
  { id: "ORD-1022", customer: "Arjun Patel", total: 4798, status: "Processing", date: "2026-03-31" },
  { id: "ORD-1021", customer: "Karan Mehta", total: 1499, status: "Delivered", date: "2026-03-30" },
  { id: "ORD-1020", customer: "Deepak Joshi", total: 5297, status: "Pending", date: "2026-03-29" },
];

const bestSellers = products.filter((p) => p.bestSeller).slice(0, 4);

const statusColor: Record<string, string> = {
  Delivered: "bg-green-100 text-green-700",
  Shipped: "bg-blue-100 text-blue-700",
  Processing: "bg-yellow-100 text-yellow-700",
  Pending: "bg-muted text-muted-foreground",
};

const Dashboard = () => {
  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-body">{stat.label}</p>
                  <p className="text-2xl font-heading font-bold text-foreground mt-1">{stat.value}</p>
                  <p className="text-xs text-secondary font-body mt-1 flex items-center gap-1">
                    <TrendingUp size={12} /> {stat.change}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon size={22} className="text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 font-medium">Order ID</th>
                    <th className="pb-2 font-medium">Customer</th>
                    <th className="pb-2 font-medium">Amount</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b last:border-0">
                      <td className="py-3 font-medium">{order.id}</td>
                      <td className="py-3">{order.customer}</td>
                      <td className="py-3">₹{order.total.toLocaleString()}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor[order.status]}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-muted-foreground">{order.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Best Sellers */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-lg">Best Sellers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {bestSellers.map((product) => (
              <div key={product.id} className="flex items-center gap-3">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{product.name}</p>
                  <p className="text-xs text-muted-foreground">
                    ₹{(product.discountPrice || product.price).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center text-xs text-secondary">
                  <ArrowUpRight size={12} />
                  <span>{product.reviewCount} sold</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
