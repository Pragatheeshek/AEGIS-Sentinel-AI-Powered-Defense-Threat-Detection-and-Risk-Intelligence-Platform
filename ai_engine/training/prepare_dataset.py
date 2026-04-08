import pandas as pd
import numpy as np
import os

def generate_synthetic_data(num_samples=1000):
    """
    Generates synthetic surveillance data for training.
    """
    np.random.seed(42)
    data = {
        'radar_signal': np.random.randint(0, 101, num_samples),
        'object_speed': np.random.randint(0, 151, num_samples),
        'encryption_match': np.random.choice([0, 1], num_samples),
        'previous_incident': np.random.choice([0, 1], num_samples),
        'location_risk': np.random.randint(0, 4, num_samples),
        'border_distance': np.random.randint(0, 201, num_samples),
        'movement_pattern': np.random.choice(['loitering', 'zigzag', 'hovering', 'linear'], num_samples),
        'time_of_detection': np.random.randint(0, 24, num_samples),
        'risk_label': np.random.choice(['LOW', 'MEDIUM', 'HIGH'], num_samples, p=[0.7, 0.2, 0.1])
    }
    df = pd.DataFrame(data)
    
    # Simple logic for synthetic labels
    df.loc[df['radar_signal'] > 80, 'risk_label'] = 'HIGH'
    df.loc[df['encryption_match'] == 0, 'risk_label'] = 'MEDIUM'
    df.loc[(df['radar_signal'] > 90) & (df['object_speed'] > 120), 'risk_label'] = 'HIGH'
    
    return df

def prepare_dataset(output_path='dataset.csv'):
    """
    Prepares and saves the training dataset.
    """
    df = generate_synthetic_data()
    df.to_csv(output_path, index=False)
    print(f"Dataset saved to {output_path}")

if __name__ == "__main__":
    prepare_dataset()
