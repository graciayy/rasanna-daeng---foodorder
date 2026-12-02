import {
  canTransitionOrderStatus,
  canTransitionPaymentStatus,
  calculateOrderPricing,
  generateOrderNumber,
} from '../server/orderLogic.ts';
import {
  Category,
  Order,
  OrderItem,
  OrderStatusHistory,
  PaymentStatus,
  Product,
  User,
} from '../types/index.ts';
import { demoCategories, demoProducts, demoPromotions, demoSettings, demoTables } from './catalog.ts';

interface DemoUser extends User {
  password: string;
}

const users: DemoUser[] = [
  { id: 'user-admin-1', name: 'Admin Rasanna Daeng', email: 'admin@rasannadaeng.com', phone: '081234567890', password: 'admin123', role: 'admin', createdAt: '2026-11-10T00:00:00.000Z' },
  { id: 'user-cust-1', name: 'Andi Tenri Daeng', email: 'customer@rasannadaeng.com', phone: '082198765432', password: 'daeng123', role: 'customer', createdAt: '2026-11-10T00:00:00.000Z' },
];
const tokens = new Map<string, string>();
const products = demoProducts.map((product) => ({ ...product }));
const categories = demoCategories.map((category) => ({ ...category }));
const promotions = demoPromotions.map((promotion) => ({ ...promotion }));
const settings = { ...demoSettings };
const orders: Order[] = [];

const now = new Date().toISOString();
orders.push({
  id: 'order-seed-1',
  orderNumber: 'RD-20261110-8812',
  userId: 'user-cust-1',
  customerName: 'Andi Tenri Daeng',
  customerPhone: '082198765432',
  serviceType: 'dine_in',
  tableNumber: 'Meja 04',
  notes: 'Kuah coto kental, sambal dipisah',
  subtotal: 86000,
  discount: 8600,
  discountCode: 'EWAKO10',
  total: 77400,
  status: 'preparing',
  paymentMethod: 'qris',
  paymentStatus: 'paid',
  createdAt: new Date(Date.now() - 3600000).toISOString(),
  updatedAt: now,
  items: [
    { id: 'seed-item-1', orderId: 'order-seed-1', productId: 'prod-1', productName: 'Ewako Coto', price: 38000, quantity: 2, notes: 'Daging campur empuk', subtotal: 76000 },
    { id: 'seed-item-2', orderId: 'order-seed-1', productId: 'prod-16', productName: 'Daeng Teh Tarik', price: 10000, quantity: 1, notes: 'Dingin sedikit manis', subtotal: 10000 },
  ],
  statusHistory: [
    { id: 'seed-history-1', orderId: 'order-seed-1', status: 'preparing', paymentStatus: 'paid', actorName: 'Admin Rasanna Daeng', actorRole: 'admin', note: 'Pembayaran QRIS diverifikasi, pesanan diteruskan ke dapur', createdAt: now },
  ],
});

const nativeFetch = globalThis.fetch.bind(globalThis);
export const isPagesDemo = import.meta.env.BASE_URL !== '/';

type JsonObject = Record<string, unknown>;

function response(data: unknown, status = 200, contentType = 'application/json'): Response {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  return new Response(body, { status, headers: { 'Content-Type': contentType } });
}

function error(message: string, status = 400): Response {
  return response({ error: message }, status);
}

async function requestBody(request: Request): Promise<JsonObject> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === 'object' && !Array.isArray(body) ? body as JsonObject : {};
  } catch {
    return {};
  }
}

function getUser(request: Request): DemoUser | undefined {
  const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  const userId = token ? tokens.get(token) : undefined;
  return users.find((user) => user.id === userId);
}

function demoUser(user: DemoUser): User {
  const { password: _password, ...publicUser } = user;
  return publicUser;
}

function authError(request: Request, adminOnly = false): Response | undefined {
  const user = getUser(request);
  if (!user) return error('Silakan login terlebih dahulu', 401);
  if (adminOnly && user.role !== 'admin') return error('Akses ditolak: Hanya admin yang diizinkan', 403);
  return undefined;
}

function orderDetails(order: Order): Order {
  return {
    ...order,
    items: order.items?.map((item) => ({
      ...item,
      imageUrl: products.find((product) => product.id === item.productId)?.imageUrl,
    })),
    statusHistory: [...(order.statusHistory || [])],
  };
}

