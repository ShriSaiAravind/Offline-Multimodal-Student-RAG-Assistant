import pytesseract
import cv2
import numpy as np
from PIL import Image
import os

class OCRProcessor:
    @staticmethod
    def preprocess_image(image_path):
        img = cv2.imread(image_path)
        
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        return thresh

    @staticmethod
    def extract_text(image_path):
        
        try:
            processed_img_matrix = OCRProcessor.preprocess_image(image_path)
            
            pil_img = Image.fromarray(processed_img_matrix)
            
            text = pytesseract.image_to_string(pil_img, config='--psm 3')
            
            return text.strip()
        except Exception as e:
            print(f"OCR Failed for {image_path}: {e}")
            return ""