const M3_SPECS = {
  compact:  { width: 360, height: 800, columns: 4, margin: 16, gutter: 16, name: 'M3 Compact', maxContent: null, alignment: 'STRETCH' },
  medium:   { width: 600, height: 960, columns: 8, margin: 24, gutter: 16, name: 'M3 Medium', maxContent: 840, alignment: 'CENTER' },
  expanded: { width: 840, height: 1200, columns: 12, margin: 24, gutter: 24, name: 'M3 Expanded', maxContent: 1200, alignment: 'CENTER' },
  large:    { width: 1280, height: 900, columns: 12, margin: 24, gutter: 24, name: 'M3 Large', maxContent: 1200, alignment: 'CENTER' },
  xlarge:   { width: 1600, height: 1000, columns: 12, margin: 24, gutter: 24, name: 'M3 Extra Large', maxContent: 1200, alignment: 'CENTER' },
};

const IOS_SPECS = {
  'iphone-se':       { width: 375, height: 667, columns: 4, margin: 16, gutter: 16, name: 'iPhone SE', alignment: 'STRETCH' },
  'iphone-13mini':   { width: 375, height: 812, columns: 4, margin: 16, gutter: 16, name: 'iPhone 13 mini', alignment: 'STRETCH' },
  'iphone-15':       { width: 393, height: 852, columns: 4, margin: 16, gutter: 16, name: 'iPhone 15', alignment: 'STRETCH' },
  'iphone-15pro':    { width: 393, height: 852, columns: 4, margin: 16, gutter: 16, name: 'iPhone 15 Pro', alignment: 'STRETCH' },
  'iphone-15promax': { width: 430, height: 932, columns: 4, margin: 16, gutter: 16, name: 'iPhone 15 Pro Max', alignment: 'STRETCH' },
  'iphone-16':       { width: 393, height: 852, columns: 4, margin: 16, gutter: 16, name: 'iPhone 16', alignment: 'STRETCH' },
  'iphone-16promax': { width: 440, height: 956, columns: 4, margin: 16, gutter: 16, name: 'iPhone 16 Pro Max', alignment: 'STRETCH' },
  'ipad-mini':       { width: 744, height: 1133, columns: 6, margin: 20, gutter: 16, name: 'iPad Mini', alignment: 'STRETCH' },
  'ipad-air':        { width: 820, height: 1180, columns: 8, margin: 20, gutter: 16, name: 'iPad Air', alignment: 'STRETCH' },
  'ipad-pro':        { width: 834, height: 1194, columns: 8, margin: 20, gutter: 16, name: 'iPad Pro 11"', alignment: 'STRETCH' },
  'ipad-pro-13':     { width: 1024, height: 1366, columns: 8, margin: 20, gutter: 20, name: 'iPad Pro 13"', alignment: 'STRETCH' },
};

const ALL_PHONES = ['iphone-se','iphone-13mini','iphone-15','iphone-15pro','iphone-15promax','iphone-16','iphone-16promax'];
const ALL_IPADS = ['ipad-mini','ipad-air','ipad-pro','ipad-pro-13'];

function makeColumnGrid(cols, margin, gutter, align, size) {
  var g = { pattern: 'COLUMNS', visible: true, color: { r: 0.35, g: 0.55, b: 1, a: 0.25 }, alignment: align, count: cols, gutterSize: gutter };
  if (align === 'STRETCH') g.offset = margin;
  if (align === 'CENTER' && size) g.sectionSize = size;
  return g;
}

function makeRowGrid(size, gutter) {
  return { pattern: 'ROWS', visible: true, color: { r: 0.5, g: 0.5, b: 0.5, a: 0.1 }, alignment: 'MIN', count: 1000, gutterSize: gutter || 0, sectionSize: size || 8, offset: 0 };
}

function makeSquareGrid(size) {
  return { pattern: 'GRID', visible: true, color: { r: 0.2, g: 0.4, b: 1, a: 0.08 }, sectionSize: size };
}

function pickM3Spec(w) {
  if (w >= 1600) return M3_SPECS.xlarge;
  if (w >= 1200) return M3_SPECS.large;
  if (w >= 840) return M3_SPECS.expanded;
  if (w >= 600) return M3_SPECS.medium;
  return M3_SPECS.compact;
}

function pickIosSpec(w) {
  if (w >= 1024) return IOS_SPECS['ipad-pro-13'];
  if (w >= 834) return IOS_SPECS['ipad-pro'];
  if (w >= 820) return IOS_SPECS['ipad-air'];
  if (w >= 744) return IOS_SPECS['ipad-mini'];
  return IOS_SPECS['iphone-16'];
}

function handleGrid(msg) {
  var platform = msg.platform;
  var breakpoint = msg.breakpoint;
  var layoutType = msg.layoutType;
  var shouldCreateFrame = msg.createFrame;

  var specs = platform === 'm3' ? M3_SPECS : IOS_SPECS;
  var keys = [];

  if (breakpoint === 'all') {
    keys = Object.keys(specs);
  } else if (breakpoint === 'all-phones') {
    keys = ALL_PHONES;
  } else if (breakpoint === 'all-ipads') {
    keys = ALL_IPADS;
  } else {
    keys = [breakpoint];
  }

  var targets = [];

  if (shouldCreateFrame) {
    for (var i = 0; i < keys.length; i++) {
      var s = specs[keys[i]];
      if (!s) continue;
      var f = figma.createFrame();
      f.name = s.name;
      f.resize(s.width, s.height);
      f.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      figma.currentPage.appendChild(f);
      targets.push({ node: f, spec: s });
    }
  } else {
    var sel = figma.currentPage.selection;
    for (var i = 0; i < sel.length; i++) {
      if (sel[i].type === 'FRAME') {
        var w = sel[i].width;
        var detected = platform === 'm3' ? pickM3Spec(w) : pickIosSpec(w);
        targets.push({
          node: sel[i],
          spec: {
            name: sel[i].name + ' (' + platform.toUpperCase() + ')',
            columns: detected.columns,
            margin: detected.margin,
            gutter: detected.gutter,
            alignment: detected.alignment,
            maxContent: detected.maxContent || null
          }
        });
      }
    }
  }

  if (targets.length === 0) {
    figma.notify(shouldCreateFrame ? 'Select a preset or enable "Create frame"' : 'Select a frame first');
    return;
  }

  for (var i = 0; i < targets.length; i++) {
    var node = targets[i].node;
    var spec = targets[i].spec;
    var grids = [];

    if (layoutType === 'column' || layoutType === 'both') {
      var size = null;
      if (spec.alignment === 'CENTER' && spec.maxContent) {
        size = Math.max(0, (Math.min(node.width, spec.maxContent) - spec.margin * 2 - spec.gutter * (spec.columns - 1)) / spec.columns);
      }
      grids.push(makeColumnGrid(spec.columns, spec.margin, spec.gutter, spec.alignment, size));
      grids.push(makeRowGrid(8, 0));
    }
    if (layoutType === 'square' || layoutType === 'both') {
      grids.push(makeSquareGrid(8));
    }
    node.layoutGrids = grids;
  }

  figma.notify('Applied layout guides to ' + targets.length + ' frame(s)');
  figma.closePlugin();
}

figma.showUI(__html__, { width: 320, height: 420 });

figma.ui.onmessage = function(msg) {
  if (msg.type === 'apply-grid') {
    handleGrid(msg);
  }
};
