import { useState } from 'react';
import { X, ShoppingBag, CheckCircle2, Truck, ShieldCheck, Tag, ArrowRight, Trash2, Sparkles, Heart, ExternalLink } from 'lucide-react';

const PARTNER_STORES = [
  'Myntra Studio',
  'Zara Atelier',
  'FabIndia Heritage',
  'H&M Trend',
  'Urban Outfitters'
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'Free Size'];

const CheckoutModal = ({ isOpen, onClose, cartItems = [], onRemoveItem, onClearCart, onSaveWardrobe }) => {
  const [selectedSizes, setSelectedSizes] = useState({});
  const [address, setAddress] = useState('Flat 402, Nilgiri Block, Prestige Palms, Bangalore, KA - 560066');
  const [promoCode, setPromoCode] = useState('VOGUESTUDENT');
  const [isPromoApplied, setIsPromoApplied] = useState(true);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleSizeChange = (itemId, size) => {
    setSelectedSizes(prev => ({ ...prev, [itemId]: size }));
  };

  const subtotalINR = cartItems.reduce((acc, item) => acc + (item.priceINR || 999), 0);
  const discountINR = isPromoApplied && subtotalINR > 1000 ? 250 : 0;
  const shippingINR = 0; // Free Express Delivery
  const totalINR = Math.max(0, subtotalINR - discountINR + shippingINR);

  const handlePlaceOrder = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const generatedId = 'VG-' + Math.floor(100000 + Math.random() * 900000);
      setOrderId(generatedId);
      setIsProcessing(false);
      setOrderPlaced(true);
      if (onClearCart) onClearCart();
    }, 1200);
  };

  const handleReset = () => {
    setOrderPlaced(false);
    setOrderId(null);
    onClose();
  };

  return (
    <div className="modal-backdrop fade-in" onClick={onClose}>
      <div className="modal-content checkout-modal glass" onClick={e => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title-wrap">
            <ShoppingBag size={18} className="text-emerald" />
            <div>
              <h3>Curated Wardrobe Bag & Express Checkout</h3>
              <p className="modal-subheading">Itemized garment checkout with partner store routing and mock fulfillment.</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close checkout">
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body checkout-modal-body">
          {orderPlaced ? (
            <div className="order-success-card fade-in">
              <div className="success-icon-wrap">
                <CheckCircle2 size={48} className="text-emerald" />
              </div>
              <h4 className="success-title">Mock Styling Order Confirmed!</h4>
              <p className="success-order-id">Order Reference: <strong>#{orderId}</strong></p>
              <p className="success-desc">
                Your curated pieces from VogueBot Stylist have been simulated for checkout. In a production deployment, this triggers direct partner API webhooks to Myntra, Ajio, and Zara.
              </p>

              <div className="order-meta-box glass">
                <div className="order-meta-row">
                  <span>⚡ Simulated Delivery:</span>
                  <strong>Guaranteed Express in 2 Business Days</strong>
                </div>
                <div className="order-meta-row">
                  <span>📍 Destination:</span>
                  <strong>{address}</strong>
                </div>
                <div className="order-meta-row">
                  <span>💳 Payment Mode:</span>
                  <strong>Simulated Academic Payment (100% Mock)</strong>
                </div>
                <div className="order-meta-row">
                  <span>💵 Total Paid:</span>
                  <strong className="text-emerald">₹{totalINR.toLocaleString('en-IN')}</strong>
                </div>
              </div>

              <div className="success-actions">
                <button type="button" className="primary-action-btn" onClick={handleReset}>
                  Back to Stylist Chat
                </button>
              </div>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="empty-cart-state">
              <ShoppingBag size={42} className="text-muted" />
              <p className="empty-title">Your Styling Bag is Empty</p>
              <p className="empty-desc">Ask VogueBot for an outfit recommendation and click "Add Look to Bag" or shop individual pieces.</p>
              <button type="button" className="primary-action-btn" onClick={onClose}>
                Explore Outfit Looks
              </button>
            </div>
          ) : (
            <div className="checkout-content-grid">
              {/* Left Column: Itemized Garments */}
              <div className="checkout-items-col">
                <div className="items-header-bar">
                  <span className="items-count-label">Selected Garments ({cartItems.length})</span>
                  {onClearCart && (
                    <button type="button" className="clear-cart-link" onClick={onClearCart}>
                      Clear All
                    </button>
                  )}
                </div>

                <div className="checkout-items-list">
                  {cartItems.map((item, idx) => {
                    const partnerStore = PARTNER_STORES[idx % PARTNER_STORES.length];
                    const selectedSize = selectedSizes[item.id || idx] || 'M';

                    return (
                      <div key={item.id || idx} className="checkout-item-card glass">
                        <div className="item-slot-badge">{item.slot || 'Garment'}</div>
                        <div className="item-details">
                          <h5 className="item-title">
                            {item.name}
                            <a 
                              href={`https://www.google.com/search?q=${encodeURIComponent(item.name)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="checkout-item-search-link"
                              title={`Search "${item.name}" on Google`}
                              style={{ marginLeft: '6px', display: 'inline-flex', verticalAlign: 'middle', color: '#10b981' }}
                            >
                              <ExternalLink size={12} />
                            </a>
                          </h5>
                          <span className="partner-store-badge">
                            🛍️ {item.store || partnerStore} • Verified Partner
                          </span>

                          <div className="item-controls-row">
                            <label className="size-label">
                              Size:
                              <select 
                                value={selectedSize}
                                onChange={e => handleSizeChange(item.id || idx, e.target.value)}
                                className="item-size-select"
                              >
                                {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                            </label>

                            <div className="item-price-wrap">
                              <span className="item-price-inr">₹{(item.priceINR || 999).toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                        </div>

                        {onRemoveItem && (
                          <button 
                            type="button" 
                            className="remove-item-btn"
                            onClick={() => onRemoveItem(idx)}
                            title="Remove garment"
                            aria-label="Remove garment"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Order Summary & Checkout */}
              <div className="checkout-summary-col">
                <div className="summary-card glass">
                  <h4 className="summary-title">Order Summary</h4>

                  <div className="summary-lines">
                    <div className="summary-line">
                      <span>Garments Subtotal:</span>
                      <strong>₹{subtotalINR.toLocaleString('en-IN')}</strong>
                    </div>

                    <div className="summary-line">
                      <span className="flex-with-icon">
                        <Truck size={13} className="text-emerald" />
                        Express Stylist Delivery:
                      </span>
                      <strong className="text-emerald">FREE</strong>
                    </div>

                    {discountINR > 0 && (
                      <div className="summary-line discount-line">
                        <span className="flex-with-icon">
                          <Tag size={13} className="text-accent-gold" />
                          Student Discount (VOGUESTUDENT):
                        </span>
                        <strong className="text-emerald">-₹{discountINR}</strong>
                      </div>
                    )}

                    <div className="summary-divider" />

                    <div className="summary-total-line">
                      <span>Total Amount:</span>
                      <div className="total-figures">
                        <span className="total-inr">₹{totalINR.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Delivery Address Field */}
                  <div className="delivery-address-group">
                    <label className="field-label">Delivery Address:</label>
                    <textarea 
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      rows={2}
                      className="address-textarea"
                    />
                  </div>

                  {/* Trust Badges */}
                  <div className="trust-badges-row">
                    <div className="trust-badge">
                      <ShieldCheck size={12} className="text-emerald" />
                      <span>Direct Brand Sourcing</span>
                    </div>
                    <div className="trust-badge">
                      <Truck size={12} className="text-accent-gold" />
                      <span>Free 7-Day Returns</span>
                    </div>
                  </div>

                  {/* Place Order CTA */}
                  <button 
                    type="button"
                    className="place-order-btn"
                    onClick={handlePlaceOrder}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <span>Processing Secure Order...</span>
                    ) : (
                      <>
                        <span>Complete Mock Checkout (₹{totalINR.toLocaleString('en-IN')})</span>
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;

