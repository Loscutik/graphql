
const SVG_NS = "http://www.w3.org/2000/svg";

export function SVGElement(elm, viewBox) {
    this.svg = document.createElementNS(SVG_NS, "svg");
    this.svg.setAttributeNS(null, "viewBox", `0 0 ${viewBox.width} ${viewBox.height}`);
    elm.appendChild(this);
}

export const Colors = {
    red: "#fd0d39",
    light_red: "#fb8ea2",
    blue: "#0d6efd",
    light_blue: "#a9cbfe",
    green: "#1ca107",
    light_green: "#8ed283",
    yellow: "#f9d908",
    light_yellow: "#fdf09c",
    paper: "#f7f1da",
};

class Shape {
    color(color) {
        this.setAttributeNS(null, "fill", colors[color]);
        this.setAttributeNS(null, "fill-opacity", "0.5");
        this.setAttributeNS(null, "stroke", colors[color]);
        return this;
    }

    mouseOn(info) {
        this.addEventListener("mouseover", (event) => {
            this.setAttributeNS(null, "fill-opacity", "1");

            this.tooltip = document.createElement('div');
            this.tooltip.className = "tooltip";
            this.tooltip.style.left = `${event.clientX}px`;
            this.tooltip.style.top = `${event.clientY}px`;

            document.body.appendChild(this.tooltipe);

            for (let field of info) {
                const p = document.createElement('p');
                p.innerHTML = `${field}: ${info[field]}`;
                this.tooltipe.appendChild(p);
            }

        });

        this.addEventListener("mousemove", () => {
                let x = e.clientX, y = e.clientY;
                this.tooltip.style.left = `${x}px`;
                this.tooltip.style.top = `${y}px`;   
        });

        this.addEventListener("mouseout", () => {
            this.setAttributeNS(null, "fill-opacity", "0.5");

            while (this.tooltip.hasChildNodes()) {
                this.tooltip.removeChild(this.tooltip.firstChild);
            }
            this.tooltip.remove();

            delete this.tooltip;
        });

    }
}

export class Rect extends Shape {
    constructor(x, y, width, height, svgElm){
        super();
        this.shape = document.createElementNS(SVG_NS, "rect");
        this.shape.setAttributeNS(null, "x", x);
        this.shape.setAttributeNS(null, "y", y);
        this.shape.setAttributeNS(null, "width", width);
        this.shape.setAttributeNS(null, "height", height);
        svgElm.appendChild(this.shape);
    }
}

export class Sector extends Shape {
    constructor(cx,cy, r, sectorAngle, rotation, svgElm) {
        super();
        this.shape = document.createElementNS(SVG_NS, "path");
        const largeArcFlag = sectorAngle > MapMath.PI ? 1:0;
        const x = cx + r*Math.sin(sectorAngle);
        const y = cy - r*Math.cos(sectorAngle);
        this.shape.setAttributeNS(null, "d", `M ${cx} ${cy} v -${r} A ${r} ${r} 0 ${largeArcFlag} 1 ${x} ${y}`);
        this.shape.setAttributeNS(null, "transform", `rotate(${rotation}, ${cx} ${cy})` );
        svgElm.appendChild(this.shape);
    }
}