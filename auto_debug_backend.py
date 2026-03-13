import os
import re
import subprocess
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, LLM
from crewai.tools import tool

load_dotenv()

# ================= REAL FUNCTION =================
def run_server_real():
    try:
        result = subprocess.run(
            ["uvicorn", "main:app"],
            cwd="backend",
            capture_output=True,
            text=True,
            timeout=8
        )
        return result.stderr[-3000:]  # LIMIT TOKEN
    except subprocess.TimeoutExpired:
        return "SERVER_OK"

# ================= TOOL WRAPPER =================
@tool("run_server")
def run_server_tool(dummy: str = "") -> str:
    """Run FastAPI server and return latest error log"""
    return run_server_real()

# ================= WRITE TOOL =================
@tool("write_file")
def write_file(file_path: str, code: str) -> str:
    """Overwrite file with fixed code"""
    try:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(code)
        return f"Saved {file_path}"
    except Exception as e:
        return str(e)

# ================= DETECT FILE =================
def detect_file(trace: str):
    match = re.search(r'File "(.+backend.+\.py)"', trace)
    if match:
        return match.group(1)
    return None

# ================= LLM =================
llm = LLM(
    provider="groq",
    model="groq/llama-3.1-8b-instant",
    temperature=0
)

# ================= AGENT =================
debugger = Agent(
    role="Senior Backend Debugger",
    goal="Fix backend runtime errors",
    backstory="Expert FastAPI debugger",
    tools=[run_server_tool, write_file],
    llm=llm,
    verbose=True
)

# ================= TASK =================
def create_task():
    error_log = run_server_real()

    if error_log == "SERVER_OK":
        print("✅ SERVER RUNNING")
        exit()

    file_path = detect_file(error_log)

    file_code = ""
    if file_path and os.path.exists(file_path):
        with open(file_path, encoding="utf-8") as f:
            file_code = f.read()[:2000]  # LIMIT TOKEN

    return Task(
        description=f"""
Backend crashed:

{error_log}

Suspected file:
{file_path}

Code:
{file_code}

TASK:
Fix error.
Return FULL corrected code.
Use write_file tool.
""",
        expected_output="Error fixed",
        agent=debugger
    )

# ================= MAIN =================
if __name__ == "__main__":
    task = create_task()
    crew = Crew(agents=[debugger], tasks=[task])
    crew.kickoff()