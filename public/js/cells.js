'use strict';

class CellManager {
  constructor() {
    this.container = null;
    this.scaleEl = null;
    this.towers = {};
    this.scaleMax = 4.0; // default until real data arrives
  }

  init(containerId) {
    this.container = document.getElementById(containerId);
    this.scaleEl = document.getElementById('voltageScale');
    if (!this.container) {
      console.error('[CELLS] Container not found:', containerId);
      return;
    }
    this._drawScale();
  }

  _drawScale() {
    if (!this.scaleEl) return;
    this.scaleEl.innerHTML = '';

    const max = this.scaleMax;
    const steps = 5;
    for (let i = 0; i <= steps; i++) {
      const v = (max / steps) * i;
      const mark = document.createElement('div');
      mark.className = 'voltage-mark';
      mark.textContent = v.toFixed(2) + 'V';
      mark.style.position = 'absolute';
      mark.style.bottom = ((v / max) * 100) + '%';
      mark.style.right = '0';
      mark.style.fontSize = '10px';
      mark.style.color = 'var(--text-secondary)';
      mark.style.transform = 'translateY(50%)';
      this.scaleEl.appendChild(mark);
    }
  }

  _updateScaleMax(maxCellVoltage) {
    const newMax = Math.max(maxCellVoltage + 0.5, 4.0);
    if (Math.abs(newMax - this.scaleMax) > 0.05) {
      this.scaleMax = newMax;
      this._drawScale();
    }
  }

  _getBarColor(voltage, minAllowed, maxAllowed) {
    // Fallback defaults if settings not yet received
    const cmin = minAllowed || 2.5;
    const cmax = maxAllowed || 3.65;

    // Red: outside safe limits
    if (voltage >= cmax || voltage <= cmin) return 'danger';

    // Divide safe range into thirds
    const range = cmax - cmin;
    const third = range / 3;
    const lowBound = cmin + third;      // bottom/middle boundary
    const highBound = cmin + third * 2; // middle/top boundary

    if (voltage >= highBound) return '';          // top third — green (default)
    if (voltage >= lowBound)  return 'warning';   // middle third — yellow
    return 'low';                                 // bottom third — orange
  }

  updateAllCells({ cellVoltages, cellResistances, minAllowedCellVoltage, maxAllowedCellVoltage }) {
    if (!this.container) return;

    const entries = Object.entries(cellVoltages)
      .filter(([key]) => /^cellVoltage\d+$/.test(key))
      .sort((a, b) => parseInt(a[0].match(/\d+/)[0]) - parseInt(b[0].match(/\d+/)[0]));

    if (entries.length === 0) return;

    const maxV = Math.max(...entries.map(([, v]) => v));
    this._updateScaleMax(maxV);

    entries.forEach(([path, voltage]) => {
      const cellId = path.match(/\d+/)[0];
      const resistance = cellResistances[`cellResistance${cellId}`];
      this._updateCell(cellId, voltage, resistance, minAllowedCellVoltage, maxAllowedCellVoltage);
    });
  }

  _updateCell(cellId, voltage, resistance, minAllowed, maxAllowed) {
    let tower = this.towers[cellId];

    if (!tower) {
      tower = document.createElement('div');
      tower.className = 'cell-tower';

      const barWrap = document.createElement('div');
      barWrap.className = 'tower-bar-wrap';

      const bar = document.createElement('div');
      bar.className = 'tower-bar';
      barWrap.appendChild(bar);

      const info = document.createElement('div');
      info.className = 'tower-info';

      const voltageEl = document.createElement('div');
      voltageEl.className = 'tower-voltage';

      const resistanceEl = document.createElement('div');
      resistanceEl.className = 'tower-resistance';

      const label = document.createElement('div');
      label.className = 'tower-label';
      label.textContent = `Cell ${cellId}`;

      info.appendChild(voltageEl);
      info.appendChild(resistanceEl);

      tower.appendChild(barWrap);
      tower.appendChild(info);
      tower.appendChild(label);

      this.container.appendChild(tower);
      this.towers[cellId] = tower;
    }

    const heightPct = Math.min((voltage / this.scaleMax) * 100, 100);
    const bar = tower.querySelector('.tower-bar');
    bar.style.height = heightPct + '%';
    bar.className = 'tower-bar ' + this._getBarColor(voltage, minAllowed, maxAllowed);

    tower.querySelector('.tower-voltage').textContent = voltage.toFixed(3) + 'V';
    tower.querySelector('.tower-resistance').textContent =
      resistance !== undefined ? (resistance * 1000).toFixed(2) + ' mΩ' : '-- mΩ';
  }
}

const CellVisualizer = new CellManager();
