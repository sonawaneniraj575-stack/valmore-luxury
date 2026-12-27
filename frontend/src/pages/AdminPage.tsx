import React, { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Package, 
  ShoppingBag, 
  Users, 
  TrendingUp,
  Search,
  Filter,
  Eye,
  ArrowLeft,
  Save,
  X
} from 'lucide-react';
import { toast } from 'sonner';

interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: 'watch' | 'perfume';
  price: number;
  originalPrice?: number;
  images: { url: string; alt: string; isPrimary: boolean }[];
  specifications: Record<string, string>;
  inventory: { quantity: number; trackInventory: boolean };
  isActive: boolean;
  isLimitedEdition: boolean;
  limitedEditionDetails?: { totalPieces: number; remainingPieces: number };
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  user: { firstName: string; lastName: string; email: string };
  items: Array<{
    product: { name: string; price: number };
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentStatus: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export default function AdminPage() {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // New Product Form State
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: 'watch' as 'watch' | 'perfume',
    subcategory: '',
    price: 0,
    originalPrice: 0,
    sku: '',
    imageUrl: '',
    specifications: {} as Record<string, string>,
    quantity: 0,
    isLimitedEdition: false,
    totalPieces: 0,
    tags: '',
    materials: ''
  });

  // Redirect if not admin
  if (!isAuthenticated || user?.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([loadProducts(), loadOrders()]);
    } catch (error) {
      console.error('Error loading admin data:', error);
      toast.error('Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await api.getProducts({ limit: 100 });
      
      if (response.success && response.data) {
        // Handle the response structure from the API
        const data = response.data as any;
        const productsData = data.products || data;
        setProducts(Array.isArray(productsData) ? productsData : []);
      } else {
        console.error('Failed to load products:', response.error);
        setProducts([]);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    }
  };

  const loadOrders = async () => {
    try {
      const response = await api.getOrders({ limit: 100 });
      
      if (response.success && response.data) {
        const data = response.data as any;
        const ordersData = data.orders || data;
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      } else {
        console.error('Failed to load orders:', response.error);
        setOrders([]);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      setOrders([]);
    }
  };

  const handleCreateProduct = async () => {
    // Enhanced validation with specific error messages
    const errors: string[] = [];
    if (!newProduct.name || newProduct.name.length < 2) errors.push('Name must be at least 2 characters');
    if (!newProduct.description || newProduct.description.length < 10) errors.push('Description must be at least 10 characters');
    if (!newProduct.sku || newProduct.sku.length < 3) errors.push('SKU must be at least 3 characters');
    if (!newProduct.imageUrl) errors.push('Image URL is required');
    if (!newProduct.price || newProduct.price <= 0) errors.push('Price must be greater than 0');
    
    if (errors.length > 0) {
      toast.error('Validation errors: ' + errors.join(', '));
      return;
    }

    try {
      const productData = {
        name: newProduct.name.trim(),
        description: newProduct.description.trim(),
        category: newProduct.category,
        subcategory: newProduct.subcategory?.trim() || undefined,
        price: newProduct.price,
        originalPrice: newProduct.originalPrice || undefined,
        sku: newProduct.sku.toUpperCase().trim(),
        currency: 'USD',
        images: [{
          url: newProduct.imageUrl.trim(),
          alt: newProduct.name.trim(),
          isPrimary: true
        }],
        specifications: Object.keys(newProduct.specifications).length > 0 ? 
          Object.entries(newProduct.specifications).map(([key, value]) => ({ key, value })) : [],
        inventory: {
          quantity: newProduct.quantity,
          trackInventory: true,
          lowStockThreshold: 5
        },
        isActive: true,
        isLimitedEdition: newProduct.isLimitedEdition,
        limitedEditionDetails: newProduct.isLimitedEdition ? {
          totalPieces: newProduct.totalPieces,
          remainingPieces: newProduct.totalPieces
        } : undefined,
        tags: newProduct.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        materials: newProduct.materials.split(',').map(material => material.trim()).filter(Boolean)
      };

      const response = await api.post('/products', productData);

      if (!response.success) {
        // Enhanced error handling to show specific validation errors
        const errorData = response.data as any;
        if (errorData?.details && Array.isArray(errorData.details)) {
          const validationErrors = errorData.details.map((err: any) => 
            `${err.field}: ${err.message}`
          ).join(', ');
          throw new Error(`Validation failed: ${validationErrors}`);
        } else {
          throw new Error(response.error || 'Failed to create product');
        }
      }

      toast.success('Product created successfully');
      setIsCreatingProduct(false);
      setNewProduct({
        name: '',
        description: '',
        category: 'watch',
        subcategory: '',
        price: 0,
        originalPrice: 0,
        sku: '',
        imageUrl: '',
        specifications: {},
        quantity: 0,
        isLimitedEdition: false,
        totalPieces: 0,
        tags: '',
        materials: ''
      });
      await loadProducts();
    } catch (error) {
      console.error('Error creating product:', error);
      toast.error('Failed to create product');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const response = await api.delete(`/products/${productId}`);

      if (!response.success) throw new Error(response.error || 'Failed to delete product');

      toast.success('Product deleted successfully');
      await loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Failed to delete product');
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      description: product.description,
      category: product.category as 'watch' | 'perfume',
      subcategory: '', // Not available in current Product interface
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      sku: product.slug || '', // Using slug as closest equivalent
      imageUrl: product.images?.[0]?.url || '',
      specifications: product.specifications || {},
      quantity: product.inventory?.quantity || 0,
      isLimitedEdition: product.isLimitedEdition,
      totalPieces: product.limitedEditionDetails?.totalPieces || 0,
      tags: product.tags?.join(', ') || '',
      materials: '' // Not available in current Product interface
    });
    setActiveTab('products');
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct) return;

    // Validation
    const errors: string[] = [];
    if (newProduct.name.length < 2) errors.push('Name must be at least 2 characters');
    if (newProduct.description.length < 10) errors.push('Description must be at least 10 characters');
    if (newProduct.sku.length < 3) errors.push('SKU must be at least 3 characters');
    if (!newProduct.imageUrl) errors.push('Image URL is required');
    if (newProduct.price <= 0) errors.push('Price must be greater than 0');
    if (!newProduct.materials.trim()) errors.push('Materials are required');
    
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return;
    }

    try {
      const updateData = {
        name: newProduct.name,
        description: newProduct.description,
        category: newProduct.category,
        subcategory: newProduct.subcategory || null,
        price: newProduct.price,
        originalPrice: newProduct.originalPrice || newProduct.price,
        sku: newProduct.sku.toUpperCase().replace(/[^A-Z0-9-]/g, ''),
        images: [{ url: newProduct.imageUrl, alt: newProduct.name }],
        specifications: newProduct.specifications,
        quantity: newProduct.quantity,
        materials: newProduct.materials.split(',').map(m => m.trim()).filter(Boolean),
        tags: newProduct.tags.split(',').map(t => t.trim()).filter(Boolean),
        isLimitedEdition: newProduct.isLimitedEdition,
        limitedEditionDetails: newProduct.isLimitedEdition ? {
          totalPieces: newProduct.totalPieces,
          remainingPieces: newProduct.totalPieces
        } : undefined
      };

      const response = await api.patch(`/products/${editingProduct._id}`, updateData);

      if (!response.success) throw new Error(response.error || 'Failed to update product');

      toast.success('Product updated successfully');
      setEditingProduct(null);
      setNewProduct({
        name: '',
        description: '',
        category: 'watch',
        subcategory: '',
        price: 0,
        originalPrice: 0,
        sku: '',
        imageUrl: '',
        specifications: {},
        quantity: 0,
        isLimitedEdition: false,
        totalPieces: 0,
        tags: '',
        materials: ''
      });
      await loadProducts();
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error('Failed to update product');
    }
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setNewProduct({
      name: '',
      description: '',
      category: 'watch',
      subcategory: '',
      price: 0,
      originalPrice: 0,
      sku: '',
      imageUrl: '',
      specifications: {},
      quantity: 0,
      isLimitedEdition: false,
      totalPieces: 0,
      tags: '',
      materials: ''
    });
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const response = await api.patch(`/orders/${orderId}/status`, { status });

      if (!response.success) throw new Error(response.error || 'Failed to update order status');

      toast.success('Order status updated successfully');
      await loadOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const stats = {
    totalProducts: products.length,
    activeProducts: products.filter(p => p.isActive).length,
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    totalRevenue: orders
      .filter(o => o.paymentStatus === 'completed')
      .reduce((sum, o) => sum + o.totalAmount, 0)
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <Link 
            to="/" 
            className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Store
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
              <p className="text-slate-600 mt-1">Manage your VALMORÉ store</p>
            </div>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              Administrator
            </Badge>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Package className="h-4 w-4 mr-2" />
                    Total Products
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalProducts}</div>
                  <p className="text-xs text-slate-600">
                    {stats.activeProducts} active
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Total Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalOrders}</div>
                  <p className="text-xs text-slate-600">
                    {stats.pendingOrders} pending
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Revenue
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ₹{(stats.totalRevenue || 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-slate-600">Total sales</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    Customers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {new Set(orders.map(o => o.user?.email)).size}
                  </div>
                  <p className="text-xs text-slate-600">Unique customers</p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
                <CardDescription>Latest order activity</CardDescription>
              </CardHeader>
              <CardContent>
                {orders.slice(0, 5).map((order) => (
                  <div key={order._id} className="flex items-center justify-between py-3 border-b last:border-b-0">
                    <div>
                      <p className="font-medium">#{order.orderNumber}</p>
                      <p className="text-sm text-slate-600">
                        {order.user?.firstName} {order.user?.lastName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">₹{(order.totalAmount || 0).toLocaleString()}</p>
                      <Badge className={`text-xs ${getStatusColor(order.status)}`}>
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Product Management</h2>
              <Button onClick={() => {
                setEditingProduct(null);
                setNewProduct({
                  name: '',
                  description: '',
                  category: 'watch',
                  subcategory: '',
                  price: 0,
                  originalPrice: 0,
                  sku: '',
                  imageUrl: '',
                  specifications: {},
                  quantity: 0,
                  isLimitedEdition: false,
                  totalPieces: 0,
                  tags: '',
                  materials: ''
                });
                setIsCreatingProduct(true);
              }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </div>

            {/* Create/Edit Product Form */}
            {(isCreatingProduct || editingProduct) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {editingProduct ? 'Edit Product' : 'Create New Product'}
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        if (editingProduct) {
                          handleCancelEdit();
                        } else {
                          setIsCreatingProduct(false);
                        }
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="productName">Product Name *</Label>
                      <Input
                        id="productName"
                        value={newProduct.name}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Enter product name (minimum 2 characters)"
                        className={newProduct.name && newProduct.name.length < 2 ? 'border-red-500' : ''}
                      />
                      <p className="text-xs text-muted-foreground">
                        {newProduct.name.length}/200 characters (minimum 2 required)
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sku">SKU *</Label>
                      <Input
                        id="sku"
                        value={newProduct.sku}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, sku: e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '') }))}
                        placeholder="VLM-XXX-001"
                        className={newProduct.sku && (newProduct.sku.length < 3 || !/^[A-Z0-9-]+$/.test(newProduct.sku)) ? 'border-red-500' : ''}
                      />
                      <p className="text-xs text-muted-foreground">
                        3-20 characters, uppercase letters, numbers, and hyphens only
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select 
                        value={newProduct.category} 
                        onValueChange={(value) => setNewProduct(prev => ({ ...prev, category: value as 'watch' | 'perfume' }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="watch">Watch</SelectItem>
                          <SelectItem value="perfume">Perfume</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subcategory">Subcategory</Label>
                      <Input
                        id="subcategory"
                        value={newProduct.subcategory}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, subcategory: e.target.value }))}
                        placeholder="e.g., chronograph, dress, eau-de-parfum"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={newProduct.description}
                      onChange={(e) => setNewProduct(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter detailed product description (minimum 10 characters)"
                      rows={3}
                      className={newProduct.description && newProduct.description.length < 10 ? 'border-red-500' : ''}
                    />
                    <p className="text-xs text-muted-foreground">
                      {newProduct.description.length}/2000 characters (minimum 10 required)
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Price (₹) *</Label>
                      <Input
                        id="price"
                        type="number"
                        value={newProduct.price || ''}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, price: parseInt(e.target.value) || 0 }))}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="originalPrice">Original Price (₹)</Label>
                      <Input
                        id="originalPrice"
                        type="number"
                        value={newProduct.originalPrice || ''}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, originalPrice: parseInt(e.target.value) || 0 }))}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quantity">Quantity *</Label>
                      <Input
                        id="quantity"
                        type="number"
                        value={newProduct.quantity || ''}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="imageUrl">Image URL *</Label>
                    <Input
                      id="imageUrl"
                      type="url"
                      value={newProduct.imageUrl}
                      onChange={(e) => setNewProduct(prev => ({ ...prev, imageUrl: e.target.value }))}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="tags">Tags (comma-separated)</Label>
                      <Input
                        id="tags"
                        value={newProduct.tags}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, tags: e.target.value }))}
                        placeholder="luxury, swiss, gold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="materials">Materials (comma-separated)</Label>
                      <Input
                        id="materials"
                        value={newProduct.materials}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, materials: e.target.value }))}
                        placeholder="18k Rose Gold, Sapphire Crystal, Italian Leather"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        if (editingProduct) {
                          handleCancelEdit();
                        } else {
                          setIsCreatingProduct(false);
                        }
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={editingProduct ? handleUpdateProduct : handleCreateProduct}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {editingProduct ? 'Update Product' : 'Create Product'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Products List */}
            <div className="grid gap-4">
              {products.map((product) => (
                <Card key={product._id}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-4">
                      <img 
                        src={product.images[0]?.url} 
                        alt={product.name}
                        className="h-16 w-16 rounded object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-medium">{product.name}</h3>
                        <p className="text-sm text-slate-600">{product.category}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="font-medium">₹{(product.price || 0).toLocaleString()}</span>
                          <Badge className={product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {product.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                          {product.isLimitedEdition && (
                            <Badge variant="secondary">Limited Edition</Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEditProduct(product)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDeleteProduct(product._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Order Management</h2>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
                <Button variant="outline" size="sm">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
            </div>

            <div className="grid gap-4">
              {orders.map((order) => (
                <Card key={order._id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">#{order.orderNumber}</h3>
                        <p className="text-sm text-slate-600">
                          {order.user?.firstName} {order.user?.lastName} • {order.user?.email}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString()} • {order.items.length} items
                        </p>
                      </div>
                      <div className="text-right space-y-2">
                        <p className="font-medium">₹{(order.totalAmount || 0).toLocaleString()}</p>
                        <div className="flex items-center space-x-2">
                          <Select 
                            value={order.status} 
                            onValueChange={(value) => handleUpdateOrderStatus(order._id, value)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="shipped">Shipped</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <h2 className="text-xl font-semibold">Analytics & Reports</h2>
            
            <Alert>
              <TrendingUp className="h-4 w-4" />
              <AlertDescription>
                Advanced analytics features are coming soon. This will include sales charts, customer insights, and performance metrics.
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}