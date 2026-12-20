import { useMemo, useState } from "react";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Clock3, Heart,
  MapPin, Minus, Plus, Search, ShoppingBag, Sparkles, Star, Truck,
  X, Zap,
} from "lucide-react";
import DishDetailsModal from "../components/DishDetailsModal.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteHeader from "../components/SiteHeader.jsx";
import { categories, dishes } from "../data";

const money = (amount) => `৳${Math.round(amount).toLocaleString("en-BD")}`;

function App() {
  const [category, setCategory] = useState("All menu");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [address, setAddress] = useState("");
  const [notice, setNotice] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [selectedDish, setSelectedDish] = useState(null);

  const visibleDishes = useMemo(() => dishes.filter((dish) => {
    const categoryMatches = category === "All menu" || dish.category === category;
    const searchMatches = `${dish.name} ${dish.description} ${dish.category} ${(dish.searchTerms || []).join(" ")}`.toLowerCase().includes(search.toLowerCase());
    return categoryMatches && searchMatches;
  }), [category, search]);

  const cartItems = dishes.filter((dish) => cart[dish.id] > 0);
  const itemCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = cartItems.reduce((sum, dish) => sum + dish.price * cart[dish.id], 0);
  const deliveryFee = subtotal > 0 ? 60 : 0;
  const total = subtotal + deliveryFee;

  const updateCart = (id, amount) => setCart((current) => {
    const quantity = (current[id] || 0) + amount;
    if (quantity <= 0) {
      const next = { ...current };
      delete next[id];
      return next;
    }
    return { ...current, [id]: quantity };
  });

  const addToCart = (dish) => {
    updateCart(dish.id, 1);
    setNotice(`${dish.name} added to your bag`);
    window.setTimeout(() => setNotice(""), 2200);
  };

  const handleCheckout = async (event) => {
    event.preventDefault();
    if (!address.trim()) return;

    try {
      const response = await fetch("http://localhost:8000/api/orders/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          delivery_address: address.trim(),
          items: cartItems.map((dish) => ({ menu_item: dish.id, quantity: cart[dish.id] })),
        }),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.detail || "We couldn't place your order. Please try again.");
      }
      setOrderComplete(true);
      setCart({});
    } catch (error) {
      setNotice(error.message === "Failed to fetch"
        ? "Order service is offline. Start the Django API to place your order."
        : error.message);
      window.setTimeout(() => setNotice(""), 4500);
    }
  };

  const toggleFavorite = (id) => setFavorites((current) =>
    current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
  );

  return (
    <div className="site-shell">
      <div className="announcement">
        <Sparkles size={14} />
        <span>Your first order gets <strong>15% off</strong> — use code <strong>HELLOROSHUI</strong></span>
        <ArrowRight size={14} />
      </div>

      <SiteHeader itemCount={itemCount} onOpenCart={() => setCartOpen(true)} />

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEIGHBORHOOD, REIMAGINED</div>
            <h1>Good food.<br /><em>Good mood.</em></h1>
            <p className="hero-description">The food you love, from the places you love.<br className="desktop-break" /> Delivered fresh and right to your door.</p>
            <div className="hero-buttons">
              <a className="button button-dark" href="#menu">Explore the menu <ArrowRight size={16} /></a>
              <a className="text-link" href="#how-it-works">How it works <ArrowDown size={14} /></a>
            </div>
            <div className="social-proof">
              <div className="avatar-stack">
                <span>👩🏻</span><span>👨🏽</span><span>👩🏾</span><span>👨🏻</span>
              </div>
              <div className="proof-copy"><div><Star size={13} fill="currentColor" /> <strong>4.9</strong> <span>(2.4k+ reviews)</span></div><small>Good food makes good neighbors.</small></div>
            </div>
            <span className="hero-stamp">MADE WITH<br />♡ IN BD</span>
          </div>
          <div className="hero-visual">
            <div className="hero-image-wrap">
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/b1/Traditional_Bangladeshi_Food.jpg" alt="Traditional Bangladeshi meal with rice, curry, and side dishes" />
              <div className="image-note"><span className="note-icon">✳</span><span>Real food,<br /><strong>real good.</strong></span></div>
              <a className="hero-image-credit" href="https://commons.wikimedia.org/wiki/File:Traditional_Bangladeshi_Food.jpg" target="_blank" rel="noreferrer">Photo source & license</a>
            </div>
            <div className="floating-deal">
              <span className="deal-spark">✳</span>
              <strong>30%</strong>
              <span>OFF TODAY</span>
              <small>On neighborhood<br />favorites</small>
            </div>
            <div className="delivery-pill"><span><Truck size={16} /></span><div><strong>At your door</strong><small>in about 25 min</small></div><span className="pill-live" /></div>
          </div>
          <div className="hero-bottom-line"><span>FRESHLY MADE, LOCALLY LOVED</span><span>GOOD TASTE IS A GOOD THING</span></div>
        </section>

        <section className="benefits" id="how-it-works">
          <div className="benefit-item"><span className="benefit-icon peach"><Zap size={18} /></span><div><strong>Fast, friendly delivery</strong><small>From our kitchen to your couch</small></div></div>
          <span className="benefit-divider" />
          <div className="benefit-item"><span className="benefit-icon green"><Heart size={18} /></span><div><strong>Made with the good stuff</strong><small>Fresh ingredients, always</small></div></div>
          <span className="benefit-divider" />
          <div className="benefit-item"><span className="benefit-icon yellow"><Star size={18} /></span><div><strong>Local spots, big flavor</strong><small>Handpicked neighborhood gems</small></div></div>
        </section>

        <section className="menu-section" id="menu">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-dot" /> THE GOOD STUFF</div><h2>A little something<br /><em>for everyone.</em></h2></div>
            <div className="menu-tools">
              <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find your favorite..." aria-label="Search menu" />{search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={14} /></button>}</label>
              <button className="filter-button"><span className="filter-dot" /> Popular <ChevronDown size={14} /></button>
            </div>
          </div>
          <div className="category-row" role="tablist" aria-label="Food categories">
            {categories.map((item) => (
              <button key={item.name} role="tab" aria-selected={category === item.name} className={`category-chip ${category === item.name ? "category-active" : ""}`} onClick={() => setCategory(item.name)}>
                <span>{item.emoji}</span>{item.name}
              </button>
            ))}
          </div>
          <div className="menu-meta"><span>Showing <strong>{visibleDishes.length} delicious things</strong></span><button>View all <ArrowUpRight size={14} /></button></div>
          {visibleDishes.length ? <div className="dish-grid">
            {visibleDishes.map((dish) => (
              <article className="dish-card" key={dish.id}>
                <div className="dish-image">
                  <button className="dish-image-trigger" onClick={() => setSelectedDish(dish)} aria-label={`View details for ${dish.name}`}>
                    <img src={dish.image} alt={dish.name} loading="lazy" />
                  </button>
                  {dish.imageCreditUrl && <a className="image-credit" href={dish.imageCreditUrl} target="_blank" rel="noreferrer">{dish.imageCredit || "Image source & license"}</a>}
                  {dish.discount && <span className="discount-tag">-{dish.discount}%</span>}
                  {dish.tag && <span className="dish-tag">{dish.tag}</span>}
                  <button className={`favorite-button ${favorites.includes(dish.id) ? "is-favorite" : ""}`} aria-label={favorites.includes(dish.id) ? `Remove ${dish.name} from favorites` : `Add ${dish.name} to favorites`} onClick={() => toggleFavorite(dish.id)}><Heart size={17} fill={favorites.includes(dish.id) ? "currentColor" : "none"} /></button>
                </div>
                <div className="dish-info">
                  <div className="dish-title-row"><h3><button className="dish-title-button" onClick={() => setSelectedDish(dish)}>{dish.name}</button></h3><span className="dish-rating"><Star size={12} fill="currentColor" />{dish.rating}</span></div>
                  <p>{dish.description}</p>
                  <div className="dish-footer"><div className="price-line"><strong>{money(dish.price)}</strong>{dish.oldPrice && <del>{money(dish.oldPrice)}</del>}</div><span className="dish-time"><Clock3 size={12} />{dish.time}</span><button className="add-button" onClick={() => addToCart(dish)} aria-label={`Add ${dish.name} to bag`}><Plus size={16} /></button></div>
                </div>
              </article>
            ))}
          </div> : <div className="empty-search"><span>🍽️</span><strong>No bites found just yet.</strong><p>Try a different search or pick another category.</p><button className="button button-dark" onClick={() => { setSearch(""); setCategory("All menu"); }}>Show all food <ArrowRight size={15} /></button></div>}
        </section>

        <section className="promo-section" id="about">
          <div className="promo-copy"><span className="promo-kicker">A LITTLE LOVE, ON US</span><h2>First bite?<br /><em>It's our treat.</em></h2><p>Get 15% off your first order. Good food is even better when it's a good deal.</p><button className="promo-code" onClick={() => { navigator.clipboard?.writeText("HELLOROSHUI"); setNotice("HELLOROSHUI copied — enjoy your first order!"); window.setTimeout(() => setNotice(""), 2500); }}><span>HELLOROSHUI</span><span>Copy code <ArrowUpRight size={13} /></span></button></div>
          <div className="promo-art"><img src="/images/menu/mutton-biryani.jpg" alt="Mutton biryani" /><a className="promo-image-credit" href="https://commons.wikimedia.org/wiki/File:Mutton_biryani.JPG" target="_blank" rel="noreferrer">Photo source & license</a><span className="promo-burst"><strong>15%</strong><small>OFF YOUR<br />FIRST BITE</small></span><span className="promo-doodle">good food<br />is good mood <span>↗</span></span></div>
        </section>

        <section className="newsletter">
          <div><div className="eyebrow"><span className="eyebrow-dot" /> THE GOOD NEWS</div><h2>A little flavor<br />in your <em>inbox.</em></h2></div>
          <form onSubmit={(event) => { event.preventDefault(); setNotice("You're on the list. Keep an eye on your inbox!"); event.currentTarget.reset(); window.setTimeout(() => setNotice(""), 3000); }}><label htmlFor="newsletter-email">Good deals. Great bites. No spam—we promise.</label><div className="newsletter-input"><input id="newsletter-email" type="email" placeholder="Your email address" required /><button type="submit" aria-label="Subscribe"><ArrowRight size={18} /></button></div><small>By subscribing, you agree to receive the occasional delicious email.</small></form>
        </section>
      </main>

      <SiteFooter />

      {cartOpen && <div className="overlay" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-heading"><div><span className="eyebrow"><span className="eyebrow-dot" /> YOUR GOOD STUFF</span><h2>Your bag <span>({itemCount})</span></h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><X size={20} /></button></div>
        {cartItems.length ? <><div className="cart-list">{cartItems.map((dish) => <div className="cart-line" key={dish.id}><img src={dish.image} alt="" /><div className="cart-line-info"><strong>{dish.name}</strong><small>{money(dish.price)}</small><div className="quantity-control"><button aria-label={`Remove one ${dish.name}`} onClick={() => updateCart(dish.id, -1)}><Minus size={13} /></button><span>{cart[dish.id]}</span><button aria-label={`Add one ${dish.name}`} onClick={() => updateCart(dish.id, 1)}><Plus size={13} /></button></div></div><strong className="cart-line-total">{money(dish.price * cart[dish.id])}</strong></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Delivery</span><strong>{money(deliveryFee)}</strong></div><div className="cart-total"><span>Total</span><strong>{money(total)}</strong></div><button className="button button-dark checkout-button" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>On to checkout <ArrowRight size={16} /></button><small className="cart-footnote"><Truck size={13} /> Fresh at your door in about 25 minutes</small></div></> : <div className="empty-cart"><span>🥡</span><strong>Your bag is taking a little break.</strong><p>Let's fix that with something delicious.</p><button className="button button-dark" onClick={() => { setCartOpen(false); document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" }); }}>Find a favorite <ArrowRight size={15} /></button></div>}</aside></div>}

      {checkoutOpen && <div className="overlay" onClick={() => setCheckoutOpen(false)}><section className="checkout-modal" onClick={(event) => event.stopPropagation()}><button className="close-button modal-close" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout"><X size={20} /></button>{orderComplete ? <div className="order-success"><span className="success-icon"><Check size={26} /></span><span className="eyebrow"><span className="eyebrow-dot" /> YOU'RE ALL SET</span><h2>Good food is<br /><em>on the way.</em></h2><p>Your order's in the kitchen. Keep an eye out for something delicious.</p><button className="button button-dark" onClick={() => { setOrderComplete(false); setCheckoutOpen(false); }}>Back to the good stuff <ArrowRight size={15} /></button></div> : <><span className="eyebrow"><span className="eyebrow-dot" /> ALMOST THERE</span><h2>Where should we<br /><em>bring the good stuff?</em></h2><p className="checkout-description">Your order comes to <strong>{money(total)}</strong>, including delivery.</p><form onSubmit={handleCheckout}><label htmlFor="delivery-address">Delivery address</label><div className="address-field"><MapPin size={17} /><input id="delivery-address" value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Street address, apartment, city" required /></div><button className="button button-dark checkout-button" type="submit">Place my order <ArrowRight size={16} /></button></form><small className="checkout-note"><Truck size={13} /> Estimated delivery: 20–30 minutes</small></>}</section></div>}

      <DishDetailsModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
        onAdd={addToCart}
      />
      {notice && <div className="toast"><Check size={15} />{notice}</div>}
      <a className="scroll-top" href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="Back to top"><ArrowDown size={16} /></a>
    </div>
  );
}

export default App;
