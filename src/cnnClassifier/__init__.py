import logging
import os
from datetime import datetime
import sys

FILE_PATH = f"{datetime.now().strftime('%m_%d_%Y_%H_%M_%S')}.log"

log_file = os.path.join(os.getcwd(),"logs")

os.makedirs(log_file,exist_ok=True)

LOG_FILE_PATH = os.path.join(log_file,FILE_PATH)

logging.basicConfig(
    level=logging.INFO,
    format="[ %(asctime)s ] %(lineno)d %(name)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler(LOG_FILE_PATH),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger("cnnClassifierLogger")