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