function makeHistory(order: Order, actor: DemoUser, note: string, paymentStatus: PaymentStatus = order.paymentStatus): OrderStatusHistory {
  return {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    orderId: order.id,
    status: order.status,
    paymentStatus,
    actorName: actor.name,
    actorRole: actor.role,
    note,
    createdAt: new Date().toISOString(),
  };
}

function dashboardStats() {
  const today = new Date().toISOString().slice(0, 10);
  const paidOrders = orders.filter((order) => order.paymentStatus === 'paid');
  const salesChart = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const dateKey = date.toISOString().slice(0, 10);
    const dayOrders = paidOrders.filter((order) => order.createdAt.startsWith(dateKey));
    return { date: dateKey, revenue: dayOrders.reduce((sum, order) => sum + order.total, 0), orderCount: dayOrders.length };
  });
  const bestSellers = new Map<string, { productName: string; quantity: number; revenue: number }>();
  for (const order of paidOrders) {
    for (const item of order.items || []) {
      const current = bestSellers.get(item.productName) || { productName: item.productName, quantity: 0, revenue: 0 };
      current.quantity += item.quantity;
      current.revenue += item.subtotal;
      bestSellers.set(item.productName, current);
    }
  }
  return {
    totalOrders: orders.length,
    todayOrders: orders.filter((order) => order.createdAt.startsWith(today)).length,
    verifiedRevenue: paidOrders.reduce((sum, order) => sum + order.total, 0),
    pendingOrdersCount: orders.filter((order) => order.status === 'pending').length,
    activeProductsCount: products.filter((product) => product.isAvailable).length,
    salesChart,
    topSellingProducts: [...bestSellers.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5),
    recentOrders: [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6).map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      serviceType: order.serviceType,
      tableNumber: order.tableNumber,
      total: order.total,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
    })),
  };
}

