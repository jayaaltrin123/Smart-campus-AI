import fitz  # PyMuPDF
from typing import List, Tuple
from PIL import Image
import io
import easyocr

# Initialize EasyOCR reader (lazy loading to save memory)
_ocr_reader = None

def get_ocr_reader():
    global _ocr_reader
    if _ocr_reader is None:
        try:
            _ocr_reader = easyocr.Reader(['en'], gpu=False, verbose=False)
        except Exception as e:
            print(f"Warning: EasyOCR initialization failed: {e}. Image text extraction will be disabled.")
            _ocr_reader = False
    return _ocr_reader

def extract_text_from_image(image_bytes: bytes) -> str:
    """Extract text from image using OCR."""
    reader = get_ocr_reader()
    if reader is False:
        return ""
    
    try:
        # Convert bytes to PIL Image
        image = Image.open(io.BytesIO(image_bytes))
        
        # Perform OCR
        result = reader.readtext(image, detail=0)
        return " ".join(result)
    except Exception as e:
        print(f"OCR error: {e}")
        return ""

def extract_text_from_pdf(file_content: bytes) -> List[Tuple[str, int]]:
    """Extract text from PDF including text from embedded images."""
    doc = fitz.open(stream=file_content, filetype="pdf")
    pages_content = []
    
    for page_num, page in enumerate(doc, start=1):
        # Extract regular text
        text = page.get_text()
        
        # Extract images and perform OCR
        image_list = page.get_images(full=True)
        image_texts = []
        
        for img_index, img_info in enumerate(image_list):
            try:
                xref = img_info[0]
                base_image = doc.extract_image(xref)
                image_bytes = base_image["image"]
                
                # Perform OCR on image
                image_text = extract_text_from_image(image_bytes)
                if image_text.strip():
                    image_texts.append(f"[Image {img_index + 1}]: {image_text}")
            except Exception as e:
                print(f"Error extracting image {img_index} from page {page_num}: {e}")
                continue
        
        # Combine text and image text
        combined_text = text
        if image_texts:
            combined_text += "\n\n--- Image Content ---\n" + "\n".join(image_texts)
        
        pages_content.append((combined_text, page_num))
    
    return pages_content

def extract_text_from_image_file(file_content: bytes, filename: str) -> List[Tuple[str, int]]:
    """Extract text from a standalone image file (JPG, PNG, etc.) using OCR.
    
    Args:
        file_content: The image file content as bytes
        filename: The name of the image file
        
    Returns:
        List of tuples containing (text, page_number). For images, page_number is always 1.
    """
    try:
        # Extract text using OCR
        extracted_text = extract_text_from_image(file_content)
        
        if not extracted_text.strip():
            print(f"Warning: No text extracted from image {filename}")
            extracted_text = f"[Image file: {filename}] - No text content detected"
        
        # Return as single-page document
        return [(extracted_text, 1)]
    except Exception as e:
        print(f"Error processing image file {filename}: {e}")
        return [(f"[Error processing image: {filename}]", 1)]

