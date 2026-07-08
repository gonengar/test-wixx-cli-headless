import { useEffect, useState } from "react";

export default function MobileStickyBookingBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className={`sticky-book${show ? " show" : ""}`} role="region" aria-label="Book your stay">
      <div className="sticky-book__text">
        <strong>Latitude Zero Lodge</strong>
        <span>Free cancellation up to 7 days</span>
      </div>
      <a className="btn btn--primary" href="/contact">Book your stay</a>
    </div>
  );
}
