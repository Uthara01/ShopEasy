import { useState } from 'react';
import './App.css';

const initialProducts = [
  {
    id: 'PROD-101',
    name: 'Headphones',
    price: 999,
    category: 'Electronics',
    stock: 15,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    description:
      'Wireless over-ear headphones with clear sound, comfortable ear cushions, and reliable everyday battery life.'
  },
  {
    id: 'PROD-102',
    name: 'Shoes',
    price: 1499,
    category: 'Footwear',
    stock: 12,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    description:
      'Lightweight athletic and everyday sneakers designed for all-day comfort and strong grip.'
  },
  {
    id: 'PROD-103',
    name: 'Smart Watch',
    price: 1999,
    category: 'Gadgets',
    stock: 10,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    description:
      'Modern smartwatch with fitness tracking, step and activity monitoring, and smart notifications.'
  },
  {
    id: 'PROD-104',
    name: 'Beautiful Dress',
    price: 1299,
    category: 'Fashion',
    stock: 9,
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600',
    description:
      'Stylish and breathable dress tailored for casual outings, parties, and daily wear.'
  },
  {
    id: 'PROD-105',
    name: 'Smartphone',
    price: 14999,
    category: 'Gadgets',
    stock: 7,
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600',
    description:
      'Feature-packed smartphone with a sharp display, smooth multitasking, and versatile camera.'
  },
  {
    id: 'PROD-106',
    name: 'Laptop',
    price: 45999,
    category: 'Electronics',
    stock: 6,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600',
    description:
      'High-performance laptop built for coding, study, office work, and smooth media playback.'
  },
  {
    id: 'PROD-107',
    name: 'Handbag',
    price: 1799,
    category: 'Fashion',
    stock: 11,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600',
    description:
      'Spacious and structured handbag with sturdy handles and neat compartments for daily essentials.'
  },
  {
    id: 'PROD-108',
    name: 'Bluetooth Speaker',
    price: 2499,
    category: 'Gadgets',
    stock: 14,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600',
    description:
      'Portable wireless speaker delivering punchy sound and easy Bluetooth pairing.'
  },
  {
    id: 'PROD-109',
    name: 'Camera',
    price: 24999,
    category: 'Electronics',
    stock: 5,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600',
    description:
      'Compact digital camera suited for crisp photography, travel shots, and content creation.'
  },
  {
    id: 'PROD-110',
    name: 'T-Shirt',
    price: 599,
    category: 'Fashion',
    stock: 20,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
    description:
      'Soft cotton crew-neck t-shirt offering a relaxed fit for everyday comfort.'
  }
];

const ORDER_STATUSES = [
  'Placed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled'
];

const emptyCustomer = {
  name: '',
  email: '',
  address: '',
  phone: ''
};

