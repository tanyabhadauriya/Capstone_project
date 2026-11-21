import { Recycle } from "lucide-react";

export function FoodShareLogo() {
  return (
    <>
      <span className="brand-mark" aria-hidden="true">
        <Recycle className="brand-mark-recycle" strokeWidth={2.4} />
      </span>
      <span className="brand-wordmark">
        <span className="brand-food">food</span>
        <span className="brand-light">share</span>
      </span>
    </>
  );
}
