import sys
import os

# Thêm thư mục hiện tại vào PYTHONPATH để nhận diện gói 'app'
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.main import app
