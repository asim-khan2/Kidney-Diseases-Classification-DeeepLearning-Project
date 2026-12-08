from cnnClassifier.pipeline.stage01_data_ingestion import DataIngestionTrainingPipeline
from cnnClassifier.pipeline.stage02_prepare_base_model import PrepareBaseModelPipeline
from cnnClassifier.pipeline.stage03_model_training import ModelTrainingPipeline
from cnnClassifier.pipeline.stage04_model_evaluation import EvaluationPipeline
from cnnClassifier import logger


STAGE_NAME = "data ingestion stage"

try:
    logger.info(f">>>>> {STAGE_NAME} started <<<< ")
    obj = DataIngestionTrainingPipeline()
    obj.main()
    logger.info(f">>>> {STAGE_NAME} Compelted <<<<< ")
except Exception as e:
    logger.exception(e)
    raise e

STAGE_NAME = "prepare base model"

try:
    logger.info(f"*************************")
    logger.info(f">>>>>>> stage {STAGE_NAME} started  <<<<<<<<< ")
    obj = PrepareBaseModelPipeline()
    obj.main()
    logger.info(f">>>>>> stage {STAGE_NAME} completed <<<<<<<<<")
except Exception as e:
    logger.exception(e)
    raise e

STAGE_NAME = "Training"

try:
    logger.info(f"*************************")
    logger.info(f">>>>>>> stage {STAGE_NAME} started  <<<<<<<<< ")
    obj = ModelTrainingPipeline()
    obj.main()
    logger.info(f">>>>>> stage {STAGE_NAME} completed <<<<<<<<<")
except Exception as e:
    logger.exception(e)
    raise e

STAGE_NAME = "Evaluation stage"

try:
    logger.info(f"*************************")
    logger.info(f">>>>>>> stage {STAGE_NAME} started  <<<<<<<<< ")
    obj = EvaluationPipeline()
    obj.main()
    logger.info(f">>>>>> stage {STAGE_NAME} completed <<<<<<<<<")
except Exception as e:
    raise e