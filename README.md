# Kidney-Deseases-Classificaton-MLflow-DVC

## Workflows

1. Update config.yaml
2. Update secrets.yaml [Optional]
3. Update params.yaml
4. Update the entity
5. Update the configuration manager in src config
6. Update the components
7. Update the pipeline 
8. Update the main.py
9. Update the dvc.yaml
10. app.py

# How to run?
### STEPS
Clone the repository

```bash
https://github.com/asim-khan2/Kidney-Diseases-Classification-DeeepLearning-Project
```
### STEP 01- Create a conda environment after opening the repository

```bash
conda create -p venv python==3.10 -y
```

```bash
conda activate venv
```

### install the requiremets
```bash
pip install -r requirements.txt
```
```bash
# finally run the following command
python app.py
```
```bash
open up you local host and port
```
# DVC command
```bash
dvc init
dvc repro
dvc dag
```