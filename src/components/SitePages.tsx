import { sitePath } from '../sitePath';
import { EnquiryForm } from './EnquiryForm';

const productUrl = sitePath('/objects/object-001');
const imageRoot = sitePath('/images/object-001/');

export function HomeObject() {
  return (
    <section id="object-001" className="content-block split-panel home-object">
      <div>
        <p className="eyebrow">The first ODDLY object</p>
        <h2>Object 001.</h2>
        <p className="lede">Perforated aluminium, frosted orange glass and three tactile controls.</p>
        <a className="site-button" href={productUrl}>Explore Object 001 ↗</a>
      </div>
      <img src={imageRoot + 'desk.webp'} alt="Object 001 on a desk, beside a closed notebook" width={1440} height={945} loading="lazy" />
    </section>
  );
}

export function ObjectsPage() {
  return (
    <section className="content-block collection-page">
      <h1>Objects.</h1>
      <div className="collection-grid">
        <a className="collection-card" href={productUrl}>
          <img src={imageRoot + 'studio.webp'} alt="Object 001 in the studio" width={1440} height={945} fetchPriority="high" />
          <div><h2>Object 001</h2><p>Portable speaker concept</p><span aria-hidden="true">↗</span></div>
        </a>
        <a className="collection-card next-object" href={sitePath('/checkout')}>
          <div><h2>What’s next?</h2><p>Get updates on upcoming objects.</p><span aria-hidden="true">↗</span></div>
        </a>
      </div>
    </section>
  );
}

export function ProcessPage() {
  return (
    <>
      <section className="content-block split-panel process-opening">
        <div><h1>Process.</h1><p className="lede">Object 001 began with a rounded shell, three controls and a single orange finish. V4 gives that shape the details you see when you pick it up.</p></div>
        <img src={imageRoot + 'grille.webp'} alt="Close-up of the chamfered holes in the orange aluminium grille" width={1432} height={1050} />
      </section>
      <section className="content-block paper-panel process-steps" aria-label="Design process">
        <article><h2>Find the shape.</h2><p>A rounded rectangular section gives the speaker a stable base and leaves a flat area along the top for the controls.</p></article>
        <article><h2>Model the details.</h2><p>The V4 grille has 1,161 through-holes. A liner sits behind it, with separate bezels, seals, charging hardware and a carry loop.</p></article>
        <article><h2>Put it under light.</h2><p>Neutral studio lights bring out the aluminium grain and the recessed wordmark in the frosted glass. The sequence captures the model every five degrees.</p></article>
        <a className="site-button" href={productUrl + '#assembly'}>See the exploded assembly ↗</a>
      </section>
    </>
  );
}

export function AboutPage() {
  return (
    <section className="content-block split-panel about-opening">
      <div><h1>Make<br />some <span>noise.</span></h1><p className="lede">ODDLY designs audio objects with colour, character and a shape of their own.</p></div>
      <div className="about-manifesto">
        <h2>A new shape of sound.</h2>
        <p>Object 001 is our first study in how a speaker can feel like an object you want to live with. Its form makes room for materials you can recognise by touch and controls you can find without looking.</p>
        <a className="text-action" href={sitePath('/objects')}>Explore the objects ↗</a>
        <a className="text-action" href={sitePath('/contact')}>Contact ODDLY ↗</a>
      </div>
    </section>
  );
}

export function ContactPage() {
  return (
    <section className="content-block split-panel contact-opening">
      <div><h1>Contact.</h1><p className="lede">Questions about Object 001, the design process or working with ODDLY? Send us a message.</p></div>
      <EnquiryForm kind="contact" />
    </section>
  );
}

export function BagPage({ inBag, onToggleBag }: { inBag: boolean; onToggleBag: () => void }) {
  return (
    <section className="content-block form-page">
      <h1>Bag.</h1>
      {inBag ? (
        <>
          <div className="bag-line">
            <img src={imageRoot + 'orbit/frame-000.webp'} alt="" width={800} height={525} />
            <div><a href={productUrl}>Object 001</a><p>Portable speaker concept</p></div>
            <button className="text-action" type="button" onClick={onToggleBag}>Remove</button>
          </div>
          <p>Object 001 is currently in development.</p>
          <a className="site-button" href={sitePath('/checkout')}>Get launch updates ↗</a>
        </>
      ) : <><p>Your bag is empty.</p><a className="site-button" href={sitePath('/objects')}>Browse objects ↗</a></>}
    </section>
  );
}

export function CheckoutPage() {
  return (
    <section className="content-block split-panel contact-opening">
      <div><a href={sitePath('/bag')} className="breadcrumb">← Bag</a><h1>Launch<br />updates.</h1><p className="lede">Leave your email for news about Object 001’s availability and launch.</p></div>
      <EnquiryForm kind="launch" />
    </section>
  );
}

export function NotFoundPage() {
  return (
    <section className="content-block form-page">
      <h1>Page not found.</h1><a className="site-button" href={sitePath('/')}>Back to ODDLY</a>
    </section>
  );
}
