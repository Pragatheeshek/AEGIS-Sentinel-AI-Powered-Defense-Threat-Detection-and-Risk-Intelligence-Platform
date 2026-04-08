# AEGIS AI Engine

This is the AI-powered core of the AEGIS Defense & Threat Detection System.

## Directory Structure

- `models/`: Stores trained models (`.pkl` and fine-tuned Llama).
- `training/`: Scripts for data preparation, training, and evaluation.
- `inference/`: Scripts for real-time risk prediction and threat detection.
- `utils/`: Common utilities for feature extraction and model loading.
- `main.py`: FastAPI entry point for the AI engine API.

## Setup

1. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```

2. Database Setup:
   The system uses **SQLite** for local intelligence gathering. Initialize the database and seed it with data:
   ```bash
   python seed_local_db.py
   ```

3. Run the AI Engine:
   ```bash
   python main.py
   ```
   The API will be available at `http://localhost:8000` and will automatically log analysis results to `aegis_local.db`.

## Training

To train the risk prediction model:
```bash
python training/train_risk_model.py
```

To prepare the dataset:
```bash
python training/prepare_dataset.py
```

To fine-tune Llama (Placeholder):
```bash
python training/train_llama.py
```

## API Endpoints

- `GET /`: Health check.
- `POST /predict`: Analyzes surveillance data and returns threat assessment.
