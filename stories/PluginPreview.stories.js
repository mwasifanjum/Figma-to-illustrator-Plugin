import './plugin-ui.css';

export default {
  title: 'Marketing/PluginScreenshot',
  parameters: {
    layout: 'fullscreen',
  },
};

export const DefaultView = () => {
  const wrapper = document.createElement('div');
  wrapper.style.padding = '40px';
  wrapper.style.background = '#121212';
  wrapper.style.minHeight = '100vh';
  wrapper.style.display = 'flex';
  wrapper.style.justifyContent = 'center';
  wrapper.style.alignItems = 'flex-start';

  const container = document.createElement('div');
  container.className = 'plugin-container';
  container.style.width = '300px';
  container.style.background = '#1e1e1e';
  container.style.borderRadius = '2px';
  container.style.boxShadow = '0 10px 50px rgba(0,0,0,0.6)';
  container.style.overflow = 'hidden';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';

  container.innerHTML = `
    <div class="content">
      <div class="title-row">
        <div class="title-group">
          <svg class="brand-icon" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g clip-path="url(#clip0_brand)">
              <rect width="128" height="128" rx="22" fill="white"/>
              <path d="M128 0H0V128H128V0Z" fill="white"/>
              <path d="M32.5647 111.656C31.2021 111.656 30.0342 111.177 29.0609 110.218C28.0876 109.26 27.6084 108.092 27.6234 106.715C27.6084 105.367 28.0876 104.214 29.0609 103.255C30.0342 102.297 31.2021 101.818 32.5647 101.818C33.8824 101.818 35.0278 102.297 36.0011 103.255C36.9894 104.214 37.491 105.367 37.5059 106.715C37.491 107.628 37.2514 108.459 36.7872 109.208C36.338 109.957 35.7391 110.556 34.9904 111.005C34.2567 111.439 33.4481 111.656 32.5647 111.656Z" fill="black"/>
              <path d="M100.215 65.4106V111.409H91.8828V65.4106H100.215Z" fill="black"/>
              <path d="M52.0231 111.409H43.1289L59.3227 65.4106H69.6096L85.8259 111.409H76.9316L64.6458 74.844H64.2864L52.0231 111.409ZM52.3151 93.3737H76.5722V100.067H52.3151V93.3737Z" fill="black"/>
              <path d="M100.217 36.2651V42.9583H69.8457V36.2651H100.217Z" fill="black"/>
              <path d="M27.7715 62.611V16.6123H57.2394V23.5975H36.1043V36.0854H55.2179V43.0705H36.1043V62.611H27.7715Z" fill="black"/>
            </g>
            <defs><clipPath id="clip0_brand"><rect width="128" height="128" rx="22" fill="white"/></clipPath></defs>
          </svg>
          <span class="title">Export to Illustrator</span>
          <span class="version">v2.9.0</span>
        </div>
      </div>

      <div id="frameInfo" class="frame-info">
        <div style="display: flex; align-items: center; gap: 8px; flex: 1;">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" style="opacity: 0.6;">
            <path d="M3.5 0V12M8.5 0V12M0 3.5H12M0 8.5H12" stroke="currentColor" stroke-width="1.2"/>
          </svg>
          <span id="frameName">141 frames: Cover, Intro, Home +138 more</span>
        </div>
        <div class="how-to-link">How to Use</div>
      </div>
      
      <div class="section-title">Grid Configuration</div>
      <div class="grid-2">
        <div class="input-group">
          <div class="input-label">Frames per Row</div>
          <input type="number" class="input-field" value="5" style="width:100%">
        </div>
        <div class="input-group">
          <div class="input-label">Gap Spacing (pt)</div>
          <input type="number" class="input-field" value="72" style="width:100%">
        </div>
      </div>

      <div class="section-title">Sizing & Format</div>
      <div class="grid-2">
        <div class="input-group">
          <div class="input-label">Size Mode</div>
          <select class="input-field" style="width:100%">
            <option selected>Actual Size (1x)</option>
          </select>
        </div>
        <div class="input-group">
          <div class="input-label">Color Mode</div>
          <select class="input-field" style="width:100%">
            <option>RGB (Digital)</option>
            <option selected>CMYK (Print)</option>
          </select>
        </div>
      </div>

      <div class="section-title">Output Processing</div>
      <div class="grid-2">
        <div class="input-group">
          <div class="input-label">Image DPI (Linked)</div>
          <select class="input-field" style="width:100%">
            <option selected>300 DPI (Print)</option>
          </select>
        </div>
        <div class="input-group">
          <div class="input-label">&nbsp;</div>
          <label class="checkbox-label"><input type="checkbox" checked> Outline Strokes</label>
          <label class="checkbox-label"><input type="checkbox"> Outline Text</label>
          <label class="checkbox-label"><input type="checkbox" checked> Strip Hidden</label>
        </div>
      </div>
      
      <div class="legend">
        <div class="legend-item"><div class="dot green"></div>Text layers — fully editable with Character Styles</div>
        <div class="legend-item"><div class="dot blue"></div>Vectors & shapes — live paths & swatches</div>
        <div class="legend-item"><div class="dot amber"></div>Images exported as linked PNGs</div>
        <div class="legend-item"><div class="dot red"></div>Effects rasterized to PNG</div>
      </div>
    </div>
    
    <div class="footer">
      <button class="btn">Export Selected as SVG</button>
    </div>
  `;
  
  wrapper.appendChild(container);
  return wrapper;
};
