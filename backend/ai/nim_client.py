# nim_client.py
import os
import json
import re
from openai import OpenAI
from backend.config import NVIDIA_API_KEY, NVIDIA_BASE_URL, NVIDIA_MODEL

def generate_profile_intelligence(extracted_json: dict) -> dict:
    """
    Sends the extracted LinkedIn JSON to NVIDIA NIM (DeepSeek v4)
    and returns a structured profile intelligence JSON.
    """
    # Load system prompt
    current_dir = os.path.dirname(os.path.abspath(__file__))
    prompt_path = os.path.join(current_dir, "prompts", "system_prompt.txt")
    
    with open(prompt_path, "r", encoding="utf-8") as f:
        system_prompt = f.read()
        
    client = OpenAI(
        base_url=NVIDIA_BASE_URL,
        api_key=NVIDIA_API_KEY
    )
    
    user_content = json.dumps(extracted_json, indent=2)
    
    completion = client.chat.completions.create(
        model=NVIDIA_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Analyze this LinkedIn profile:\n\n{user_content}"}
        ],
        temperature=0.2, # Lower temperature for stable JSON output
        top_p=0.95,
        max_tokens=4096,
        extra_body={"chat_template_kwargs": {"thinking": True, "reasoning_effort": "high"}},
        stream=False
    )
    
    response_content = completion.choices[0].message.content.strip()
    
    # Strip markdown block formatting if present
    if response_content.startswith("```json"):
        response_content = response_content[7:]
    if response_content.endswith("```"):
        response_content = response_content[:-3]
    response_content = response_content.strip()
    
    try:
        data = json.loads(response_content)
        return data
    except Exception as e:
        # Fallback parsing in case JSON parser fails
        print(f"Failed to parse model output directly as JSON: {e}")
        # Try extracting JSON content using regex
        match = re.search(r"\{.*\}", response_content, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(0))
            except:
                pass
        
        # Absolute fallback return format matching the schema
        return {
            "executiveSummary": "Unable to parse AI summary properly.",
            "careerLevel": "Not Mentioned",
            "estimatedYearsOfExperience": "Not Mentioned",
            "careerTimeline": ["Not Mentioned"],
            "industriesWorkedIn": ["Not Mentioned"],
            "technicalSkills": ["Not Mentioned"],
            "softSkills": ["Not Mentioned"],
            "leadershipExperience": "Not Mentioned",
            "topAchievements": ["Not Mentioned"],
            "careerGrowth": "Not Mentioned",
            "strengths": ["Not Mentioned"],
            "areasForImprovement": ["Not Mentioned"],
            "missingInformation": ["Not Mentioned"],
            "bestJobRoles": ["Not Mentioned"],
            "recruiterRating": 0.0,
            "founderPotential": 0.0,
            "startupSuitability": "Not Mentioned",
            "elevatorPitch": "Not Mentioned"
        }
