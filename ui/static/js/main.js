//TODO: look through index.html (classes, ids)
import RootViewManager from "./RootViewManager.js"

document.addEventListener('DOMContentLoaded', function () {

  new RootViewManager();
});

// const SVG_NS = "http://www.w3.org/2000/svg";
// const XLink_NS = "http://www.w3.org/1999/xlink";
// const image = document.createElementNS(SVG_NS, "image");
// image.setAttributeNS(null, "width", "100");
// image.setAttributeNS(null, "height", "100");
// image.setAttributeNS(XLink_NS, "xlink:href", "/static/images/favicon.ico");
// const svg = document.createElementNS(SVG_NS, "svg");

// document.querySelector('body').appendChild(svg);
// svg.appendChild(image);