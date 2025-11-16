document.getElementById('converterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        inputNumber: formData.get('inputNumber'),
        fromBase: formData.get('fromBase'),
        toBase: formData.get('toBase')
    };

    const errorDiv = document.getElementById('error');
    const resultSection = document.getElementById('resultSection');
    const resultValue = document.getElementById('resultValue');

    errorDiv.classList.remove('show');
    resultSection.classList.remove('show');

    try {
        const response = await fetch('/convert', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.error) {
            errorDiv.textContent = result.error;
            errorDiv.classList.add('show');
        } else {
            resultValue.textContent = result.result;
            resultSection.classList.add('show');
        }
    } catch (error) {
        errorDiv.textContent = 'An error occurred. Please try again.';
        errorDiv.classList.add('show');
    }
});