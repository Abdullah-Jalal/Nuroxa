import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const res = await fetch("http://localhost:8080/api/orders", {
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ success: false, message: "Failed to fetch orders from backend" }, { status: res.status });
    }
    const data = await res.json();
    if (!data.success || !data.orders) {
      return NextResponse.json({ success: false, message: "Invalid response from backend" }, { status: 500 });
    }

    const backendOrders = data.orders;
    const userCache = new Map<string, { name: string; email: string }>();

    const mappedOrders = await Promise.all(
      backendOrders.map(async (order: any) => {
        let customerInfo = { name: "Guest Customer", email: "customer@nuroxa.com" };

        if (order.userId) {
          if (userCache.has(order.userId)) {
            customerInfo = userCache.get(order.userId)!;
          } else {
            try {
              const userRes = await fetch(`http://localhost:8080/api/users/${order.userId}`);
              if (userRes.ok) {
                const userData = await userRes.json();
                if (userData.success && userData.user) {
                  customerInfo = {
                    name: userData.user.name || "Guest Customer",
                    email: userData.user.email || "customer@nuroxa.com",
                  };
                  userCache.set(order.userId, customerInfo);
                }
              }
            } catch (e) {
              console.error(`Failed to fetch user ${order.userId}`, e);
            }
          }
        }

        // Title-case status (e.g. "PENDING" -> "Pending")
        let normalizedStatus = "Pending";
        if (order.status) {
          const s = order.status.toLowerCase();
          normalizedStatus = s.charAt(0).toUpperCase() + s.slice(1);
        }

        return {
          _id: order.id,
          orderId: order.id,
          createdAt: order.createdAt,
          customer: {
            fullName: customerInfo.name,
            email: customerInfo.email,
          },
          pricing: {
            total: order.totalAmount,
          },
          paymentMethod: order.paymentMethod,
          items: order.items || [],
          orderStatus: normalizedStatus,
        };
      })
    );

    // Sort by createdAt descending
    mappedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ success: true, orders: mappedOrders }, { status: 200 });
  } catch (error: any) {
    console.error("GET admin orders error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const { orderId, orderStatus } = await req.json();
    if (!orderId || !orderStatus) {
      return NextResponse.json({ success: false, message: "orderId and orderStatus are required" }, { status: 400 });
    }

    const backendStatus = orderStatus.toUpperCase();

    const res = await fetch(`http://localhost:8080/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: backendStatus }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      return NextResponse.json(
        { success: false, message: errorData.message || "Failed to update status on backend" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json({ success: true, order: data.order }, { status: 200 });
  } catch (error: any) {
    console.error("PATCH admin orders error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
