import m87 from "@/assets/m87-black-hole.jpg";

/** Demo document shown on first load (local sample only, not fetched). */
export const SAMPLE_DOCUMENT_HTML = `
<div style="text-align: center; margin-bottom: 2em;">
  <h1>🌌 Understanding Black Holes</h1>
  <p style="color: #666;">A Comprehensive Guide to Cosmic Phenomena</p>
</div>

<h2>📝 Introduction</h2>
<p>Black holes represent one of the most fascinating phenomena in our universe. These cosmic objects are regions of spacetime where gravitational forces are so strong that nothing, not even light, can escape once it passes the event horizon.</p>

<div style="background: #f8f9fa; padding: 1em; border-left: 4px solid #0065FF; margin: 1em 0;">
  <p>💡 <strong>Key Concepts:</strong></p>
  <ul>
    <li>Event Horizon</li>
    <li>Singularity</li>
    <li>Hawking Radiation</li>
    <li>Gravitational Lensing</li>
  </ul>
</div>

<h2>🌟 Types of Black Holes</h2>
<ul>
  <li><strong>Stellar:</strong> about 3 to 100 times the mass of the Sun. Forms when a massive star collapses. Example: Cygnus X-1.</li>
  <li><strong>Intermediate:</strong> about 100 to 100,000 times the mass of the Sun. Its origin is still an open question. Example: HLX-1.</li>
  <li><strong>Supermassive:</strong> more than 100,000 times the mass of the Sun. Found in the centers of galaxies. Example: Sagittarius A*.</li>
</ul>

<h2>⚛️ Key Mathematical Concepts</h2>
<pre><code class="language-typescript">interface BlackHoleProperties {
  schwarzschildRadius: number;  // Kilometers, Rs = 2GM/c²
  mass: number;                 // Solar masses
  temperature: number;          // Hawking radiation
  surfaceGravity: number;       // At the event horizon
}

const sagittariusA: BlackHoleProperties = {
  schwarzschildRadius: 1.23e7,   // Kilometers
  mass: 4.154e6,                 // Solar masses
  temperature: 1.5e-14,          // Kelvin
  surfaceGravity: 3.7e6          // m/s²
};</code></pre>

<h2>🎯 Current Research Areas</h2>
<ul data-type="taskList">
  <li data-checked="true" data-type="taskItem">
    <label><input type="checkbox" checked><span></span></label>
    <div>First image of black hole M87* <span style="color: #36B37E;">(Completed 2019)</span></div>
  </li>
  <li data-checked="true" data-type="taskItem">
    <label><input type="checkbox" checked><span></span></label>
    <div>Detection of gravitational waves <span style="color: #36B37E;">(LIGO, 2015)</span></div>
  </li>
  <li data-checked="false" data-type="taskItem">
    <label><input type="checkbox"><span></span></label>
    <div>Information paradox resolution <span style="color: #FF8B00;">(Ongoing Research)</span></div>
  </li>
  <li data-checked="false" data-type="taskItem">
    <label><input type="checkbox"><span></span></label>
    <div>Quantum gravity effects <span style="color: #0065FF;">(Theoretical Work)</span></div>
  </li>
</ul>

<h2>📊 Observable Properties</h2>
<h3>Event Horizon Properties</h3>
<div style="background: #f8f9fa; padding: 1em; border: 1px solid #ddd; border-radius: 4px;">
  <p><strong>Schwarzschild Radius Formula:</strong></p>
  <p style="text-align: center; font-size: 1.2em;">Rs = 2GM/c²</p>
  <p>Where:</p>
  <ul>
    <li>G = Gravitational constant</li>
    <li>M = Mass of the black hole</li>
    <li>c = Speed of light</li>
  </ul>
</div>

<h2>🖼️ Visual References</h2>
<p>First-ever image of a black hole (M87*):</p>
<img src="${m87}" width="1280" height="746" alt="A glowing orange ring around the dark shadow of the black hole M87*">
<p style="font-size: 12px; color: #666;">Figure 1: M87* black hole captured by the Event Horizon Telescope (2019). Credit: <a href="https://www.eso.org/public/images/eso1907a/">EHT Collaboration</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>

<h2>🌡️ Hawking Radiation</h2>
<div style="background: #fff3f3; padding: 1em; border: 1px solid #ff0000; border-radius: 4px; margin: 1em 0;">
  <p>🚨 <strong>Critical Concept:</strong></p>
  <p>Hawking radiation suggests that black holes aren't entirely "black" - they emit a tiny amount of thermal radiation. This leads to a fundamental paradox in quantum mechanics and general relativity.</p>
  <ul>
    <li>Temperature inversely proportional to mass</li>
    <li>Leads to eventual evaporation</li>
    <li>Challenges unitarity in quantum mechanics</li>
  </ul>
</div>

<h2>🔗 Further Reading</h2>
<ul>
  <li>📚 <a href="https://en.wikipedia.org/wiki/General_relativity">General relativity (Wikipedia)</a></li>
  <li>🌌 <a href="https://en.wikipedia.org/wiki/Hawking_radiation">Hawking radiation (Wikipedia)</a></li>
  <li>🔭 <a href="https://www.ligo.caltech.edu/page/what-are-gw">What are gravitational waves? (LIGO)</a></li>
  <li>📊 <a href="https://science.nasa.gov/universe/black-holes/">Black holes (NASA)</a></li>
</ul>
`;