async function handleDemoRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const apiPath = url.pathname.slice(url.pathname.indexOf('/api') + 4) || '/';
  const method = request.method.toUpperCase();
  const body = method === 'GET' || method === 'HEAD' ? {} : await requestBody(request);
  const text = (key: string, fallback = ''): string => typeof body[key] === 'string' ? body[key] as string : fallback;
  const number = (key: string, fallback = 0): number => Number.isFinite(Number(body[key])) ? Number(body[key]) : fallback;
  const boolean = (key: string): boolean => body[key] === true || body[key] === 'true' || body[key] === 1;
  const currentUser = getUser(request);

  if (apiPath === '/network-info' && method === 'GET') {
    return response({ port: location.port || '443', localIps: [], laptopUrl: location.origin, phoneUrls: [] });
  }
  if (apiPath === '/categories' && method === 'GET') {
    return response({ categories: categories.filter((category) => category.isActive) });
  }
  if (apiPath === '/products' && method === 'GET') {
    const category = url.searchParams.get('category');
    const search = url.searchParams.get('search')?.toLowerCase();
    const availableOnly = ['true', '1'].includes(url.searchParams.get('availableOnly') || '');
    const featuredOnly = ['true', '1'].includes(url.searchParams.get('featured') || '');
    const filtered = products.filter((product) => {
      const categoryMatches = !category || category === 'all' || product.categoryId === category || categories.find((item) => item.id === product.categoryId)?.slug === category;
      const searchMatches = !search || `${product.name} ${product.description}`.toLowerCase().includes(search);
      return categoryMatches && searchMatches && (!availableOnly || product.isAvailable) && (!featuredOnly || product.isFeatured);
    }).sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.createdAt.localeCompare(b.createdAt));
    return response({ products: filtered });
  }
  if (apiPath.startsWith('/products/') && method === 'GET') {
    const product = products.find((item) => item.id === apiPath.split('/')[2]);
    return product ? response({ product }) : error('Produk tidak ditemukan', 404);
  }
  if (apiPath === '/auth/register' && method === 'POST') {
    const name = text('name').trim();
    const email = text('email').trim().toLowerCase();
    const phone = text('phone').trim();
    const password = text('password');
    if (!name || !email || !phone || !password) return error('Semua field wajib diisi');
    if (password.length < 6) return error('Password minimal 6 karakter');
    if (users.some((user) => user.email === email)) return error('Email sudah terdaftar. Silakan login.');
    const user: DemoUser = { id: `user-${Date.now()}`, name, email, phone, password, role: 'customer', createdAt: new Date().toISOString() };
    users.push(user);
    const token = `demo-${crypto.randomUUID()}`;
    tokens.set(token, user.id);
    return response({ success: true, token, user: demoUser(user) });
  }
  if (apiPath === '/auth/login' && method === 'POST') {
    const email = text('email').trim().toLowerCase();
    const user = users.find((item) => item.email === email && item.password === text('password'));
    if (!user) return error('Email atau password salah');
    const token = `demo-${crypto.randomUUID()}`;
    tokens.set(token, user.id);
    return response({ success: true, token, user: demoUser(user) });
  }
  if (apiPath === '/auth/me' && method === 'GET') {
    return currentUser ? response({ user: demoUser(currentUser) }) : error('Sesi login tidak valid atau sudah kedaluwarsa', 401);
  }
  if (apiPath === '/promotions' && method === 'GET') {
    return response({ promotions: promotions.filter((promotion) => promotion.isActive).map((promotion) => ({
      ...promotion,
      discount_type: promotion.discountType,
      discount_value: promotion.discountValue,
      min_spend: promotion.minSpend,
      max_discount: promotion.maxDiscount,
      used_count: promotion.usedCount,
      is_active: Number(promotion.isActive),
    })) });
  }
  if (apiPath === '/promotions/verify' && method === 'POST') {
    const promo = promotions.find((item) => item.code.toLowerCase() === text('code').trim().toLowerCase() && item.isActive);
    if (!promo) return error('Kode voucher tidak ditemukan atau sudah tidak aktif', 404);
    const pricing = calculateOrderPricing([{ price: number('subtotal'), quantity: 1 }], promo);
    if (pricing.discountError) return error(pricing.discountError);
    return response({ valid: true, code: promo.code, discount: pricing.discount, minSpend: promo.minSpend, discountType: promo.discountType, discountValue: promo.discountValue });
  }
  if (apiPath === '/tables' && method === 'GET') {
    return response({ tables: demoTables });
  }
  if (apiPath === '/settings' && method === 'GET') {
    return response({ settings });
  }
  if (apiPath === '/settings' && method === 'PUT') {
    const denied = authError(request, true);
    if (denied) return denied;
    Object.assign(settings, body);
    return response({ success: true });
  }
  if (apiPath === '/upload' && method === 'POST') {
    const dataUrl = text('dataUrl');
    if (!dataUrl.startsWith('data:image/')) return error('Format data gambar tidak valid');
    if (dataUrl.length > 7 * 1024 * 1024) return error('Ukuran file maksimal 5MB');
    return response({ success: true, url: dataUrl });
  }
  if (apiPath === '/orders' && method === 'POST') {
    const denied = authError(request);
    if (denied) return denied;
    const itemsInput = Array.isArray(body.items) ? body.items : [];
    if (itemsInput.length === 0) return error('Keranjang pesanan masih kosong');
    const customerName = text('customerName').trim();
    const customerPhone = text('customerPhone').trim();
    const serviceType = text('serviceType');
    const paymentMethod = text('paymentMethod');
    if (!customerName || !customerPhone) return error('Nama dan nomor WhatsApp wajib diisi');
    if (serviceType === 'dine_in' && !text('tableNumber')) return error('Nomor meja wajib dipilih untuk pesanan Dine-in');
    if (paymentMethod !== 'cash' && paymentMethod !== 'qris') return error('Metode pembayaran tidak valid');
    const verifiedItems: OrderItem[] = [];
    for (const rawItem of itemsInput) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const item = rawItem as JsonObject;
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) return error('Produk tidak ditemukan');
      if (!product.isAvailable) return error(`Maaf, produk "${product.name}" saat ini sedang habis`);
      const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
      verifiedItems.push({
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderId: '',
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity,
        notes: typeof item.notes === 'string' ? item.notes.trim() : '',
        subtotal: product.price * quantity,
      });
    }
    const promoCode = text('discountCode').trim();
    const promotion = promotions.find((item) => item.code.toLowerCase() === promoCode.toLowerCase() && item.isActive);
    const pricing = calculateOrderPricing(verifiedItems, promotion);
    const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const createdAt = new Date().toISOString();
    const paymentStatus: PaymentStatus = paymentMethod === 'cash' ? 'unpaid' : 'pending_verification';
    const user = currentUser!;
    const newOrder: Order = {
      id: orderId,
      orderNumber: generateOrderNumber(),
      userId: user.id,
      customerName,
      customerPhone,
      serviceType: serviceType === 'dine_in' ? 'dine_in' : 'takeaway',
      tableNumber: serviceType === 'dine_in' ? text('tableNumber') : null,
      notes: text('notes').trim(),
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      discountCode: pricing.appliedCode || null,
      total: pricing.total,
      status: 'pending',
      paymentMethod,
      paymentStatus,
      createdAt,
      updatedAt: createdAt,
      items: verifiedItems.map((item) => ({ ...item, orderId })),
      statusHistory: [],
    };
    newOrder.statusHistory = [makeHistory(newOrder, user, 'Pesanan berhasil dibuat oleh pelanggan')];
    orders.unshift(newOrder);
    if (pricing.appliedCode && promotion) promotion.usedCount += 1;
    return response({ success: true, order: { id: newOrder.id, orderNumber: newOrder.orderNumber, total: pricing.total, subtotal: pricing.subtotal, discount: pricing.discount, paymentMethod, paymentStatus, status: 'pending' } });
  }
  if (apiPath === '/orders' && method === 'GET') {
    const denied = authError(request);
    if (denied) return denied;
    const listedOrders = orders.filter((order) =>
      (currentUser!.role === 'admin' || order.userId === currentUser!.id) &&
      (!url.searchParams.get('status') || url.searchParams.get('status') === 'all' || order.status === url.searchParams.get('status')) &&
      (!url.searchParams.get('serviceType') || url.searchParams.get('serviceType') === 'all' || order.serviceType === url.searchParams.get('serviceType')) &&
      (!url.searchParams.get('paymentStatus') || url.searchParams.get('paymentStatus') === 'all' || order.paymentStatus === url.searchParams.get('paymentStatus'))
    ).map((order) => ({ ...orderDetails(order), itemCount: order.items?.length || 0 }));
    return response({ orders: listedOrders });
  }
  const orderMatch = apiPath.match(/^\/orders\/([^/]+)(?:\/(status|payment|payment-proof))?$/);
  if (orderMatch) {
    const order = orders.find((item) => item.id === orderMatch[1]);
    if (method === 'GET' && !orderMatch[2]) {
      const denied = authError(request);
      if (denied) return denied;
      if (!order) return error('Pesanan tidak ditemukan', 404);
      if (currentUser!.role !== 'admin' && order.userId !== currentUser!.id) return error('Akses ditolak', 403);
      return response({ order: orderDetails(order) });
    }
    if (method === 'PATCH' && orderMatch[2] === 'status') {
      const denied = authError(request, true);
      if (denied) return denied;
      if (!order) return error('Pesanan tidak ditemukan', 404);
      const nextStatus = text('status') as Order['status'];
      if (!canTransitionOrderStatus(order.status, nextStatus)) return error(`Transisi status tidak diizinkan dari "${order.status}" ke "${nextStatus}"`);
      order.status = nextStatus;
      order.cancelReason = text('cancelReason') || order.cancelReason;
      order.updatedAt = new Date().toISOString();
      order.statusHistory?.push(makeHistory(order, currentUser!, text('note') || `Status pesanan diubah menjadi ${nextStatus}`));
      return response({ success: true, status: nextStatus });
    }
    if (method === 'PATCH' && orderMatch[2] === 'payment') {
      const denied = authError(request, true);
      if (denied) return denied;
      if (!order) return error('Pesanan tidak ditemukan', 404);
      const nextStatus = text('paymentStatus') as PaymentStatus;
      if (!canTransitionPaymentStatus(order.paymentStatus, nextStatus)) return error('Transisi status pembayaran tidak diizinkan');
      order.paymentStatus = nextStatus;
      order.verifiedBy = currentUser!.name;
      order.verifiedAt = new Date().toISOString();
      order.updatedAt = order.verifiedAt;
      order.statusHistory?.push(makeHistory(order, currentUser!, text('note') || 'Pembayaran diverifikasi admin', nextStatus));
      return response({ success: true, paymentStatus: nextStatus });
    }
    if (method === 'POST' && orderMatch[2] === 'payment-proof') {
      const denied = authError(request);
      if (denied) return denied;
      if (!order) return error('Pesanan tidak ditemukan', 404);
      if (currentUser!.role !== 'admin' && order.userId !== currentUser!.id) return error('Akses ditolak', 403);
      order.paymentProofUrl = text('proofUrl');
      order.paymentStatus = 'pending_verification';
      order.updatedAt = new Date().toISOString();
      order.statusHistory?.push(makeHistory(order, currentUser!, 'Pelanggan mengunggah bukti pembayaran QRIS.', 'pending_verification'));
      return response({ success: true, paymentStatus: 'pending_verification' });
    }
  }
  if (apiPath === '/admin/dashboard' && method === 'GET') {
    const denied = authError(request, true);
    return denied || response({ stats: dashboardStats() });
  }
  if (apiPath === '/admin/customers' && method === 'GET') {
    const denied = authError(request, true);
    if (denied) return denied;
    const customers = users.filter((user) => user.role === 'customer').map((user) => {
      const customerOrders = orders.filter((order) => order.userId === user.id);
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        createdAt: user.createdAt,
        totalOrders: customerOrders.length,
        totalSpent: customerOrders.filter((order) => order.paymentStatus === 'paid').reduce((sum, order) => sum + order.total, 0),
      };
    });
    return response({ customers });
  }
  if (apiPath === '/admin/reports' && method === 'GET') {
    const denied = authError(request, true);
    if (denied) return denied;
    if (url.searchParams.get('format') === 'csv') {
      const rows = [
        'Nomor Pesanan,Tanggal,Pelanggan,WhatsApp,Layanan,Meja,Subtotal,Diskon,Total,Metode Pembayaran,Status Pembayaran,Status Pesanan',
        ...orders.map((order) => [order.orderNumber, order.createdAt, order.customerName, order.customerPhone, order.serviceType, order.tableNumber || '-', order.subtotal, order.discount, order.total, order.paymentMethod, order.paymentStatus, order.status].map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
      ];
      return response(rows.join('\n'), 200, 'text/csv');
    }
    const paidOrders = orders.filter((order) => order.paymentStatus === 'paid');
    return response({ summary: { totalTransactions: orders.length, paidTransactions: paidOrders.length, totalRevenue: paidOrders.reduce((sum, order) => sum + order.total, 0) }, orders });
  }
  if (apiPath === '/products' && method === 'POST') {
    const denied = authError(request, true);
    if (denied) return denied;
    const category = categories.find((item) => item.id === text('categoryId'));
    if (!category || !text('name').trim() || !number('price')) return error('Kategori, nama produk, dan harga wajib diisi');
    const product: Product = {
      id: `prod-${Date.now()}`,
      categoryId: category.id,
      categoryName: category.name,
      name: text('name').trim(),
      description: text('description'),
      price: number('price'),
      imageUrl: text('imageUrl'),
      isAvailable: boolean('isAvailable'),
      isFeatured: boolean('isFeatured'),
      tag: text('tag'),
      stock: number('stock', 999),
      createdAt: new Date().toISOString(),
    };
    products.push(product);
    return response({ success: true, productId: product.id });
  }
  const productMatch = apiPath.match(/^\/products\/([^/]+)(?:\/availability)?$/);
  if (productMatch && method !== 'GET') {
    const denied = authError(request, true);
    if (denied) return denied;
    const product = products.find((item) => item.id === productMatch[1]);
    if (!product) return error('Produk tidak ditemukan', 404);
    if (method === 'DELETE') {
      products.splice(products.indexOf(product), 1);
      return response({ success: true });
    }
    if (method === 'PATCH' && apiPath.endsWith('/availability')) {
      product.isAvailable = boolean('isAvailable');
      return response({ success: true, isAvailable: product.isAvailable });
    }
    if (method === 'PUT') {
      const category = categories.find((item) => item.id === text('categoryId'));
      Object.assign(product, body, category ? { categoryName: category.name } : {});
      return response({ success: true });
    }
  }
  if (apiPath === '/categories' && method === 'POST') {
    const denied = authError(request, true);
    if (denied) return denied;
    const name = text('name').trim();
    const slug = text('slug').trim();
    if (!name || !slug) return error('Nama dan slug kategori wajib diisi');
    const category: Category = { id: `cat-${Date.now()}`, name, slug, displayOrder: number('displayOrder'), icon: text('icon', 'Utensils'), isActive: true };
    categories.push(category);
    return response({ success: true, id: category.id });
  }
  const categoryMatch = apiPath.match(/^\/categories\/([^/]+)$/);
  if (categoryMatch && method === 'DELETE') {
    const denied = authError(request, true);
    if (denied) return denied;
    if (products.some((product) => product.categoryId === categoryMatch[1])) return error('Kategori masih memiliki produk, tidak dapat dihapus');
    const index = categories.findIndex((category) => category.id === categoryMatch[1]);
    if (index >= 0) categories.splice(index, 1);
    return response({ success: true });
  }
  return error('Endpoint demo tidak ditemukan', 404);
}

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (!isPagesDemo) return nativeFetch(input, init);

  const request = new Request(input, init);
  const url = new URL(request.url);
  if (!url.pathname.includes('/api/')) return nativeFetch(input, init);
  return handleDemoRequest(request);
}
