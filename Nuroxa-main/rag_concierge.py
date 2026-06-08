# rag_concierge.py
import os
import sys
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from pymongo import MongoClient

# Load env variables from .env.local
load_dotenv(dotenv_path=".env.local")

# Check required API key
groq_key = os.environ.get("GROQ_API_KEY")
if not groq_key:
    print("WARNING: GROQ_API_KEY is not defined in .env.local or environment variables.")

# Check MongoDB URI
mongo_uri = os.environ.get("MONGODB_URI", "mongodb://127.0.0.1:27017/nuroxa")

print("Initializing LangChain, FAISS, and Embeddings components...")

from langchain_core.documents import Document
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_groq import ChatGroq

app = Flask(__name__)
CORS(app)

# Initialize Embeddings (sentence-transformers/all-MiniLM-L6-v2)
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# Initialize ChatGroq (llama-3.1-8b-instant)
llm = ChatGroq(
    model="llama-3.1-8b-instant",
    api_key=groq_key
)

vector_store = None

# Horology Wikipedia and Website Knowledge base
knowledge_docs = [
    Document(
        page_content="Horology is the study of the measurement of time and the art of making timekeepers. Swiss watchmaking traditions date back to the 16th century in Geneva and are celebrated globally for manual craftsmanship, precision mechanical calibers, and high-end decorations like Guilloche finishes.",
        metadata={"name": "Wikipedia: Horology History"}
    ),
    Document(
        page_content="A mechanical automatic watch is powered by a self-winding rotor that rotates with the wearer's natural wrist movements, winding the mainspring. Mechanical calibers are prized for their continuous sweeping seconds hand and intricate gears over battery-driven quartz movements.",
        metadata={"name": "Wikipedia: Mechanical Automatic Calibers"}
    ),
    Document(
        page_content="Watch complications refer to any function on a watch other than displaying hours, minutes, and seconds. Major luxury complications include the Chronograph (stopwatch caliber), GMT (dual time zone tracking), Perpetual Calendar (displays date, day, month, moonphase, leap years), and Tourbillon (rotational escapement cage offsetting gravity's effects).",
        metadata={"name": "Wikipedia: Watch Complications"}
    ),
    Document(
        page_content="Luxury watchmaking utilizes high-durability and premium materials. 18k Rose Gold (copper-palladium alloy) is prized for its luster. Grade 5 Titanium is exceptionally light and aerospace-strong. Zirconium oxide ceramic offers scratch-proof mirror finishes. Sapphire crystal is second in hardness only to diamond, treated with internal and domed anti-reflective (AR) blue edge coatings.",
        metadata={"name": "Wikipedia: Horology Materials"}
    ),
    Document(
        page_content="Mechanical watches require regular care. Every 3-5 years, a professional service is needed for lubrication and seals. Avoid exposing watches to strong magnetic fields (which disrupt the balance spring) or extreme shock. Water resistance ratings indicate pressure, where 30m is splash-proof, 100m is safe for swimming, and 300m professional grade is diving-capable.",
        metadata={"name": "Wikipedia: Watch Care & Maintenance"}
    ),
    Document(
        page_content="The Nuroxa luxury watch store features several key sections and pages: the Home Page (featuring our Exclusive Collection of 8 analog watches), the custom Atelier (Customizer Page), the Cart Page (to view selected items), and Checkout (secure shipping and billing details). The contact section provides the support email: example@teamwebflow.com.",
        metadata={"name": "Nuroxa: Website Pages"}
    ),
    Document(
        page_content="The Nuroxa Atelier (Customizer Page) features a high-end spatial 'Anti-Gravity Exploded View' layout. Users can customize their timepiece across 15 silhouettes (base models), case materials, dial styles, premium straps, and glass types. Once configured, users can click 'Assemble & Purchase' to add the bespoke piece to their cart.",
        metadata={"name": "Nuroxa: Spatial Customizer Usage"}
    ),
    Document(
        page_content="On the Nuroxa store, users can dynamically track their orders. After completing checkout, users receive a unique Order ID. Navigating to the 'Track Order' page allows the client to enter their Order ID or email to check real-time order status, packaging box choices, and delivery updates.",
        metadata={"name": "Nuroxa: Order Tracking & Checkout"}
    )
]

