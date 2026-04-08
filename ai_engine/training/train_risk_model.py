import pandas as pd
import numpy as np
import os
import sys
import pickle
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.feature_extractor import extract_features

def train_risk_model(dataset_path='dataset.csv'):
    """
    Trains the risk prediction model.
    """
    if not os.path.exists(dataset_path):
        from prepare_dataset import prepare_dataset
        prepare_dataset(dataset_path)
        
    df = pd.read_csv(dataset_path)
    
    # Preprocess features
    X = []
    for _, row in df.iterrows():
        features = extract_features(row.to_dict())
        X.append(features)
        
    X = np.array(X)
    
    # Preprocess labels
    le = LabelEncoder()
    y = le.fit_transform(df['risk_label'])
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = LogisticRegression(max_iter=1000)
    model.fit(X_train, y_train)
    
    # Save model
    model_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models', 'risk_model.pkl')
    os.makedirs(os.path.dirname(model_path), exist_ok=True)
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
        
    print(f"Risk model trained and saved to {model_path}")
    print(f"Test Score: {model.score(X_test, y_test)}")

if __name__ == "__main__":
    train_risk_model()
