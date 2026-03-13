import os
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, LLM, Process

load_dotenv()

# --- BƯỚC 1: HÀM ĐỌC SKILL (GIỮ NGUYÊN VÌ BẠN ĐÃ THÍCH) ---
def load_agent_skill(folder_name, file_name):
    path = os.path.join(folder_name, file_name)
    try:
        with open(path, 'r', encoding='utf-8') as file:
            return file.read()
    except Exception as e:
        return f"Lỗi không đọc được file skill: {str(e)}"

# --- BƯỚC 2: KHỞI TẠO CẤU HÌNH ---
llm = LLM(
    provider='google', 
    model='gemini-2.5-flash', 
    google_api_key=os.getenv('GEMINI_API_KEY'), 
    temperature=0.2 
)

# Đọc file yêu cầu (Sử dụng try-except như Gemini gợi ý để an toàn hơn)
try:
    with open('Backend_Requirements.md', 'r', encoding='utf-8') as file:
        backend_specs = file.read()
except FileNotFoundError:
    print("❌ Lỗi: Không tìm thấy file 'Backend_Requirements.md'. Bạn hãy chạy main.py trước!")
    exit()

# Nạp Skill từ folder Review của bạn
skill_content = load_agent_skill('Review', 'SKILL.md')

# --- BƯỚC 3: TẠO ĐỘI NGŨ AGENT NÂNG CẤP ---
# Nâng cấp 1: Thêm tiêu chuẩn PEP8 và Type Hints cho Coder
backend_coder = Agent(
    role='Senior Backend Engineer (Antigravity)',
    goal='Write professional, PEP8-compliant FastAPI code with full Type Hinting.',
    backstory=(
        "You are an elite Python developer. You strictly follow PEP8 standards "
        "and always use Type Hints to ensure code clarity and robustness. "
        "You specialize in building modular FastAPI architectures."
    ),
    llm=llm,
    verbose=True
)

reviewer_agent = Agent(
    role='Lead Code Auditor',
    goal='Ensure code perfection and security using your specialized council skills.',
    backstory=skill_content, 
    llm=llm,
    verbose=True,
    allow_delegation=False
)

# --- BƯỚC 4: GIAO VIỆC VỚI CHẾ ĐỘ "SẾP DUYỆT" ---
coding_task = Task(
    description=f"Write full backend code based on these specs:\n{backend_specs}",
    expected_output="Complete FastAPI source code with models, schemas, and routers.",
    agent=backend_coder
)

# Nâng cấp 3: Thêm human_input=True để bạn có quyền can thiệp cuối cùng
review_task = Task(
    description=(
        "Audit the code from the coder. Strictly follow standards in your backstory. "
        "Check for security, PEP8 compliance, and logic. "
        "If everything is perfect, provide the final code."
    ),
    expected_output="Final approved code and quality report.",
    agent=reviewer_agent,
    context=[coding_task],
    output_file='Final_Backend_Source_Code.md',
    human_input=True # <--- ĐÂY LÀ CHẾ ĐỘ "SẾP DUYỆT" (Human-in-the-loop)
)

# --- BƯỚC 5: CHẠY ---
if __name__ == "__main__":
    print("🚀 Đội ngũ đang bắt đầu làm việc... Hãy sẵn sàng đưa ra ý kiến khi được hỏi!")
    project_crew = Crew(
        agents=[backend_coder, reviewer_agent],
        tasks=[coding_task, review_task],
        process=Process.sequential
    )
    project_crew.kickoff()
    print("\n✅ HOÀN TẤT QUY TRÌNH! Code chất lượng cao đã sẵn sàng.")