import { useEffect } from "react";
import { Clock3, ShoppingBag, Star, X } from "lucide-react";

const money = (amount) => `৳${Math.round(amount).toLocaleString("en-BD")}`;

function DishDetailsModal({ dish, onClose, onAdd }) {
  useEffect(() => {
    if (!dish) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dish, onClose]);

  if (!dish) return null;

  return (
    <div className="overlay dish-details-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="dish-details-modal" role="dialog" aria-modal="true" aria-labelledby="dish-details-title">
        <button className="close-button dish-details-close" onClick={onClose} aria-label="Close food details">
          <X size={20} />
        </button>
        <div className="dish-details-image">
          <img src={dish.image} alt={dish.name} />
        </div>
        <div className="dish-details-content">
          <span className="dish-details-category">{dish.category}</span>
          <h2 id="dish-details-title">{dish.name}</h2>
          <p>{dish.description}</p>
          <div className="dish-details-meta">
            <span><Star size={15} fill="currentColor" /> {dish.rating} rating</span>
            <span><Clock3 size={15} /> {dish.time}</span>
          </div>
          {dish.imageCreditUrl && <a className="dish-details-credit" href={dish.imageCreditUrl} target="_blank" rel="noreferrer">{dish.imageCredit || "Image source & license"}</a>}
          <div className="dish-details-price">
            <strong>{money(dish.price)}</strong>
            {dish.oldPrice && <del>{money(dish.oldPrice)}</del>}
            {dish.discount && <span>{dish.discount}% OFF</span>}
          </div>
          <button className="button button-dark dish-details-add" onClick={() => {
            onAdd(dish);
            onClose();
          }}>
            <ShoppingBag size={16} /> Add to bag
          </button>
        </div>
      </section>
    </div>
  );
}

export default DishDetailsModal;
