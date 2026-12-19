import { useMemo, useState } from "react";
import { ArrowRight, Clock3, Heart, Search, ShoppingBag, Star, X } from "lucide-react";
import { Link } from "react-router-dom";
import DishDetailsModal from "../components/DishDetailsModal.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteHeader from "../components/SiteHeader.jsx";
import { categories, dishes } from "../data";

const money = (amount) => `৳${Math.round(amount).toLocaleString("en-BD")}`;

function MenuPage() {
  const [category, setCategory] = useState("All menu");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [notice, setNotice] = useState("");
  const [selectedDish, setSelectedDish] = useState(null);

  const visibleDishes = useMemo(() => dishes.filter((dish) => {
    const categoryMatches = category === "All menu" || dish.category === category;
    const searchMatches = `${dish.name} ${dish.description} ${dish.category} ${(dish.searchTerms || []).join(" ")}`.toLowerCase().includes(search.toLowerCase());
    return categoryMatches && searchMatches;
  }), [category, search]);
  const itemCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const cartItems = dishes.filter((dish) => cart[dish.id] > 0);
  const total = cartItems.reduce((sum, dish) => sum + dish.price * cart[dish.id], 0);

  const addToBag = (dish) => {
    setCart((current) => ({ ...current, [dish.id]: (current[dish.id] || 0) + 1 }));
    setNotice(`${dish.name} added to your bag`);
    window.setTimeout(() => setNotice(""), 2200);
  };

  return (
    <div className="site-shell">
      <div className="announcement"><span>Fresh food, lovely moments — free delivery on orders over ৳1,500</span></div>
      <SiteHeader itemCount={itemCount} onOpenCart={() => setCartOpen(true)} />
      <main className="menu-page">
        <div className="eyebrow"><span className="eyebrow-dot" /> MADE FRESH, JUST FOR YOU</div>
        <div className="menu-page-heading">
          <div><h1>Find your <em>favorite.</em></h1><p>Neighborhood-loved bites, made fresh and delivered with care.</p></div>
          <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find your favorite..." aria-label="Search menu" />{search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={14} /></button>}</label>
        </div>
        <div className="category-row" role="tablist" aria-label="Food categories">
          {categories.map((item) => <button key={item.name} role="tab" aria-selected={category === item.name} className={`category-chip ${category === item.name ? "category-active" : ""}`} onClick={() => setCategory(item.name)}><span>{item.emoji}</span>{item.name}</button>)}
        </div>
        {visibleDishes.length ? <div className="dish-grid">
          {visibleDishes.map((dish) => (
            <article className="dish-card" key={dish.id}>
              <div className="dish-image">
                <button className="dish-image-trigger" onClick={() => setSelectedDish(dish)} aria-label={`View details for ${dish.name}`}>
                  <img src={dish.image} alt={dish.name} loading="lazy" />
                </button>
                {dish.imageCreditUrl && <a className="image-credit" href={dish.imageCreditUrl} target="_blank" rel="noreferrer">{dish.imageCredit || "Image source & license"}</a>}
                {dish.discount && <span className="discount-tag">-{dish.discount}%</span>}
                <button className={`favorite-button ${favorites.includes(dish.id) ? "is-favorite" : ""}`} aria-label={`Toggle ${dish.name} favorite`} onClick={() => setFavorites((current) => current.includes(dish.id) ? current.filter((id) => id !== dish.id) : [...current, dish.id])}><Heart size={17} fill={favorites.includes(dish.id) ? "currentColor" : "none"} /></button>
              </div>
              <div className="dish-info">
                <div className="dish-title-row"><h3><button className="dish-title-button" onClick={() => setSelectedDish(dish)}>{dish.name}</button></h3><span className="dish-rating"><Star size={12} fill="currentColor" />{dish.rating}</span></div>
                <p>{dish.description}</p>
                <div className="dish-footer"><div className="price-line"><strong>{money(dish.price)}</strong>{dish.oldPrice && <del>{money(dish.oldPrice)}</del>}</div><span className="dish-time"><Clock3 size={12} />{dish.time}</span><button className="add-button" onClick={() => addToBag(dish)} aria-label={`Add ${dish.name} to bag`}>+</button></div>
              </div>
            </article>
          ))}
        </div> : <div className="empty-search"><span>🍽️</span><strong>No bites found just yet.</strong><p>Try a different search or pick another category.</p></div>}
        <div className="menu-page-home"><Link className="button button-dark" to="/">Back to home <ArrowRight size={15} /></Link></div>
      </main>
      <SiteFooter />
      {cartOpen && <div className="overlay" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-heading"><div><span className="eyebrow"><span className="eyebrow-dot" /> YOUR GOOD STUFF</span><h2>Your bag <span>({itemCount})</span></h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><X size={20} /></button></div>{cartItems.length ? <><div className="cart-list">{cartItems.map((dish) => <div className="cart-line" key={dish.id}><img src={dish.image} alt="" /><div className="cart-line-info"><strong>{dish.name}</strong><small>{money(dish.price)} · Qty {cart[dish.id]}</small></div><strong className="cart-line-total">{money(dish.price * cart[dish.id])}</strong></div>)}</div><div className="cart-summary"><div className="cart-total"><span>Subtotal</span><strong>{money(total)}</strong></div><Link className="button button-dark checkout-button" to="/">Checkout on home <ArrowRight size={16} /></Link></div></> : <div className="empty-cart"><ShoppingBag size={36} /><strong>Your bag is taking a little break.</strong><p>Let's fix that with something delicious.</p></div>}</aside></div>}
      <DishDetailsModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
        onAdd={addToBag}
      />
      {notice && <div className="toast"><ShoppingBag size={15} />{notice}</div>}
    </div>
  );
}

export default MenuPage;
