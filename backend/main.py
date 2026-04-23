"""
KhetSaathiAI - Interactive Command Line Interface
Serves as a local terminal-based testing environment for the KhetSaathiAI backend.
Processes text queries and image-based diagnosis via the AI Router.
"""

import os
import sys
from typing import Optional

# Ensure project root is in path for module discovery
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from src.ai_router import process_query
except ImportError as e:
    print(f"Error: Critical module import failure - {e}")
    sys.exit(1)

def start_khetsaathiai() -> None:
    """Initializes the CLI loop for real-time testing of agricultural queries."""
    
    print("-" * 50)
    print("      KHETSAATHIAI - INTEGRATED ADVISORY SYSTEM       ")
    print("-" * 50)
    print("System Status: Online | Router: Multi-Modal (Text + Image)")
    print("Commands: 'exit' to quit | 'update:mandi' to retrain")
    print("Image Usage: image:path/to/file.jpg [Your Query]")
    print("-" * 50)

    while True:
        try:
            user_input = input("\n[USER]: ").strip()

            if user_input.lower() in ['exit', 'quit', 'q']:
                print("Closing KhetSaathiAI Session. Secure Logout.")
                break

            if not user_input:
                continue

            # Model Maintenance Flow
            if user_input.lower() == "update:mandi":
                print("[SYSTEM] Initiating Market Model Retraining...")
                try:
                    from src.mandi_price.mandi_price_train import train
                    train()
                    print("[SUCCESS] Mandi Model artifacts updated.")
                except Exception as e:
                    print(f"[FAILURE] Retraining error: {e}")
                continue

            # Multi-Modal Parsing
            image_path: Optional[str] = None
            query_text: Optional[str] = user_input
            
            if user_input.lower().startswith("image:"):
                parts = user_input[6:].strip().split(maxsplit=1)
                image_path = parts[0]
                query_text = parts[1] if len(parts) > 1 else None
                
                if not os.path.exists(image_path):
                    print(f"Error: Image verification failed at {image_path}")
                    continue

            # Core Execution
            response = process_query(query_text, image_path=image_path, session_id="user1")
            
            print("\n" + "=" * 30)
            print("AI ADVISORY OUTPUT")
            print("=" * 30)
            print(response)
            print("=" * 30)

        except KeyboardInterrupt:
            print("\nInterrupted. Exiting...")
            break
        except Exception as e:
            print(f"System Exception: {str(e)}")

if __name__ == "__main__":
    start_khetsaathiai()
