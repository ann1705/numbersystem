document.getElementById('converterForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = {
        inputNumber: formData.get('inputNumber').trim(),
        fromBase: formData.get('fromBase'),
        toBase: formData.get('toBase')
    };

    const errorDiv = document.getElementById('error');
    const resultSection = document.getElementById('resultSection');
    const resultValue = document.getElementById('resultValue');
    const solutionSection = document.getElementById('solutionSection');
    const solutionContent = document.getElementById('solutionContent');

    errorDiv.classList.remove('show');
    resultSection.classList.remove('show');
    solutionSection.style.display = 'none';
    solutionContent.innerHTML = '';

    try {
        const response = await fetch('/convert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.error) {
            errorDiv.textContent = result.error;
            errorDiv.classList.add('show');
            return;
        }

        resultValue.textContent = result.result;
        resultSection.classList.add('show');

        const solHtml = generateSolution(data.inputNumber, data.fromBase, data.toBase, result.result);
        solutionContent.innerHTML = solHtml;
        solutionSection.style.display = 'block';

    } catch (err) {
        errorDiv.textContent = 'An error occurred. Please try again.';
        errorDiv.classList.add('show');
    }
});
function generateTable(headers, rows) {
    let html = "<table class='solution-table'><tr>";
    headers.forEach(h => html += `<th>${h}</th>`);
    html += "</tr>";

    rows.forEach(r => {
        html += "<tr>";
        r.forEach(c => html += `<td>${c}</td>`);
        html += "</tr>";
    });

    html += "</table><br>";
    return html;
}

