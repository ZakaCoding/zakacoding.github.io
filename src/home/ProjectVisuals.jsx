/* eslint-disable react/prop-types */
// Small live-HTML pictures of each project, drawn from the Penpot v3 cards.
function DesignStudio() {
  return (
    <div className="v-app">
      <div className="v-app-bar"><i /><i /><i /><span>design.zakacoding.dev</span></div>
      <div className="v-app-body">
        <div className="v-side">
          <b>Layers</b>
          <ul>
            <li className="is-strong">Board</li>
            <li className="d1">Header</li>
            <li className="d2 is-sel">Title</li>
            <li className="d2">Button</li>
            <li className="d1">Photo</li>
            <li className="d1">Footer</li>
          </ul>
        </div>
        <div className="v-canvas">
          <small>Board</small>
          <div className="v-board">
            <i className="bar bar-kicker" />
            <span className="v-select"><i className="bar bar-h" /><i className="bar bar-h short" /></span>
            <i className="bar bar-t" /><i className="bar bar-t short" />
            <i className="v-pill" />
            <i className="v-photo" />
            <span className="v-cursor">Craft</span>
          </div>
        </div>
        <div className="v-side v-props">
          <b>Design</b>
          <div className="v-fields"><span>X 14</span><span>Y 38</span><span>W 124</span><span>H 34</span></div>
          <b>Text</b>
          <span className="v-field">Geist · 600</span>
          <b>Fill</b>
          <span className="v-field"><i className="v-swatch" />ink</span>
        </div>
      </div>
    </div>
  );
}

function Craft() {
  return (
    <div className="v-craft">
      <div className="v-craft-panel">
        <div className="v-craft-head"><span className="v-avatar">C</span><span><b>Craft</b><small>working on Board</small></span></div>
        <p className="v-prompt">Add a hero with one photo and a button.</p>
        <div className="v-progress"><code>layer 3 of 14 · hero</code><span><i /></span></div>
      </div>
      <div className="v-craft-board">
        <div className="v-craft-copy">
          <i className="bar bar-kicker" />
          <i className="bar bar-h" /><i className="bar bar-h short" />
          <i className="bar bar-t" /><i className="bar bar-t short" />
          <span className="v-paint"><i className="v-pill" /><span className="v-cursor">Craft</span></span>
        </div>
        <div className="v-next"><code>next</code></div>
      </div>
    </div>
  );
}

function Owa() {
  return (
    <div className="v-term">
      <p><b>$ owa</b></p>
      <p className="v-term-ask">› explain this repository</p>
      <p className="v-term-dim">reading the code first…</p>
      <p className="v-term-dim">model: local, via Ollama</p>
      <p><i className="v-term-cursor" /></p>
    </div>
  );
}

function OpenCmap() {
  return (
    <div className="v-cmap">
      <svg viewBox="0 0 300 260" preserveAspectRatio="none"><path d="M150 70V190M70 130H230" /></svg>
      <span className="v-node v-node-main">idea</span>
      <span className="v-node v-node-l">reason</span>
      <span className="v-node v-node-r">link</span>
      <span className="v-node v-node-b">question</span>
    </div>
  );
}

function CklDevelopers() {
  return (
    <div className="v-portal">
      <ul>
        <li><i />system catalog<span /></li>
        <li className="is-live"><i />live status<span /></li>
        <li><i />CI/CD map<span /></li>
      </ul>
    </div>
  );
}

const VISUALS = { 'design-studio': DesignStudio, craft: Craft, owa: Owa, 'open-cmap': OpenCmap, 'ckl-developers': CklDevelopers };

export function ProjectVisual({ id }) {
  const Visual = VISUALS[id];
  return Visual ? <Visual /> : null;
}
