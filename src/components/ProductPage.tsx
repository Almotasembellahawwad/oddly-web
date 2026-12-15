import { sitePath } from '../sitePath';
import { useState } from 'react';
import { OrbitViewer } from './OrbitViewer';

const imageRoot = sitePath('/images/object-001/');
const features = [
  { name: 'Grille', detail: 'Signal Orange anodised aluminium, with 1,161 through-holes and chamfered perforations.' },
  { name: 'Acoustic liner', detail: 'A dark woven lining sits behind the perforations.' },
  { name: 'Control spine', detail: 'Three rubber controls and an amber indicator ring sit along the top.' },
  { name: 'End assemblies', detail: 'Frosted orange glass, satin chrome bezels and a recessed wordmark.' },
  { name: 'Carry and charge', detail: 'An elastomer carry loop and a recessed USB-C connector in the concept assembly.' },
];

export function ProductPage({ inBag, onToggleBag }: { inBag: boolean; onToggleBag: () => void }) {
  const [activePart, setActivePart] = useState(0);
  return (
    <>
      <section className="content-block product-opening">
        <div className="product-opening-copy">
          <a href={sitePath('/objects')} className="breadcrumb">← Objects</a>
          <h1>Object <span>001.</span></h1>
          <p className="lede">A portable speaker concept in perforated aluminium and frosted orange glass.</p>
          <div className="site-actions">
            <a href="#rotation" className="site-button">Explore in 360°</a>
            <button className="site-button site-button-outline" onClick={onToggleBag} aria-pressed={inBag}>
              {inBag ? 'Saved to bag' : 'Save to bag'}
            </button>
          </div>
        </div>
        <div className="product-opening-art">
          <img src={imageRoot + 'orbit/frame-000.webp'} alt="Orange Object 001 with chrome edges and an engraved glass cap" width={800} height={525} fetchPriority="high" />
        </div>
      </section>
      <OrbitViewer />
      <section className="content-block paper-panel assembly-section" id="assembly" aria-labelledby="assembly-heading">
        <h2 id="assembly-heading">Under the shell.</h2>
        <div className="assembly-grid">
          <figure>
            <img src={imageRoot + 'exploded.webp'} alt="Exploded Object 001 showing the shell, liner, controls, bezels and glass caps" width={1240} height={760} loading="lazy" />
            <figcaption>Exploded view of the V4 concept assembly</figcaption>
          </figure>
          <div className="assembly-parts" aria-label="Assembly details">
            {features.map((part, index) => (
              <div key={part.name}>
                <button aria-expanded={activePart === index} aria-controls={'part-' + index}
                  onClick={() => setActivePart(activePart === index ? -1 : index)}>
                  {part.name}<span aria-hidden="true">{activePart === index ? '−' : '+'}</span>
                </button>
                <p id={'part-' + index} hidden={activePart !== index}>{part.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="content-block product-in-context split-panel" aria-labelledby="release-heading">
        <img src={imageRoot + 'desk.webp'} alt="Object 001 on a desk beside a notebook, showing the USB-C connector and carry loop" width={1440} height={945} loading="lazy" />
        <div>
          <h2 id="release-heading">Object 001<br />is a concept.</h2>
          <p>Release details, pricing and production specifications are still to be announced.</p>
          <a className="site-button" href={sitePath('/checkout')}>Get launch updates</a>
          <a className="text-action" href={sitePath('/process')}>See the design process ↗</a>
        </div>
      </section>
    </>
  );
}
