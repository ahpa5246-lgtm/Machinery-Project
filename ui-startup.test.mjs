import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

// Exercise the same inline calculation and button handlers used by index.html,
// with only DOM and delayed WebGL initialization substituted.
const page = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const numericHelpers = page.slice(page.indexOf('const num=k=>'), page.indexOf('const beltText ='));
const beltAssessment = page.slice(page.indexOf('function assessBelt('), page.indexOf('let frame,model,latched=false;'));
const controlHandlers = page.slice(page.indexOf('let frame,model,latched=false;'), page.indexOf('function operatorReadout('));

function fixture() {
  const nodes = new Map();
  const node = id => {
    if (!nodes.has(id)) {
      const attrs = {};
      nodes.set(id, {
        value: '', selectedIndex: 0, disabled: false, style: {},
        innerHTML: '', textContent: '',
        setAttribute(name, value) { attrs[name] = String(value); },
        getAttribute(name) { return attrs[name] ?? null; },
        checkValidity() { return this.value !== ''; },
        replaceChildren() { this.innerHTML = ''; },
        querySelectorAll() { return []; }
      });
    }
    return nodes.get(id);
  };
  const values = {
    batch: 60, target: 18, slots: 12, gap: 25, plate: 3, time: 1, flow: 250,
    factor: 1.5, drag: 0.15, guide: 0.12, labTight: 12, labSlack: 8,
    labAngle: 120, driveWrap: 120, driveSlack: 15
  };
  for (const [id, value] of Object.entries(values)) node(id).value = String(value);
  node('kind').selectedIndex = 1;
  node('form').checkValidity = () => Object.keys(values).slice(0, 9).every(id => node(id).checkValidity());
  const context = vm.createContext({
    $: id => node(id),
    put(id, content) { node(id).innerHTML = content; },
    ar: false, machine: () => '<svg></svg>',
    cancelAnimationFrame() {}, requestAnimationFrame() { return 1; },
    beltFields: ['labTight', 'labSlack', 'labAngle', 'driveWrap', 'driveSlack'].map(id => [id]),
    beltText: { invalid: 'Invalid', fail: 'Slip', pass: 'Within traction limit', block: 'Blocked' }
  });
  vm.runInContext(numericHelpers + '\n' + beltAssessment + '\n' + controlHandlers, context);
  const input = () => node('form').oninput();
  const startPreview = () => vm.runInContext(`
    // init3D assigns preview before rebuilding; if model is null there is
    // not yet a jet or table. Rebuild creates them when inputs become valid.
    preview = { render() {}, rebuild() { this.jet = { visible: false }; } };
    if (model) preview.rebuild(model);
  `, context);
  const previewJet = () => vm.runInContext('preview.jet', context);
  return { node, input, startPreview, previewJet };
}

test('a required input cleared before WebGL starts can be corrected without reloading', () => {
  const { node, input, startPreview, previewJet } = fixture();
  input();
  node('flow').value = '';
  input();
  assert.equal(node('play').disabled, true);
  assert.ok(node('err').innerHTML);
  startPreview();
  assert.equal(previewJet(), undefined);

  node('flow').value = '250';
  assert.doesNotThrow(input);
  assert.equal(node('err').innerHTML, '');
  assert.equal(node('play').disabled, false);
  assert.match(node('telemetry').innerHTML, /0 \/ 60 bottles · Valve closed/);
  assert.equal(previewJet().visible, false);
});

test('emergency stop can latch and be reset while a delayed preview has no jet', () => {
  const { node, input, startPreview } = fixture();
  node('flow').value = '';
  input();
  startPreview();
  assert.doesNotThrow(() => node('estop').onclick());
  assert.equal(node('play').disabled, true);
  assert.equal(node('ack').disabled, false);
  assert.equal(node('estop').getAttribute('aria-pressed'), 'true');
  assert.match(node('telemetry').innerHTML, /Valve closed · Stop latched/);
  node('flow').value = '250';
  input();
  assert.equal(node('play').disabled, true);
  node('ack').onclick();
  assert.equal(node('estop').getAttribute('aria-pressed'), 'false');
  assert.equal(node('play').disabled, false);
});

test('normal emergency stop still closes an existing preview jet', () => {
  const { node, input, startPreview, previewJet } = fixture();
  input();
  startPreview();
  previewJet().visible = true;
  node('estop').onclick();
  assert.equal(previewJet().visible, false);
  assert.equal(node('play').disabled, true);
  assert.match(node('telemetry').innerHTML, /Valve closed · Stop latched/);
});
