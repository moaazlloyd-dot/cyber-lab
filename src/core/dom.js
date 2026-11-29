const SVG_NS = 'http://www.w3.org/2000/svg';

export function el(tag, options = {}, ...children) {
  const node = document.createElement(tag);
  applyAttributes(node, options);
  appendChildren(node, children);
  return node;
}

export function svgEl(tag, options = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  applyAttributes(node, options, true);
  appendChildren(node, children);
  return node;
}

function applyAttributes(node, options, isSvg = false) {
  for (const [key, value] of Object.entries(options || {})) {
    if (value === null || value === undefined || value === false) continue;

    if (key === 'className') {
      if (isSvg) node.setAttribute('class', value);
      else node.className = value;
    } else if (key === 'dataset' && typeof value === 'object') {
      Object.assign(node.dataset, value);
    } else if (key === 'style' && typeof value === 'object') {
      for (const [prop, propVal] of Object.entries(value)) {
        if (propVal === null || propVal === undefined) continue;
        if (prop.startsWith('--')) {
          node.style.setProperty(prop, String(propVal));
        } else {
          node.style[prop] = String(propVal);
        }
      }
    } else if (key === 'disabled' && !isSvg) {
      node.disabled = Boolean(value);
    } else if (key === 'value' && !isSvg && 'value' in node) {
      node.value = String(value);
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, String(value));
    }
  }
}

function appendChildren(parent, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) appendChildren(parent, child);
    else if (child instanceof Node) parent.appendChild(child);
    else parent.appendChild(document.createTextNode(String(child)));
  }
}

export function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}