function generateSolution(input, fromBase, toBase, output) {
    input = input.trim();

    const padLeft = (str, size) => str.padStart(size, "0");

    function toBinary(value, base) {
        if (base === "binary") return value;
        if (base === "decimal") return Number(value).toString(2);
        if (base === "octal") return parseInt(value, 8).toString(2);
        if (base === "hexadecimal") return parseInt(value, 16).toString(2);
    }

    let bin = toBinary(input, fromBase);
    let html = `<strong>Conversion:</strong> ${fromBase} → ${toBase}<br><br>`;

    if (fromBase === "binary" && toBase === "octal") {
        const grouped = bin.padStart(Math.ceil(bin.length / 3) * 3, "0");
        const groups = grouped.match(/.{1,3}/g);
        const rows = groups.map(g => [g, parseInt(g, 2), parseInt(g, 2).toString(8)]);
        html += `<strong>Step 1:</strong> Group into 3 bits<br>`;
        html += generateTable(["Binary Group", "Decimal Equivalent", "Octal Digit"], rows);
        html += `<br><strong>Final Answer:</strong> ${output}`;
        return html;
    }

    if (fromBase === "binary" && toBase === "hexadecimal") {
        const grouped = bin.padStart(Math.ceil(bin.length / 4) * 4, "0");
        const groups = grouped.match(/.{1,4}/g);
        const rows = groups.map(g => [g, parseInt(g, 2), parseInt(g, 2).toString(16).toUpperCase()]);
        html += `<strong>Step 1:</strong> Group into 4 bits<br>`;
        html += generateTable(["Binary Group", "Decimal Equivalent", "Hex Digit"], rows);
        html += `<br><strong>Final Answer:</strong> ${output}`;
        return html;
    }

    if (fromBase === "octal" && toBase === "binary") {
        const rows = input.split("").map(d => [
            d,
            parseInt(d, 8),
            padLeft(parseInt(d, 8).toString(2), 3)
        ]);
        html += `<strong>Step 1:</strong> Convert each octal digit to 3-bit binary<br>`;
        html += generateTable(["Octal Digit", "Decimal", "Binary (3-bit)"], rows);
        html += `<br><strong>Final Answer:</strong> ${output}`;
        return html;
    }

    if (fromBase === "hexadecimal" && toBase === "binary") {
        const rows = input.split("").map(d => [
            d.toUpperCase(),
            parseInt(d, 16),
            padLeft(parseInt(d, 16).toString(2), 4)
        ]);
        html += `<strong>Step 1:</strong> Convert each hex digit to 4-bit binary<br>`;
        html += generateTable(["Hex Digit", "Decimal", "Binary (4-bit)"], rows);
        html += `<br><strong>Final Answer:</strong> ${output}`;
        return html;
    }

    if (fromBase === "octal" && toBase === "hexadecimal") {
        const binPadded = bin.padStart(Math.ceil(bin.length / 4) * 4, "0");
        const groups = binPadded.match(/.{1,4}/g);
        const rows = groups.map(g => [g, parseInt(g, 2), parseInt(g, 2).toString(16).toUpperCase()]);
        html += `<strong>Step 1:</strong> Convert octal → binary<br>`;
        html += `<div>${input.split("").map(d => `${d} → ${padLeft(parseInt(d, 8).toString(2), 3)}`).join("<br>")}</div><br>`;
        html += `<strong>Step 2:</strong> Group into 4 bits<br>`;
        html += generateTable(["Binary Group", "Decimal", "Hex Digit"], rows);
        html += `<br><strong>Final Answer:</strong> ${output}`;
        return html;
    }

    if (fromBase === "hexadecimal" && toBase === "octal") {
        const binPadded = bin.padStart(Math.ceil(bin.length / 3) * 3, "0");
        const groups = binPadded.match(/.{1,3}/g);
        const rows = groups.map(g => [g, parseInt(g, 2), parseInt(g, 2).toString(8)]);
        html += `<strong>Step 1:</strong> Convert hex → binary<br>`;
        html += `<div>${input.split("").map(d => `${d} → ${padLeft(parseInt(d, 16).toString(2), 4)}`).join("<br>")}</div><br>`;
        html += `<strong>Step 2:</strong> Group into 3 bits<br>`;
        html += generateTable(["Binary Group", "Decimal", "Octal Digit"], rows);
        html += `<br><strong>Final Answer:</strong> ${output}`;
        return html;
    }

    if (fromBase === "decimal" && ["binary", "octal", "hexadecimal"].includes(toBase)) {
    const base = toBase === "binary" ? 2 : toBase === "octal" ? 8 : 16;
    const steps = [];
    let n = Number(input);

    html += `<strong>Repeated Division Method:</strong><br>`;
    html += `<em>Since the target base is <strong>${toBase}</strong>, divide by <strong>${base}</strong> repeatedly.</em><br><br>`;

    while (n > 0) {
        const q = Math.floor(n / base);
        const r = n % base;
        const rDisp = r.toString(base).toUpperCase();
        steps.push([`${n} ÷ ${base}`, q, rDisp]);
        n = q;
    }

    html += generateTable(["Dividend ÷ Base", "Quotient", "Remainder"], steps);
    html += `<strong>Final Answer:</strong> ${output}`;
    return html;
}

    if (fromBase === "binary" && toBase === "decimal") {
        const digits = input.split("").reverse();
        const rows = digits.map((d, i) => [
            `${d}`,
            `2^${i}`,
            `${d} × ${2 ** i} = ${d * (2 ** i)}`
        ]);

        html += `<strong>Step-by-step process:</strong><br>`;
        html += generateTable(["Digit", "Place Value", "Product"], rows);
        html += `<strong>Final Answer:</strong> ${output}`;
        return html;
    }

    if (fromBase === "octal" && toBase === "decimal") {
        const digits = input.split("").reverse();
        const rows = digits.map((d, i) => [
            `${d}`,
            `8^${i}`,
            `${d} × ${8 ** i} = ${d * (8 ** i)}`
        ]);

        html += `<strong>Step-by-step process:</strong><br>`;
        html += generateTable(["Digit", "Place Value", "Product"], rows);
        html += `<strong>Final Answer:</strong> ${output}`;
        return html;
    }

    if (fromBase === "hexadecimal" && toBase === "decimal") {
        const digits = input.toUpperCase().split("").reverse();

        const rows = digits.map((d, i) => {
            const dec = parseInt(d, 16);
            const pv = 16 ** i;
            const product = dec * pv;

            return [
                `${d} (${dec})`,
                `16^${i}`,
                `${dec} × ${pv} = ${product}`
            ];
        });

        html += `<strong>Step-by-step process:</strong><br>`;
        html += generateTable(["Digit (Hex → Dec)", "Place Value", "Product"], rows);
        html += `<strong>Final Answer:</strong> ${output}`;
        return html;
    }

    html += `
        <strong>Result:</strong> ${output}<br>
        <em>(This conversion does not require grouped binary steps.)</em>
    `;
    return html;
}
