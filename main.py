from cnnClassifier.pipeline.stage01_data_ingestion import DataIngestionPipeline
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