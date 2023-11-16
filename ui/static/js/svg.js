import { debounce } from "./helpers.js";

const SVG_NS = "http://www.w3.org/2000/svg";

export function CreateSvgElement(elm, viewBox, width, height) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttributeNS(null, "viewBox", `0 0 ${viewBox.width} ${viewBox.height}`);
    if(width){
        svg.setAttributeNS(null, "width", width);
    }
    if(height){
    svg.setAttributeNS(null, "height", height);
    }
    elm.appendChild(svg);
    return svg;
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
    light_paper: "#fdfcf8",
    light_gray: '#c3c6c2',
};

class Shape {
    constructor(svgElm) {
        this.svgElm = svgElm;
    }

    color(color) {
        this.shape.setAttributeNS(null, "fill", Colors[`light_${color}`]);
        this.shape.setAttributeNS(null, "fill-opacity", "0.5");
        this.shape.setAttributeNS(null, "stroke", Colors[color]);
        return this;
    }

    stroke(color){
        this.shape.setAttributeNS(null, "stroke", Colors[color]);
        return this;
    }

    fill(color){
        this.shape.setAttributeNS(null, "fill", Colors[color]);
        this.shape.setAttributeNS(null, "fill-opacity", "0.5");
        return this; 
    }

    rotate(angle, x, y) {
        this.shape.setAttributeNS(null, "transform", `rotate(${angle} ${x},${y})`);
        return this;
    }
    move (x, y) {
        this.shape.setAttributeNS(null, "x", `${x}`);
        this.shape.setAttributeNS(null, "y", `${y}`);
        return this;
    }

    mouseOn(info) {
        this.shape.addEventListener("mouseover", (event) => {
            this.shape.setAttributeNS(null, "fill-opacity", "1");

            this.tooltip = new Tooltip(info);
            this.tooltip.putAt(event.clientX + 2, event.clientY + window.scrollY + 2);

        });

        this.shape.addEventListener("mousemove", (event) => {
            this.tooltip.putAt(event.clientX + 2, event.clientY + window.scrollY + 2);
        });

        this.shape.addEventListener("mouseout", (event) => {
            this.shape.setAttributeNS(null, "fill-opacity", "0.5");
            this.tooltip.remove();
        });
    } 
}

class Tooltip {
    constructor(info) {
        this.elm = document.createElement('div');
        this.elm.className = "tooltip";

        document.body.appendChild(this.elm);

        for (let field in info) {
            const p = document.createElement('p');
            p.innerHTML = `${field}:<br />     ${info[field]}`;
            this.elm.appendChild(p);
        }
    }

    putAt(x, y) {
        this.elm.style.left = `${x}px`;
        this.elm.style.top = `${y}px`;
    }

    remove(){
        while (this.elm.hasChildNodes()) {
            this.elm.removeChild(this.elm.firstChild);
        }
        this.elm.remove();

        delete this.elm;
    }
}

export class Rect extends Shape {
    constructor(x, y, width, height, svgElm) {
        super(svgElm);
        this.shape = document.createElementNS(SVG_NS, "rect");
        this.shape.setAttributeNS(null, "x", x);
        this.shape.setAttributeNS(null, "y", y);
        this.shape.setAttributeNS(null, "width", width);
        this.shape.setAttributeNS(null, "height", height);
        svgElm.appendChild(this.shape);
    }
}

export class Circle extends Shape {
    constructor(cx=1, cy=1, r=1, svgElm){
        super(svgElm);
        this.shape = document.createElementNS(SVG_NS, "circle");
        this.shape.setAttributeNS(null, 'cx', `${cx}`);
        this.shape.setAttributeNS(null, 'cy', `${cy}`);
        this.shape.setAttributeNS(null, 'r', `${r}`);
        svgElm.appendChild(this.shape);

    }
}

export class Sector extends Shape {
    constructor(cx=1, cy=1, r=1, sectorAngle =Math.PI, rotation=0, svgElm) {
        super(svgElm);
        this.shape = document.createElementNS(SVG_NS, "path");
        const largeArcFlag = sectorAngle > Math.PI ? 1 : 0;
        const x = cx + r * Math.sin(sectorAngle);
        const y = cy - r * Math.cos(sectorAngle);
        this.shape.setAttributeNS(null, "d", `M ${cx} ${cy} v -${r} A ${r} ${r} 0 ${largeArcFlag} 1 ${x} ${y}`);
        this.shape.setAttributeNS(null, "transform", `rotate(${rotation}, ${cx} ${cy})`);
        svgElm.appendChild(this.shape);
    }
}

export class Line extends Shape {
    constructor(x1, y1, x2, y2, svgElm) {
        super(svgElm);
        this.shape = document.createElementNS(SVG_NS, 'line');
        this.shape.setAttributeNS(null, 'x1', `${x1}`);
        this.shape.setAttributeNS(null, 'y1', `${y1}`);
        this.shape.setAttributeNS(null, 'x2', `${x2}`);
        this.shape.setAttributeNS(null, 'y2', `${y2}`);

        svgElm.appendChild(this.shape);

    }

    color(color) {
        this.shape.setAttributeNS(null, "stroke", Colors[color]);
        return this;
    }
}

export class Text extends Shape {
    constructor(x, y, text, svgElm) {
        super(svgElm);
        this.shape = document.createElementNS(SVG_NS, 'text');
        this.shape.setAttributeNS(null, 'x', `${x}`);
        this.shape.setAttributeNS(null, 'y', `${y}`);
        this.shape.innerHTML = text;

        svgElm.appendChild(this.shape);

    }

    color(color) {
        this.shape.setAttributeNS(null, "fill", Colors[color]);
        return this;
    }

    setFontSize(size) {
        this.shape.setAttributeNS(null, "font-size", `${size}`);
        return this;
    } 
}

export class Axises{
    constructor(xStart, yStart, xEnd, yEnd,yLabelsData, svg) {
        this.lines={};
        this.lines.xAxise = new Line(xStart, yStart, xEnd, yStart, svg);
        this.lines.yAxise = new Line(xStart, yStart, xStart, yEnd, svg);
        this.yLabels =[];
        for(let labelData of yLabelsData){
            const label={};
            label.mark = new Line(xStart - 5, yStart - labelData.amount, xStart, yStart - labelData.amount, svg);
            label.text = new Text(0, yStart - labelData.amount, labelData.text, svg);
            this.yLabels.push(label);
        }
    }

    colorLines(color) {
        for(let line in this.lines) {
            this.lines[line].color(color);
        }
        return this;
    }

    colorMarks(color) {
        for(let label of this.yLabels) {
            label.mark.color(color);
        }
        return this;
    }

    colorTextes(color) {
        for(let label of this.yLabels) {
            label.text.color(color);
        }
        return this;
    }
}
    