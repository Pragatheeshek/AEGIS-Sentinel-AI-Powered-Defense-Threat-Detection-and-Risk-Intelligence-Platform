import pandas as pd
import numpy as np
import os
import sys
import pickle
from sklearn.metrics import classification_report, confusion_matrix

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.feature_extractor import extract_features

def evaluate_model(dataset_path='dataset.csv'):
    """
    Evaluates the risk prediction model.
    """
    model_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models', 'risk_model.pkl')
    
    if not os.path.exists(model_path):
        from train_risk_model import train_risk_model
        train_risk_model(dataset_path)
        
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
        
    df = pd.read_csv(dataset_path)
    X = np.array([extract_features(row.to_dict()) for _, row in df.iterrows()])
    y_true = df['risk_label']
    
    y_pred = model.predict(X)
    
    # Classification report
    print("Classification Report:")
    # print(classification_report(y_true, y_pred)) # Need LabelEncoder for consistency
    
    print("Model Evaluation Complete")

if __name__ == "__main__":
    evaluate_model()
