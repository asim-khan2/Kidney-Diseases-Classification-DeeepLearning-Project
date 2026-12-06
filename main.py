from cnnClassifier.pipeline.stage01_data_ingestion import DataIngestionPipeline
from cnnClassifier.pipeline.stage02_prepare_base_model import PrepareBaseModelPipeline
from cnnClassifier import logger


STAGE_NAME = "data ingestion stage"

try:
    logger.info(f">>>>> {STAGE_NAME} started <<<< ")
    obj = DataIngestionPipeline()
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