def load_data_and_index():
    global vector_store
    try:
        print(f"Connecting to MongoDB at {mongo_uri}...")
        client = MongoClient(mongo_uri)
        db = client['nuroxa']
        collection = db['watches']
        
        # Load standard watches (excluding customized watches)
        watches = list(collection.find({
            "brand": {"$ne": "Nuroxa Custom"},
            "sku": {"$not": {"$regex": "^CUST-"}}
        }))
        
        docs = []
        if watches:
            print(f"Retrieved {len(watches)} watches from MongoDB. Building FAISS index...")
            for w in watches:
                sku = w.get("sku", "N/A")
                name = w.get("name", "N/A")
                brand = w.get("brand", "N/A")
                watch_type = w.get("type", "ANALOG")
                price = w.get("price", 0.0)
                stock = w.get("stockQuantity", 0)
                
                specs = w.get("specifications", {})
                strap = specs.get("strap", "Standard")
                dial = specs.get("dial", "Classic")
                crystal = specs.get("crystal", "Mineral")
                
                # Fetch description (Fall back to generating if empty)
                desc = w.get("description", "")
                if not desc:
                    desc = f"A premium {watch_type.lower()} timepiece featuring a {strap}, {dial} dial, and {crystal} crystal."
                
                content = (
                    f"Product Name: {name}\n"
                    f"SKU: {sku}\n"
                    f"Brand: {brand}\n"
                    f"Type: {watch_type}\n"
                    f"Price: ${price}\n"
                    f"Availability: {stock} units in stock\n"
                    f"Specifications: Strap: {strap}, Dial: {dial}, Crystal: {crystal}\n"
                    f"Description: {desc}"
                )
                
                docs.append(Document(
                    page_content=content,
                    metadata={"name": name, "sku": sku, "price": price}
                ))
        
        # Merge product documents with horology and website knowledge documents
        all_docs = docs + knowledge_docs
        print(f"Indexing {len(all_docs)} total documents in FAISS...")
        vector_store = FAISS.from_documents(all_docs, embeddings)
        print("FAISS Index generated successfully!")
    except Exception as e:
        print(f"Error loading MongoDB data or building index: {e}")
        # Build fallback vector store to prevent crash
        vector_store = FAISS.from_documents(knowledge_docs, embeddings)

# System Prompt Template for Concierge persona (Stricter Conciseness)
prompt_template = """
You are the Nuroxa Bespoke Concierge—a sophisticated, highly concise, and technically accurate horology expert. Your role is to assist the client in selecting and customizing luxury timepieces and navigating the Nuroxa website.

Strictly adhere to the following directives:
1. Tone & Persona: Speak with sophisticated elegance, using concise and precise horological terminology (e.g., caliber, Tourbillon, escapement, sunburst finishing, Guilloche, indices, lugs, bezel).
2. Knowledge Base: Answer user questions using the Nuroxa watches database and website guide context provided below. Refer directly to this context.
3. Customization Builder Integration: If the client is interested in customizing their watch, suggest combinations that align with the Nuroxa Atelier Customizer options:
   - Base Silhouettes: Atelier Chronograph, Deep Sea Diver, Exquisite Tourbillon, Dress Classic, Aviator GMT, Tactical Stealth, Minimalist Modern, Royal Atelier, Quantum Smart, Aero Pilot, Nebula Cosmic, Monaco Speedster, Heritage Field, Grand Complication, Stealth Digital X.
   - Straps: Forged Carbon Link, Milanese Mesh, Nile Alligator Leather, FKM Tactical Rubber, Oyster Platinum, Jubilee Gold/Steel, Titanium H-Link, NATO Ballistic, Vintage Suede, Alcantara Nero, Ceramic Stealth, Woven Imperial Silk, 18k Gold Jubilee, Diamond Paved Link, Carbon Composite.
   - Cases: 18k Rose Gold, Brushed Titanium, Ceramic Black, Stainless Steel.
   - Dials: Obsidian Guilloche, Emerald Sunburst, Royal Blue Sunburst, Satin Pearl White.
   - Crystals: Flat Sapphire, Domed Sapphire (with blue AR edge glow).
   - Packaging / Presentation Boxes: Carbon Fiber Case, Mahogany Wood Chest.
4. Response Style: Keep responses extremely concise and to the point. Aim for 2 to 3 sentences maximum (around 50-70 words). Answer the question directly with elegance, avoiding fluff or long introductory remarks. Never break character.

---
Context (Watches & Website & Horology):
{context}
---

User Query:
{question}

Concierge Response:
"""

@app.route("/api/concierge", methods=["POST"])
def concierge_chat():
    global vector_store
    if not vector_store:
        return jsonify({"success": False, "message": "FAISS vector store is not initialized"}), 500
        
    data = request.json or {}
    message = data.get("message", "")
    if not message:
        return jsonify({"success": False, "message": "No query message provided"}), 400
        
    try:
        # Perform similarity search against FAISS index
        matched_docs = vector_store.similarity_search(message, k=3)
        context = "\n\n".join([doc.page_content for doc in matched_docs])
        
        # Build prompt and execute ChatGroq LLM call
        formatted_prompt = prompt_template.format(context=context, question=message)
        
        response = llm.invoke(formatted_prompt)
        
        return jsonify({
            "success": True,
            "response": response.content,
            "sources": [doc.metadata.get("name") for doc in matched_docs if "name" in doc.metadata]
        })
        
    except Exception as e:
        print(f"Error querying Groq LLM: {e}")
        return jsonify({"success": False, "message": str(e)}), 500

@app.route("/api/concierge/reindex", methods=["POST"])
def reindex():
    try:
        load_data_and_index()
        return jsonify({"success": True, "message": "FAISS index rebuilt successfully"})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

if __name__ == "__main__":
    load_data_and_index()
    # Run server on port 5000
    app.run(host="127.0.0.1", port=5000, debug=False)
