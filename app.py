from flask import Flask, render_template, request, jsonify

app = Flask(__name__, template_folder='template', static_folder='styles')

# Conversion Functions
def decimal_to_binary(n):
    """Convert decimal to binary"""
    return bin(n)[2:]

def decimal_to_octal(n):
    """Convert decimal to octal"""
    return oct(n)[2:]

def decimal_to_hexadecimal(n):
    """Convert decimal to hexadecimal"""
    return hex(n)[2:].upper()

def binary_to_decimal(b):
    """Convert binary to decimal"""
    return int(b, 2)

def octal_to_decimal(o):
    """Convert octal to decimal"""
    return int(o, 8)

def hexadecimal_to_decimal(h):
    """Convert hexadecimal to decimal"""
    return int(h, 16)

def convert_number(num, from_base, to_base):
    """
    Main conversion function
    from_base and to_base: 'decimal', 'binary', 'octal', 'hexadecimal'
    """
    # First convert to decimal if not already
    if from_base == 'decimal':
        decimal_num = int(num)
    elif from_base == 'binary':
        decimal_num = binary_to_decimal(num)
    elif from_base == 'octal':
        decimal_num = octal_to_decimal(num)
    elif from_base == 'hexadecimal':
        decimal_num = hexadecimal_to_decimal(num)
    else:
        raise ValueError("Invalid source base")
    
    # Then convert from decimal to target base
    if to_base == 'decimal':
        return str(decimal_num)
    elif to_base == 'binary':
        return decimal_to_binary(decimal_num)
    elif to_base == 'octal':
        return decimal_to_octal(decimal_num)
    elif to_base == 'hexadecimal':
        return decimal_to_hexadecimal(decimal_num)
    else:
        raise ValueError("Invalid target base")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/convert', methods=['POST'])
def convert():
    try:
        data = request.get_json()
        input_number = data.get('inputNumber', '').strip()
        from_base = data.get('fromBase')
        to_base = data.get('toBase')

        if not input_number:
            return jsonify({'error': 'Please enter a number'})

        result = convert_number(input_number, from_base, to_base)
        return jsonify({'result': result})

    except ValueError as e:
        return jsonify({'error': f'Invalid input for {from_base} number system'})
    except Exception as e:
        return jsonify({'error': str(e)})

if __name__ == '__main__':
    print("=" * 60)
    print("NUMBER SYSTEM CONVERTER - Web Interface")
    print("=" * 60)
    print("\nStarting Flask server...")
    print("Open your browser and go to: http://127.0.0.1:5000")
    print("\nPress CTRL+C to stop the server")
    print("=" * 60)
    app.run(debug=True, port=5000)

