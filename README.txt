HANDWRITTEN DIGIT RECOGNITION - SETUP

This project uses a real TensorFlow CNN trained on the MNIST dataset.
It is not a rule-based demo: the trained model predicts digits 0 through 9.

PROJECT FILES
- train.py: downloads MNIST and trains the AI model
- app.py: Flask server and prediction endpoint
- templates/index.html: website page
- static/style.css: website design
- static/script.js: drawing canvas and browser interactions
- requirements.txt: Python dependencies

RUN IN VS CODE (Windows PowerShell)

1. Extract this ZIP file.
2. Open the extracted project folder in VS Code.
3. Open Terminal > New Terminal.
4. Create and activate a virtual environment (skip if you already have one):
   python -m venv venv
   .\venv\Scripts\Activate.ps1

5. Install dependencies:
   python -m pip install -r requirements.txt

6. Train the AI model (internet is required for the first dataset download):
   python train.py

   This can take a few minutes. It creates digit_model.keras.
   You only need to train once unless you delete the model.

7. Start the website:
   python app.py

8. Open this address in your browser:
   http://127.0.0.1:5000

HOW TO USE
Draw one large digit (0-9) in the black drawing area and click
"Recognize digit". Click "Clear" to try again.

NOTES
- Keep the terminal running while using the website.
- The first training run downloads the MNIST dataset from Keras.
- If PowerShell blocks virtual environment activation, run:
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
  then activate again.
- The model is trained locally on your computer. The website runs locally.
