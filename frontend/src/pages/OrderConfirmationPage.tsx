import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CheckCircle, 
  Package, 
  Mail, 
  MapPin, 
  Calendar,
  ArrowLeft,
  Download,
  Share2,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

interface OrderDetails {
  _id: string;
  orderNumber: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  items: Array<{
    _id: string;
    product: {
      _id: string;
      name: string;
      images: { url: string; alt: string }[];
      price: number;
    };
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  status: string;
  paymentStatus: string;
  shippingAddress: {
    firstName: string;
    lastName: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    email: string;
    phone: string;
  };
  trackingNumber?: string;
  estimatedDelivery?: string;
  createdAt: string;
}

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (orderNumber) {
      loadOrderDetails();
    }
  }, [orderNumber]);

  const loadOrderDetails = async () => {
    if (!orderNumber) return;

    setIsLoading(true);
    try {
      const response = await api.getOrderByNumber(orderNumber);
      
      if (!response.success) {
        throw new Error(response.error || 'Order not found');
      }

      setOrder((response.data as any).order);
    } catch (error) {
      console.error('Error loading order:', error);
      setError('Failed to load order details');
      toast.error('Failed to load order details');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'processing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'shipped': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return Calendar;
      case 'processing': return Package;
      case 'shipped': return Package;
      case 'delivered': return CheckCircle;
      default: return Package;
    }
  };

  const handleShare = async () => {
    if (navigator.share && order) {
      try {
        await navigator.share({
          title: `Order #${order.orderNumber}`,
          text: `My VALMORÉ order #${order.orderNumber} has been confirmed!`,
          url: window.location.href,
        });
      } catch (error) {
        // Fallback to copying URL
        navigator.clipboard.writeText(window.location.href);
        toast.success('Order link copied to clipboard!');
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Order link copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Order Not Found</h1>
          <p className="text-slate-600 mb-6">{error || 'The order you are looking for does not exist.'}</p>
          <Link to="/">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Store
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const StatusIcon = getStatusIcon(order.status);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Order Confirmed!</h1>
          <p className="text-slate-600 mt-2">
            Thank you for your purchase. Your order has been received and is being processed.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Order #{order.orderNumber}</CardTitle>
                    <CardDescription>
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </CardDescription>
                  </div>
                  <Badge className={getStatusColor(order.status)} variant="outline">
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item._id} className="flex items-center space-x-4 p-4 bg-slate-50 rounded-lg">
                      <img 
                        src={item.product.images[0]?.url} 
                        alt={item.product.name}
                        className="h-16 w-16 rounded object-cover"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-900">{item.product.name}</h4>
                        <p className="text-sm text-slate-600">Quantity: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">₹{((item.price || 0) * (item.quantity || 0)).toLocaleString()}</p>
                        <p className="text-sm text-slate-600">₹{(item.price || 0).toLocaleString()} each</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm space-y-1">
                  <p className="font-medium">
                    {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                  </p>
                  <p>{order.shippingAddress.street}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                  <div className="pt-2 space-y-1 text-slate-600">
                    <div className="flex items-center">
                      <Mail className="h-3 w-3 mr-2" />
                      {order.shippingAddress.email}
                    </div>
                    <div className="flex items-center">
                      <Package className="h-3 w-3 mr-2" />
                      {order.shippingAddress.phone}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Status Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Order Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Alert>
                    <Package className="h-4 w-4" />
                    <AlertDescription>
                      Your order is currently <strong>{order.status}</strong>. 
                      {order.trackingNumber && (
                        <span> Tracking number: <strong>{order.trackingNumber}</strong></span>
                      )}
                    </AlertDescription>
                  </Alert>
                  
                  {order.estimatedDelivery && (
                    <Alert>
                      <Calendar className="h-4 w-4" />
                      <AlertDescription>
                        Estimated delivery: <strong>{new Date(order.estimatedDelivery).toLocaleDateString()}</strong>
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Subtotal ({order.items.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                  <span>₹{(order.subtotal || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Shipping</span>
                  <span>
                    {order.shippingAmount === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      `₹${(order.shippingAmount || 0).toLocaleString()}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>GST</span>
                  <span>₹{(order.taxAmount || 0).toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>₹{(order.totalAmount || 0).toLocaleString()}</span>
                </div>
                
                <div className="pt-4">
                  <Badge 
                    className={order.paymentStatus === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'} 
                    variant="outline"
                  >
                    Payment {order.paymentStatus}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Button 
                  onClick={handleShare}
                  variant="outline" 
                  className="w-full"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Order
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => window.print()}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Print Receipt
                </Button>
                
                <Link to="/" className="block">
                  <Button className="w-full bg-slate-900 hover:bg-slate-800">
                    Continue Shopping
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p className="text-slate-600">
                  If you have any questions about your order, please contact our customer service team.
                </p>
                <div className="pt-2">
                  <p className="font-medium">Email: support@valmore.com</p>
                  <p className="font-medium">Phone: +91 98765 43210</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Back Link */}
        <div className="mt-8 text-center">
          <Link 
            to="/" 
            className="inline-flex items-center text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to VALMORÉ
          </Link>
        </div>
      </div>
    </div>
  );
}