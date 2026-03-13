import os
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, LLM
from crewai_tools import DirectoryReadTool
from crewai.tools import tool # <--- PHẢI DÙNG CÁI NÀY ĐỂ ĐÚNG ĐỊNH DẠNG AGENT

load_dotenv()

# 1. Khởi tạo LLM
llm = LLM(
    provider='google', 
    model='gemini-2.5-flash', 
    google_api_key=os.getenv('GEMINI_API_KEY'), 
    temperature=0.3 
)

# 2. Khởi tạo Tool thư mục
directory_read_tool = DirectoryReadTool(directory='./frontend-gnn')

# 🔥 ĐỊNH NGHĨA LẠI TOOL (Dùng decorator của crewai)
@tool("Read File UTF8")
def read_file_utf8(file_path: str) -> str:
    """
    Useful to read the content of a file using UTF-8 encoding. 
    Input should be a string path to the file.
    """
    try:
        # Xử lý đường dẫn linh hoạt
        path = file_path if file_path.startswith('./frontend-gnn') else f"./frontend-gnn/{file_path}"
        with open(path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        return f"Error reading file {file_path}: {str(e)}"

# 3. Tạo Agent (Bây giờ input Tools đã hợp lệ)
analyst_agent = Agent(
    role='Senior Front-end Requirements Analyst',
    goal='Analyze existing Front-end code to extract all necessary Back-end requirements.',
    backstory="You are an expert full-stack developer. You extract API needs from frontend code.",
    llm=llm,
    tools=[directory_read_tool, read_file_utf8], # <--- Sẽ không còn lỗi Pydantic ở đây
    verbose=True,
    allow_delegation=False
)

# 4. Giao nhiệm vụ
analyze_task = Task(
    description=(
        "1. List all files in './frontend-gnn'.\n"
        "2. Use 'Read File UTF8' to read key files (api, services, components).\n"
        "3. Generate a comprehensive Back-end API Specification."
    ),
    expected_output="A detailed Markdown document containing API endpoints and Database schema.",
    agent=analyst_agent,
    output_file='Backend_Requirements.md'
)

# 5. Khởi chạy
if __name__ == "__main__":
    print("🚀 Đang khởi động AI... Lần này chắc chắn chạy!")
    crew = Crew(agents=[analyst_agent], tasks=[analyze_task])
    result = crew.kickoff()
    print("\n✅ Xong! Kiểm tra file 'Backend_Requirements.md' nhé.")