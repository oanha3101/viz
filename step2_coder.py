import os
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, LLM

load_dotenv()

# 1. Khởi tạo LLM (Vẫn dùng Gemini 2.5 Flash)
llm = LLM(
    provider='google', 
    model='gemini-2.5-flash', 
    google_api_key=os.getenv('GEMINI_API_KEY'), 
    temperature=0.2 # Temperature thấp để AI viết code chính xác, không lan man
)

# 2. Đọc bản thiết kế (Shared Knowledge)
# Đảm bảo file Backend_Requirements.md đang nằm cùng thư mục
with open('Backend_Requirements.md', 'r', encoding='utf-8') as file:
    backend_specs = file.read()

# 3. Tạo AI Lập trình (Antigravity Backend Engineer)
backend_coder = Agent(
    role='Senior Backend Engineer (Antigravity)',
    goal='Write robust, secure, and highly efficient Backend code based on exact specifications.',
    backstory=(
        "You are an elite backend developer specializing in Python, FastAPI, SQLAlchemy, and Pydantic. "
        "You take API specifications and turn them into clean, production-ready, fully functional code. "
        "You follow best practices like modular structure (routers, models, schemas, crud)."
    ),
    llm=llm,
    verbose=True,
    allow_delegation=False
)

# 4. Giao nhiệm vụ Code (Bản nâng cấp)
coding_task = Task(
    description=(
        f"Here is the detailed Backend Specification:\n\n{backend_specs}\n\n"
        "YOUR TASK: Write a professional, production-ready FastAPI backend.\n\n"
        "1. PROJECT STRUCTURE: Follow this modular structure:\n"
        "   - app/main.py (Entry point)\n"
        "   - app/models.py (SQLAlchemy database models)\n"
        "   - app/schemas.py (Pydantic schemas for request/response)\n"
        "   - app/database.py (Database connection & session setup)\n"
        "   - app/routers/ (Separate files for auth, projects, experiments)\n"
        "   - requirements.txt (List of all necessary libraries)\n\n"
        "2. TECHNICAL REQUIREMENTS:\n"
        "   - Use JWT for authentication (as requested in specs).\n"
        "   - Use passlib with bcrypt for password hashing.\n"
        "   - Implement proper error handling using FastAPI HTTPExceptions.\n"
        "   - Add comments explaining complex logic, especially the GNN data handling.\n\n"
        "3. OUTPUT FORMAT:\n"
        "   - Provide the content for EACH file separately.\n"
        "   - Use clear Markdown headers and code blocks.\n"
        "   - Start each block with a comment like: # filepath: app/models.py"
    ),
    expected_output="A complete, modular FastAPI backend source code with requirements.txt and clear instructions on how to run it.",
    agent=backend_coder,
    output_file='Backend_Source_Code.md'
)
# 5. Khởi chạy
if __name__ == "__main__":
    print("🚀 Đang gọi Antigravity Coder AI vào việc... Quá trình viết code sẽ mất một chút thời gian.")
    crew = Crew(agents=[backend_coder], tasks=[coding_task])
    result = crew.kickoff()
    print("\n✅ XONG! Hãy mở file 'Backend_Source_Code.md' để nhận toàn bộ Source Code của dự án nhé!")