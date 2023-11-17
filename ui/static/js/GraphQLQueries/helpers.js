import { CreateSvgElement, Rect } from "./svg.js";

export function atobURL(input) {
    // Replace non-url compatible chars with base64 standard chars
    input = input
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    // Pad out with standard base64 required padding characters
    var pad = input.length % 4;
    if (pad) {
        if (pad === 1) {
            throw new Error('InvalidLengthError: Input base64url string is the wrong length to determine padding');
        }
        //input += new Array(5-pad).join('=');
        input.padEnd(input.length + 4 - pad, '=');
    }

    return atob(input);
}

export function debounce(fn, wait, leading) {
    // let invoked = true;
    let args;
    let result;
    let intervalID;
    leading = leading || false;
    function invoke() {
        result = fn.apply(null, args);
        return result;
    }
    function debounced() {
        args = arguments;
        if (intervalID === undefined && leading) {
            invoke();
        }
        clearInterval(intervalID);
        intervalID = setTimeout(invoke, wait);

        return result;
    }
    return debounced;
}

export function turnIntoDateLocaleDateString(fullDate) {
    return (new Date(fullDate))
        .toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
}

export function toKb(value) {
    return `${Math.round(value / 1000)} Kb`
}// ------------------------ CREATE TABLE CELLS----------------------

export function createRowInTable(tbodyElm) {
    const tr = document.createElement('tr');
    tbodyElm.appendChild(tr);
    return tr;
} export function createCellInRow(trElm, valueInCell) {
    const td = document.createElement('td');
    td.classList = "text-decoration-none";
    td.textContent = valueInCell;

    trElm.appendChild(td);
    return td;
}
export function createHeaderCellInRow(trElm, valueInCell) {
    const th = document.createElement('th');
    th.classList = "text-decoration-none";
    th.setAttribute("scope", "row");
    th.textContent = valueInCell;

    trElm.appendChild(th);
    return th;
}
export function drawMarker(wrapperElm, color) {
    // wait for tables to be rendered
    setTimeout(() => {
        const size = wrapperElm.getBoundingClientRect().height / 2;

        const svg = CreateSvgElement(wrapperElm, { width: size, height: size }, size, size);
        (new Rect(1, 1, size - 2, size - 2, svg)).color(color);
    }, 200);
}

