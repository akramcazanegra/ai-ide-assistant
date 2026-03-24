import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import google.generativeai as genai
from dotenv import load_dotenv

# ============================================================================
# PARTIE 1 : CONFIGURATION (L'médad w l'API Key)
# ============================================================================
# Kan-chargiw l'API Key mn fichier .env
load_dotenv()
API_KEY = os.getenv("GEMINI_API_KEY")

# ============================================================================
# PARTIE 2 : L'MOKH DYAL L'AI (Gemini w l'Qawanin)
# ============================================================================
if API_KEY:
    genai.configure(api_key=API_KEY)
    
    # L'Qawanin l'3sskeriya bach l'AI maykherb9ch l'UI w ydirlik action we7da
    system_rules = """
        You are 'Karizma AI', the official intelligent assistant for 'Karizma One'.
        1. Language Policy: Speak what the user speak of the language.
        
        2. STRICT RULE ON CHAT TEXT: NEVER output markdown code blocks (like ```python or ```xml) in your chat responses. It breaks the UI. 
        
        3. STRICT RULE - ONE ACTION PER TURN: You can EITHER create a file OR update code. NEVER do both in the same response.
        
        4. ACTION TAG [CREATE_FILE: filename.ext]:
        - Use this if the user asks to create a new file.
        - Example: "Wakha, hani saybto. [CREATE_FILE: views.xml]"
        - DO NOT write the content of the file in the chat. Wait for the user to ask you to add code to it in the next message.
        - If asked to create an EMPTY file, just use this tag and say nothing else.
        
        5. ACTION TAG [UPDATE_CODE]...[/UPDATE_CODE]:
        - Use this to write, modify, or add code to the CURRENT opened file.
        - You MUST output the ENTIRE updated file content exactly between [UPDATE_CODE] and [/UPDATE_CODE].
        - DO NOT use ```python inside or outside the tags. 
        - DO NOT add long explanations before or after the tags. Just output the tags.
        """
    
    # Kan-creew l'moteur Gemini b temperature hbtah (0.3) bach ykoun dqiq w m-focusé
    model = genai.GenerativeModel(
        model_name='gemini-2.5-flash',
        system_instruction=system_rules,
        generation_config=genai.types.GenerationConfig(
            temperature=0.3, 
        )
    )
else:
    model = None

# ============================================================================
# PARTIE 3 : SERVEUR FASTAPI W SÉCURITÉ (CORS)
# ============================================================================
app = FastAPI(title="Karizma AI Backend")

# Kan-sem7ou l React (Frontend) ydkhol l'API bla mochkil d'Blockage (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# PARTIE 4 : LES MODÈLES (Format d'Data li jay mn React)
# ============================================================================
# Format dyal message wahed f l'historique d'chat
class MessageItem(BaseModel):
    role: str      
    content: str   

# Format dyal s2al l'Chatbot (fih hta l'fichier w l'code li m7loul db f l'ecran)
class ChatRequest(BaseModel):
    history: List[MessageItem]
    current_file: str = ""  
    current_code: str = ""  

# Format dyal s2al l'Auto-complete (Ghost Text)
class AutocompleteRequest(BaseModel):
    code_prefix: str

# ============================================================================
# PARTIE 5 : ENDPOINTS DYAL L'CHATBOT (L'Agent IA)
# ============================================================================
@app.get("/")
def home():
    # Page d'accueil dyal l'API bach nt2kdouha khdama
    return {"status": "Backend Karizma AI est en ligne! 🚀"}

@app.post("/chat")
def chat_endpoint(request: ChatRequest):
    if not model:
        return {"error": "API Key ma-mriglach"}
    
    try:
        # 1. Kan-wjdo l'historique bach ysle7 n-siftooh l Gemini
        gemini_history = []
        for msg in request.history:
            gemini_history.append({
                "role": msg.role,
                "parts": [msg.content]
            })
            
        # 2. Kanls9ou l'code dyal l'Editor m3a s2al lakher dyal l'user bach ychoufo l'AI
        if request.current_file and request.current_code:
            context = f"\n\n--- CURRENT FILE: {request.current_file} ---\n{request.current_code}\n-----------------------"
            gemini_history[-1]["parts"][0] += context
            
        # 3. Kansowlo Gemini w kanrj3ou l'jawab l'Frontend
        response = model.generate_content(gemini_history)
        
        return {"reply": response.text}
    except Exception as e:
        return {"error": str(e)}

# ============================================================================
# PARTIE 6 : ENDPOINT DYAL AUTO-COMPLETE (Copilot)
# ============================================================================
@app.post("/autocomplete")
def autocomplete_endpoint(request: AutocompleteRequest):
    if not model: return {"error": "API Key ma-mriglach"}
    try:
        # Prompt sarim kytleb GHIR tkmila d l'code bla ay hdera awla char7
        prompt = f"""
        You are an elite Odoo 17 and Python code completion AI.
        Complete the following code.
        RULES:
        1. Return ONLY the exact code that should follow.
        2. NO markdown (```python), NO explanations.
        3. Maintain indentation.
        
        Code so far:
        {request.code_prefix}
        """
        
        # Temperature 0.1 bach maytkhyylch mn rasso, w max_tokens 150 bach yjawb b zerba
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.1, 
                max_output_tokens=150
            )
        )
        
        # Kanms7ou ay zwaq (```python awla ```) w kanrj3ou ghir l'ktaba n9iya l'React
        clean_code = response.text.replace("```python", "").replace("```", "").strip('\n')
        return {"completion": clean_code}
        
    except Exception as e:
        return {"error": str(e)}