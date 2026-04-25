import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MoreVertical } from "lucide-react";

const mockUsers = [
  { id: "1", name: "Rahul Sharma", email: "rahul@email.com", orders: 5, spent: 12450, joined: "2026-01-15", role: "Customer" },
  { id: "2", name: "Vikram Singh", email: "vikram@email.com", orders: 3, spent: 7890, joined: "2026-02-08", role: "Customer" },
  { id: "3", name: "Arjun Patel", email: "arjun@email.com", orders: 8, spent: 21340, joined: "2025-11-22", role: "Customer" },
  { id: "4", name: "Admin User", email: "admin@shreejii.com", orders: 0, spent: 0, joined: "2025-10-01", role: "Admin" },
  { id: "5", name: "Karan Mehta", email: "karan@email.com", orders: 2, spent: 4598, joined: "2026-03-01", role: "Customer" },
  { id: "6", name: "Deepak Joshi", email: "deepak@email.com", orders: 6, spent: 15670, joined: "2025-12-10", role: "Customer" },
];

const AdminUsers = () => {
  const [search, setSearch] = useState("");

  const filtered = mockUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl text-foreground">Users</h2>
        <p className="text-sm text-muted-foreground">{mockUsers.length} registered users</p>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Orders</th>
                  <th className="px-4 py-3 font-medium">Total Spent</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{user.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === "Admin"
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">{user.orders}</td>
                    <td className="px-4 py-3">₹{user.spent.toLocaleString()}</td>
                    <td className="px-4 py-3 text-muted-foreground">{user.joined}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical size={14} />
                      </Button>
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

export default AdminUsers;
