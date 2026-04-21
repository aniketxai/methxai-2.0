import os
import pytesseract
from PIL import Image, ImageOps, ImageFilter
import sys
import json

TESSERACT_PATH = os.environ.get("TESSERACT_PATH", "/opt/homebrew/bin/tesseract")
if os.path.exists(TESSERACT_PATH):
	pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH

image_path = sys.argv[1]
img = Image.open(image_path)
img = ImageOps.exif_transpose(img)
img = img.convert("L")
img = ImageOps.autocontrast(img)
img = img.filter(ImageFilter.SHARPEN)

text = pytesseract.image_to_string(img, config="--psm 6")

ocr_data = pytesseract.image_to_data(img, output_type=pytesseract.Output.DICT, config="--psm 6")
valid_confidences = []

for conf in ocr_data.get("conf", []):
	try:
		value = float(conf)
		if value >= 0:
			valid_confidences.append(value)
	except (ValueError, TypeError):
		continue

confidence = round(sum(valid_confidences) / len(valid_confidences), 2) if valid_confidences else 0.0

print(json.dumps({"text": text, "confidence": confidence}))