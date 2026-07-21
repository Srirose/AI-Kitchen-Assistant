from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai
from PIL import Image
import io

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

# Yahan par apni original Gemini API key zaroor check kar lena
genai.configure(api_key="AIzaSyDdKtmXArqezvQoc1bc3HU47LVfLuoXRC0")
model = genai.GenerativeModel('gemini-2.5-flash')

@app.post("/detect-ingredients")
async def detect_ingredients(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        pil_image = Image.open(io.BytesIO(contents)).convert('RGB')
        
        prompt = "Analyze this raw food image. Identify all visible ingredients, vegetables, fruits, or food items. Return strictly a comma-separated list of items found. Example: Paneer, Tomato, Onion. If no food is visible, return 'None'. Do not include descriptions."
        
        response = model.generate_content([prompt, pil_image])
        
        if not response.text:
            return {"error": "AI could not generate a response."}
            
        detected_text = response.text.strip()
        
        if "none" in detected_text.lower():
            return {"ingredients": []}
            
        detected_text = detected_text.replace('\n', '').replace('.', '')
        ingredients_list = [item.strip().capitalize() for item in detected_text.split(',') if item.strip()]
        
        return {"ingredients": ingredients_list}
        
    except Exception as e:
        return {"error": "Image processing failed. Ensure the image is clear."}