function App() {
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState([]);
  const [cartWarning, setCartWarning] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [step, setStep] = useState('cart');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [customer, setCustomer] = useState(emptyCustomer);
  const [errors, setErrors] = useState({});
  const [orders, setOrders] = useState([]);
  const [lastOrder, setLastOrder] = useState(null);

  const formatPrice = (price) =>
    `₹${price.toLocaleString('en-IN')}`;

  const getProductStock = (productId) => {
    const found = products.find((item) => item.id === productId);
    return found ? found.stock : 0;
  };

  // Add product to cart with stock validation
  const addToCart = (product) => {
    const currentStock = getProductStock(product.id);

    if (currentStock <= 0) {
      setCartWarning(`"${product.name}" is currently out of stock.`);
      return;
    }

    const existingItem = cart.find((item) => item.id === product.id);
    const currentQty = existingItem ? existingItem.quantity : 0;

    if (currentQty + 1 > currentStock) {
      setCartWarning(
        `Only ${currentStock} unit(s) of "${product.name}" available in stock.`
      );
      return;
    }

    setCartWarning('');
    setCart((previousCart) => {
      const existing = previousCart.find((item) => item.id === product.id);

      if (existing) {
        return previousCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });
  };

  // Increase quantity with stock validation
  const increaseQuantity = (id) => {
    const currentStock = getProductStock(id);
    const item = cart.find((entry) => entry.id === id);

    if (!item) return;

    if (item.quantity + 1 > currentStock) {
      setCartWarning(
        `Cannot add more than ${currentStock} available unit(s) of "${item.name}".`
      );
      return;
    }

    setCartWarning('');
    setCart((previousCart) =>
      previousCart.map((entry) =>
        entry.id === id
          ? { ...entry, quantity: entry.quantity + 1 }
          : entry
      )
    );
  };

  // Decrease quantity (removes item if quantity reaches 0)
  const decreaseQuantity = (id) => {
    setCartWarning('');
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Direct quantity input validation in cart
  const handleManualQuantityChange = (id, rawValue) => {
    const parsed = Number(rawValue);
    const item = cart.find((entry) => entry.id === id);
    const maxStock = getProductStock(id);

    if (!item) return;

    if (rawValue === '' || Number.isNaN(parsed) || parsed < 1) {
      setCartWarning(
        `Quantity for "${item.name}" must be at least 1.`
      );
      return;
    }

    if (!Number.isInteger(parsed)) {
      setCartWarning('Please enter a whole number for quantity.');
      return;
    }

    if (parsed > maxStock) {
      setCartWarning(
        `Only ${maxStock} unit(s) of "${item.name}" available in stock.`
      );
      setCart((previousCart) =>
        previousCart.map((entry) =>
          entry.id === id ? { ...entry, quantity: maxStock } : entry
        )
      );
      return;
    }

    setCartWarning('');
    setCart((previousCart) =>
      previousCart.map((entry) =>
        entry.id === id ? { ...entry, quantity: parsed } : entry
      )
    );
  };

  // Remove product from cart
  const removeFromCart = (id) => {
    setCartWarning('');
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };

  // Cart calculations
  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalAmount = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Category + Search filtering
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'All' || product.category === selectedCategory;

    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      query === '' ||
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      String(product.id).toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  // Customer input handling
  const handleCustomerChange = (event) => {
    const { name, value } = event.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: value
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: ''
    }));
  };

  // Validate checkout details & stock availability
  const validateCustomer = () => {
    const newErrors = {};

    const name = customer.name.trim();
    const email = customer.email.trim();
    const phone = customer.phone.replace(/[\s()-]/g, '');
    const address = customer.address.trim();

    if (!name) {
      newErrors.name = 'Please enter your full name.';
    } else if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(name)) {
      newErrors.name = 'Enter a valid name using at least 2 letters.';
    }

    if (!email) {
      newErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!phone) {
      newErrors.phone = 'Please enter your phone number.';
    } else if (!/^(?:(?:\+91|91|0))?[6-9]\d{9}$/.test(phone)) {
      newErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }

    if (!address) {
      newErrors.address = 'Please enter your delivery address.';
    } else if (address.length < 10) {
      newErrors.address =
        'Please enter a complete address (at least 10 characters).';
    }

    const outOfStockIssue = cart.find(
      (item) => item.quantity <= 0 || item.quantity > getProductStock(item.id)
    );
    if (outOfStockIssue) {
      newErrors.cart = `Invalid quantity or insufficient stock for "${outOfStockIssue.name}".`;
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Continue to payment
  const handleCheckout = (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      setErrors({ cart: 'Your cart is empty.' });
      return;
    }

    if (validateCustomer()) {
      setStep('payment');
    }
  };

  // Deduct stock helper when order is placed
  const deductStockForItems = (items) => {
    setProducts((previousProducts) =>
      previousProducts.map((product) => {
        const orderedItem = items.find((item) => item.id === product.id);
        if (!orderedItem) return product;
        const updatedStock = Math.max(0, product.stock - orderedItem.quantity);
        return { ...product, stock: updatedStock };
      })
    );
  };

  // Restore stock helper when an active order is cancelled
  const restoreStockForItems = (items) => {
    setProducts((previousProducts) =>
      previousProducts.map((product) => {
        const orderedItem = items.find((item) => item.id === product.id);
        if (!orderedItem) return product;
        return { ...product, stock: product.stock + orderedItem.quantity };
      })
    );
  };

  // Place order & automatically deduct product stock
  const placeOrder = () => {
    if (cart.length === 0) {
      return;
    }

    const hasStockProblem = cart.some(
      (item) => item.quantity <= 0 || item.quantity > getProductStock(item.id)
    );
    if (hasStockProblem) {
      setCartWarning(
        'One or more items exceed available stock. Please update your cart.'
      );
      setStep('cart');
      return;
    }

    const order = {
      orderId: 'SE' + Date.now().toString().slice(-10),
      items: cart.map((item) => ({ ...item })),
      total: totalAmount,
      totalItems,
      customer: { ...customer },
      payment: paymentMethod,
      orderDate: new Date().toLocaleString('en-IN'),
      status: 'Placed',
      paymentNote:
        paymentMethod === 'Cash on Delivery'
          ? 'Payment on Delivery'
          : 'Demo Payment Recorded'
    };

    deductStockForItems(order.items);
    setOrders((previousOrders) => [order, ...previousOrders]);
    setLastOrder(order);
    setCart([]);
    setCartWarning('');
    setStep('success');
  };

  // Update order status & automatically restore stock if moved to Cancelled
  const handleOrderStatusChange = (orderId, nextStatus) => {
    setOrders((previousOrders) =>
      previousOrders.map((order) => {
        if (order.orderId !== orderId) return order;
        if (order.status === nextStatus) return order;

        if (nextStatus === 'Cancelled' && order.status !== 'Cancelled') {
          restoreStockForItems(order.items);
        } else if (
          order.status === 'Cancelled' &&
          nextStatus !== 'Cancelled'
        ) {
          deductStockForItems(order.items);
        }

        return { ...order, status: nextStatus };
      })
    );

    if (lastOrder && lastOrder.orderId === orderId) {
      setLastOrder((prev) => ({ ...prev, status: nextStatus }));
    }
  };

  // Return to shopping
  const continueShopping = () => {
    setShowCart(false);
    setStep('cart');
    setCustomer({ ...emptyCustomer });
    setErrors({});
    setCartWarning('');
    setPaymentMethod('Cash on Delivery');
  };

  const activeSelectedProduct = selectedProduct
    ? products.find((p) => p.id === selectedProduct.id) || selectedProduct
    : null;

  return (
    <div className="app">
      {/* Navigation */}
      <nav className="navbar">
        <h2>ShopEasy 🛍️</h2>

        <div className="nav-links">
          <a href="#home" onClick={() => setShowOrders(false)}>
            Home
          </a>
          <a href="#products" onClick={() => setShowOrders(false)}>
            Products
          </a>

          <button
            type="button"
            className="nav-orders-btn"
            onClick={() => {
              setShowOrders((prev) => !prev);
              setShowCart(false);
            }}
          >
            Orders 📋 ({orders.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setShowCart(true);
              setShowOrders(false);
              setStep('cart');
            }}
          >
            Cart 🛒 ({totalItems})
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" id="home">
        <h1>Welcome to ShopEasy</h1>
        <p>Discover amazing products at amazing prices!</p>

        <button
          type="button"
          onClick={() =>
            document.getElementById('products').scrollIntoView({
              behavior: 'smooth'
            })
          }
        >
          Shop Now
        </button>
      </section>

      {/* Products */}
      <section className="products" id="products">
        <h2>Our Products</h2>

        {/* Search Input */}
        <div className="search-bar-container">
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, category, or product ID (e.g., PROD-101)..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
            >
              Clear
            </button>
          )}
        </div>

        <div className="categories">
          {[
            'All',
            'Electronics',
            'Gadgets',
            'Fashion',
            'Footwear'
          ].map((category) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category ? 'active-category' : ''
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div className="product-card" key={product.id}>
                <img
                  src={product.image}
                  alt={product.name}
                  onClick={() => setSelectedProduct(product)}
                  style={{ cursor: 'pointer' }}
                />

                <p className="category-name">
                  {product.category} • ID: {product.id}
                </p>
                <h3>{product.name}</h3>
                <p className="price">{formatPrice(product.price)}</p>
                <p
                  className={`product-stock ${
                    product.stock === 0 ? 'out-of-stock' : ''
                  }`}
                >
                  {product.stock > 0
                    ? `Stock: ${product.stock} available`
                    : 'Out of Stock'}
                </p>

                <div className="card-actions">
                  <button
                    type="button"
                    className="details-btn"
                    onClick={() => setSelectedProduct(product)}
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    disabled={product.stock === 0}
                    onClick={() => addToCart(product)}
                  >
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="no-results">
              No products found matching your search or category filter.
            </p>
          )}
        </div>
      </section>

      {/* Order History & Order Management Section */}
      {showOrders && (
        <section className="orders-section" id="orders">
          <div className="orders-header">
            <h2>Order History & Management 📋</h2>
            <button
              type="button"
              className="details-btn"
              onClick={() => setShowOrders(false)}
            >
              Hide Orders
            </button>
          </div>

          {orders.length === 0 ? (
            <p className="no-orders-text">
              No orders placed yet. Add products to your cart and complete
              checkout to create an order.
            </p>
          ) : (
            <div className="orders-list">
              {orders.map((order) => (
                <div className="order-card" key={order.orderId}>
                  <div className="order-card-top">
                    <div>
                      <h3>Order #{order.orderId}</h3>
                      <p className="order-date">Placed on: {order.orderDate}</p>
                    </div>

                    <div className="order-status-controls">
                      <span
                        className={`status-badge status-${order.status.toLowerCase()}`}
                      >
                        {order.status}
                      </span>

                      <label className="sr-only" htmlFor={`status-${order.orderId}`}>
                        Update Status
                      </label>
                      <select
                        id={`status-${order.orderId}`}
                        className="status-select"
                        value={order.status}
                        onChange={(event) =>
                          handleOrderStatusChange(
                            order.orderId,
                            event.target.value
                          )
                        }
                      >
                        {ORDER_STATUSES.map((statusOption) => (
                          <option key={statusOption} value={statusOption}>
                            {statusOption}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="order-meta-grid">
                    <div>
                      <strong>Customer Details</strong>
                      <p>Name: {order.customer.name}</p>
                      <p>Email: {order.customer.email}</p>
                      <p>Phone: {order.customer.phone}</p>
                      <p>Address: {order.customer.address}</p>
                    </div>

                    <div>
                      <strong>Payment & Totals</strong>
                      <p>Method: {order.payment}</p>
                      <p>Items: {order.totalItems}</p>
                      <p>
                        <strong>Total: {formatPrice(order.total)}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="order-items-box">
                    <strong>Items</strong>
                    {order.items.map((item) => (
                      <p key={item.id}>
                        {item.name} ({item.id}) × {item.quantity} —{' '}
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Product Details Modal */}
      {activeSelectedProduct && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedProduct(null)}
            >
              ✕
            </button>

            <img
              src={activeSelectedProduct.image}
              alt={activeSelectedProduct.name}
              className="modal-image"
            />

            <div className="modal-details">
              <span className="badge">{activeSelectedProduct.category}</span>
              <h2>{activeSelectedProduct.name}</h2>
              <p>
                <strong>Product ID:</strong> {activeSelectedProduct.id}
              </p>
              <p>
                <strong>Price:</strong>{' '}
                {formatPrice(activeSelectedProduct.price)}
              </p>
              <p>
                <strong>Available Quantity:</strong>{' '}
                {activeSelectedProduct.stock > 0
                  ? `${activeSelectedProduct.stock} units`
                  : 'Out of Stock'}
              </p>
              <p className="modal-description">
                {activeSelectedProduct.description}
              </p>

              <div className="card-actions">
                <button
                  type="button"
                  disabled={activeSelectedProduct.stock === 0}
                  onClick={() => {
                    addToCart(activeSelectedProduct);
                    setSelectedProduct(null);
                  }}
                >
                  {activeSelectedProduct.stock === 0
                    ? 'Out of Stock'
                    : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  className="details-btn"
                  onClick={() => setSelectedProduct(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart and Checkout */}
      {showCart && (
        <section className="cart-section">
          {/* Shopping Cart */}
          {step === 'cart' && (
            <>
              <h2>Your Shopping Cart 🛒</h2>

              {cartWarning && <p className="field-error">{cartWarning}</p>}
              {errors.cart && <p className="field-error">{errors.cart}</p>}

              {cart.length === 0 ? (
                <p>Your cart is empty. Start shopping!</p>
              ) : (
                <>
                  {cart.map((item) => {
                    const maxStock = getProductStock(item.id);

                    return (
                      <div className="cart-item" key={item.id}>
                        <img src={item.image} alt={item.name} />

                        <div className="cart-details">
                          <h3>{item.name}</h3>
                          <p>Price: {formatPrice(item.price)}</p>
                          <p className="cart-stock-hint">
                            Available Stock: {maxStock}
                          </p>

                          <div className="quantity">
                            <button
                              type="button"
                              onClick={() => decreaseQuantity(item.id)}
                            >
                              −
                            </button>

                            <input
                              type="number"
                              min="1"
                              max={maxStock}
                              className="qty-input"
                              value={item.quantity}
                              onChange={(event) =>
                                handleManualQuantityChange(
                                  item.id,
                                  event.target.value
                                )
                              }
                            />

                            <button
                              type="button"
                              disabled={item.quantity >= maxStock}
                              onClick={() => increaseQuantity(item.id)}
                            >
                              +
                            </button>
                          </div>

                          <p>
                            Subtotal:{' '}
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>

                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => removeFromCart(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    );
                  })}

                  <div className="cart-total">
                    <h3>Total Items: {totalItems}</h3>
                    <h2>Total Amount: {formatPrice(totalAmount)}</h2>
                  </div>

                  <button
                    type="button"
                    className="checkout-btn"
                    onClick={() => {
                      setErrors({});
                      setCartWarning('');
                      setStep('checkout');
                    }}
                  >
                    Proceed to Checkout
                  </button>

                  <button
                    type="button"
                    className="clear-btn"
                    onClick={() => {
                      setCart([]);
                      setCartWarning('');
                    }}
                  >
                    Clear Cart
                  </button>
                </>
              )}

              <button
                type="button"
                className="close-btn"
                onClick={() => setShowCart(false)}
              >
                Close Cart
              </button>
            </>
          )}

          {/* Checkout Form */}
          {step === 'checkout' && (
            <>
              <h2>Checkout Details 📦</h2>

              <form onSubmit={handleCheckout} noValidate>
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={customer.name}
                  onChange={handleCustomerChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  maxLength="60"
                  required
                />
                {errors.name && (
                  <p className="field-error">{errors.name}</p>
                )}

                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={customer.email}
                  onChange={handleCustomerChange}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                />
                {errors.email && (
                  <p className="field-error">{errors.email}</p>
                )}

                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={customer.phone}
                  onChange={handleCustomerChange}
                  placeholder="Enter your 10-digit mobile number"
                  autoComplete="tel"
                  maxLength="15"
                  required
                />
                {errors.phone && (
                  <p className="field-error">{errors.phone}</p>
                )}

                <label>Delivery Address</label>
                <textarea
                  name="address"
                  value={customer.address}
                  onChange={handleCustomerChange}
                  placeholder="Enter your complete delivery address"
                  autoComplete="street-address"
                  rows="4"
                  required
                />
                {errors.address && (
                  <p className="field-error">{errors.address}</p>
                )}

                {errors.cart && (
                  <p className="field-error">{errors.cart}</p>
                )}

                <div className="order-summary">
                  <h3>Checkout Summary</h3>
                  <p>Total Products: {totalItems}</p>
                  <h3>Order Total: {formatPrice(totalAmount)}</h3>
                </div>

                <button
                  type="submit"
                  className="checkout-btn"
                  disabled={cart.length === 0}
                >
                  Continue to Payment
                </button>
              </form>

              <button
                type="button"
                className="close-btn"
                onClick={() => {
                  setErrors({});
                  setStep('cart');
                }}
              >
                Back to Cart
              </button>
            </>
          )}

          {/* Payment Page */}
          {step === 'payment' && (
            <>
              <h2>Payment Options 💳</h2>

              <div className="order-summary">
                <h3>Order Summary</h3>

                {cart.map((item) => (
                  <p key={item.id}>
                    {item.name} × {item.quantity}
                    {' — '}
                    {formatPrice(item.price * item.quantity)}
                  </p>
                ))}

                <h3>Total Items: {totalItems}</h3>
                <h2>Amount to Pay: {formatPrice(totalAmount)}</h2>
              </div>

              <h3>Select Your Payment Method</h3>

              <div className="payment-methods">
                {[
                  {
                    name: 'Cash on Delivery',
                    icon: '💵',
                    description: 'Pay when your order arrives.'
                  },
                  {
                    name: 'UPI (Demo)',
                    icon: '📱',
                    description: 'Simulated UPI payment for testing.'
                  },
                  {
                    name: 'Debit/Credit Card (Demo)',
                    icon: '💳',
                    description: 'Simulated card payment for testing.'
                  }
                ].map((method) => (
                  <label className="payment-option" key={method.name}>
                    <input
                      type="radio"
                      name="payment"
                      value={method.name}
                      checked={paymentMethod === method.name}
                      onChange={(event) =>
                        setPaymentMethod(event.target.value)
                      }
                    />

                    <span>
                      {method.icon} <strong>{method.name}</strong>
                      <br />
                      <small>{method.description}</small>
                    </span>
                  </label>
                ))}
              </div>

              <button
                type="button"
                className="checkout-btn"
                onClick={placeOrder}
                disabled={cart.length === 0}
              >
                {paymentMethod === 'Cash on Delivery'
                  ? 'Confirm Order'
                  : 'Confirm Demo Payment & Place Order'}
              </button>

              <button
                type="button"
                className="close-btn"
                onClick={() => setStep('checkout')}
              >
                Back to Details
              </button>

              <p className="demo-note">
                Note: This is a demonstration website. UPI and card
                selections do not process real payments.
              </p>
            </>
          )}

          {/* Order Confirmation */}
          {step === 'success' && lastOrder && (
            <div className="success">
              <h1>🎉 Order Placed Successfully!</h1>

              <h3>Thank you, {lastOrder.customer.name}!</h3>

              <div className="order-summary">
                <h2>Order Confirmation</h2>

                <p>
                  <strong>Order ID:</strong> {lastOrder.orderId}
                </p>

                <p>
                  <strong>Order Date:</strong> {lastOrder.orderDate}
                </p>

                <p>
                  <strong>Order Status:</strong> {lastOrder.status}
                </p>

                <p>
                  <strong>Payment Method:</strong> {lastOrder.payment} (
                  {lastOrder.paymentNote})
                </p>

                <h3>Customer Details</h3>

                <p>Name: {lastOrder.customer.name}</p>
                <p>Email: {lastOrder.customer.email}</p>
                <p>Phone: {lastOrder.customer.phone}</p>
                <p>Address: {lastOrder.customer.address}</p>

                <h3>Ordered Products</h3>

                {lastOrder.items.map((item) => (
                  <p key={item.id}>
                    {item.name} × {item.quantity}
                    {' — '}
                    {formatPrice(item.price * item.quantity)}
                  </p>
                ))}

                <h3>Total Items: {lastOrder.totalItems}</h3>
                <h2>Final Amount: {formatPrice(lastOrder.total)}</h2>
              </div>

              <p>Thank you for shopping with ShopEasy! 🛍️</p>

              <div className="card-actions">
                <button
                  type="button"
                  className="checkout-btn"
                  onClick={continueShopping}
                >
                  Continue Shopping
                </button>
                <button
                  type="button"
                  className="details-btn"
                  onClick={() => {
                    continueShopping();
                    setShowOrders(true);
                  }}
                >
                  View Order History
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Footer */}
      <footer>
        <h3>ShopEasy 🛍️</h3>
        <p>Thank you for shopping with us!</p>
        <p>© 2026 ShopEasy. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;