import { sitePath } from '../sitePath';
export function ProductShadow({ className = '' }: { className?: string }) {
  return (
    <picture aria-hidden="true" className={`oddly-product-shadow block ${className}`}>
      <source type="image/avif" srcSet={sitePath('/images/shadow_deepblue.avif')} />
      <source type="image/webp" srcSet={sitePath('/images/shadow_deepblue.webp')} />
      <img
        src={sitePath('/images/shadow_deepblue.png')}
        alt=""
        width={256}
        height={128}
        decoding="async"
        className="w-full h-full block select-none"
      />
    </picture>
  );
}
