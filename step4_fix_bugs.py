import os
import sys
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, LLM, Process

sys.path.append(os.path.abspath("backend"))

load_dotenv()

# --- LLM ---
llm = LLM(
    provider="groq",
    model="groq/llama-3.1-8b-instant",
    temperature=0,
    max_tokens=4000
)

# --- ERROR ---
error_from_terminal = """
ImportError: cannot import name 'TokenData' from 'app.schemas.user'
ModuleNotFoundError: No module named 'app'
"""

file_to_fix = "backend/app/core/dependencies.py"

with open(file_to_fix, "r", encoding="utf-8") as f:
    current_code = f.read()

# --- AGENT ---
bug_fixer = Agent(
    role="Senior Python Debugger",
    goal="Fix import errors deterministically.",
    backstory="You fix FastAPI backend bugs with precision.",
    llm=llm,
    allow_delegation=False,
    verbose=True
)

# --- TASK ---
fix_task = Task(
    description=f"""
Fix the Python file.

ERROR:
{error_from_terminal}

FILE:
{file_to_fix}

CODE:
{current_code}

RULES:
- Return ONLY full fixed code
- No explanation
- No markdown
""",
    expected_output="Fixed python code",
    agent=bug_fixer
)

# --- RUN ---
if __name__ == "__main__":
    crew = Crew(
        agents=[bug_fixer],
        tasks=[fix_task],
        process=Process.sequential,
        verbose=True
    )

    result = crew.kickoff()

    fixed_code = str(result)

    with open(file_to_fix, "w", encoding="utf-8") as f:
        f.write(fixed_code)

    print("✅ FILE FIXED")