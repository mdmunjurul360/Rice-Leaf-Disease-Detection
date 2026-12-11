# 🌾 Rice Leaf Disease Detection and Treatment Recommendation System

An intelligent Rice Leaf Disease Detection and Treatment Recommendation System developed as a **Final Year Thesis Project** for the **Bachelor of Science (B.Sc.) in Software Engineering**.

The system aims to identify common rice leaf diseases from leaf images using **Machine Learning** and provide treatment recommendations through a modern web-based application.

> **Project Status:** Academic Thesis Project (Under Active Development)

> 🌐 **Live Demo:** https://rice-leaf-disease-detection-one.vercel.app

---

## 📌 Overview

Rice diseases significantly affect crop production and food security. This project explores the application of Machine Learning for automatic rice leaf disease detection and provides treatment recommendations to assist farmers.

This repository contains:

- Modern React frontend
- FastAPI backend
- Trained TensorFlow/Keras model
- Disease information and treatment recommendation system

---

# ✨ Features

- 🌾 Rice leaf disease detection
- 🤖 Machine Learning based prediction
- 💊 Treatment recommendation
- 📊 Disease information
- 🌐 Modern responsive UI
- ⚡ FastAPI backend
- 📁 TensorFlow/Keras model integration
- 🎓 Developed as an academic thesis project

---

# 🛠️ Technology Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS

## Backend

- FastAPI
- Python

## Machine Learning

- TensorFlow
- Keras
- NumPy
- OpenCV

---

# 📂 Project Structure

```text
Rice-Leaf-Disease-Detection/
│
├── frontend/
├── backend/
├── ai/
│   ├── models/
│   └── training/
├── docs/
├── README.md
└── LICENSE
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/mdmunjurul360/Rice-Leaf-Disease-Detection.git

cd Rice-Leaf-Disease-Detection
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Backend

```bash
cd backend

pip install -r requirements.txt

uvicorn app.main:app --reload
```

---
## Pre-trained Model

The trained TensorFlow/Keras model is included in:

`ai/model/rice_leaf_model.keras`

ResNet50 (retrained), test accuracy 91.62%, 10 classes. The backend automatically loads this model during inference.

## Notes

# 🧠 Machine Learning Model

The trained TensorFlow/Keras model is stored inside the repository and is used by the backend during prediction.

Model Framework:

- TensorFlow
- Keras

The backend automatically loads the trained model during application startup.

---

# 📸 Dataset

The model was trained using publicly available rice leaf disease images collected for academic research purposes.

Dataset preprocessing and model training were performed using **Google Colab**.

> **Note:** The dataset itself is not included in this repository.

---

# 📈 Future Improvements

- Improve model accuracy
- Increase dataset size
- Deploy online
- Mobile application
- Better treatment recommendation
- Farmer dashboard

---

# ⚠️ Academic Notice

This repository was developed as a **Final Year Thesis Project** for the **Bachelor of Science (B.Sc.) in Software Engineering**.

The project is intended for:

- Academic purposes
- Research
- Learning
- Portfolio demonstration

It is **not intended for clinical, agricultural, or commercial use**.

---

# 📄 License

This project is licensed under the MIT License.

See the LICENSE file for more information.

---

# 👨‍💻 Author

**MD Munjurul Islam**

B.Sc. in Software Engineering

Final Year Thesis Project

GitHub:
https://github.com/mdmunjurul360

----


# ⭐ Support

If you find this project helpful, consider giving it a ⭐ on GitHub.


## 📸 Screenshots

### 🏠 Home Page
The main landing page of the Rice Leaf Disease Detection System.

![Home Page](Screenshots/home.png)

----

### 🔬 Disease Detection Result
Displays the uploaded rice leaf image, predicted disease, confidence score, and treatment recommendations.

![Detection Result](Screenshots/test_result.png)

---

### 🌐 Bengali Language Support
Demonstrates the Bengali interface for improved accessibility and usability.

![Bangla Interface](Screenshots/bangla_info.png)
