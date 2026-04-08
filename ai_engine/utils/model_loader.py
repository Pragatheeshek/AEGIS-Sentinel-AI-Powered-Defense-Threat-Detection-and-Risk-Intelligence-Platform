import pickle
import os

def load_pkl_model(model_path):
    if os.path.exists(model_path):
        with open(model_path, 'rb') as f:
            return pickle.load(f)
    return None

def save_pkl_model(model, model_path):
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
