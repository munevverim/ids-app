import numpy as np
import pandas as pd

np.random.seed(42)

N_SAMPLES = 2000
N_FEATURES = 42

# Normal trafik (daha küçük değerler)
normal = np.random.normal(loc=0.3, scale=0.15, size=(int(N_SAMPLES * 0.6), N_FEATURES))

# Attack trafik (daha büyük / uç değerler)
attack = np.random.normal(loc=0.7, scale=0.2, size=(int(N_SAMPLES * 0.4), N_FEATURES))

X = np.vstack([normal, attack])
X = np.clip(X, 0, 1)  # değerleri 0–1 aralığına sıkıştır

columns = [f"f{i+1}" for i in range(N_FEATURES)]
df = pd.DataFrame(X, columns=columns)

df.to_csv("nslkdd_features.csv", index=False)

print("✅ nslkdd_features.csv oluşturuldu")
print("Shape:", df.shape)
