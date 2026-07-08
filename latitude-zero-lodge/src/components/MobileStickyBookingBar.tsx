import { useEffect, useState } from "react";

export default function MobileStickyBookingBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className={`sticky-bar${show ? " show" : ""}`} role="region" aria-label="Book your stay">
      <span className="sticky-bar__label">
        Latitude Zero Lodge
        <small>Free cancellation up to 7 days out</small>
      </span>
      <a className="btn btn--primary" href="/rooms">Book your stay</a>
    </div>
  );
}
