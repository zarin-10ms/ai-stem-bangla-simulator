import json
import os
import re

from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.http import require_POST
from openai import OpenAI

ALLOWED_TEMPLATES = {"motion", "flow", "graph", "particle", "circuit"}

def index(request):
    return render(request, "simulator/index.html")

def fallback_template(topic):
    text = topic.lower()
    if any(word in text for word in ["নিউটন", "বল", "গতি", "বেগ", "ঘর্ষণ"]):
        return "motion"
    if any(word in text for word in ["সালোক", "জীব", "রক্ত", "পরিপাক", "উদ্ভিদ"]):
        return "flow"
    if any(word in text for word in ["ভগ্নাংশ", "সমীকরণ", "গ্রাফ", "জ্যামিতি", "বীজগণিত"]):
        return "graph"
    if any(word in text for word in ["পরমাণু", "অণু", "গ্যাস", "কণা"]):
        return "particle"
    if any(word in text for word in ["বিদ্যুৎ", "কারেন্ট", "ভোল্টেজ", "সার্কিট"]):
        return "circuit"
    return "flow"

def clean_json_text(text):
    """Remove markdown fences if a model returns JSON inside a code block."""
    text = text.strip()
    text = re.sub(r"^```json\s*", "", text)
    text = re.sub(r"^```\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    return text.strip()

def demo_response(topic):
    template = fallback_template(topic)
    return {
        "title": topic.strip() or "AI STEM Bangla Simulator",
        "template": template,
        "explanation": f"{topic} বিষয়টি সহজভাবে বুঝতে হলে মূল ধারণা, কারণ এবং ফলাফল একসাথে দেখতে হবে। নিচের অ্যানিমেশনে বিষয়টির প্রধান অংশগুলো ধাপে ধাপে দেখানো হয়েছে, যেন ক্লাস ৬ থেকে ১০ এর শিক্ষার্থীরা দ্রুত বুঝতে পারে।",
        "is_demo": True,
    }

@require_POST
def generate_simulation(request):
    try:
        payload = json.loads(request.body.decode("utf-8"))
    except json.JSONDecodeError:
        return JsonResponse({"error": "ভুল অনুরোধ।"}, status=400)

    topic = (payload.get("topic") or "").strip()
    if not topic:
        return JsonResponse({"error": "একটি STEM টপিক লিখুন।"}, status=400)

    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        return JsonResponse(demo_response(topic))

    client = OpenAI(api_key=api_key)

    system_prompt = """
You are an educational STEM content generator for Bangladeshi class 6 to 10 students.
Return only valid JSON. No markdown.
The user will give one STEM topic in Bangla.
Create:
1. title in Bangla
2. template: one of motion, flow, graph, particle, circuit
3. short explanation in Bangla within 55 to 80 words

Template rules:
motion = force, velocity, Newton laws, friction, motion
flow = biology, photosynthesis, digestion, circulation, process flow
graph = algebra, geometry, equations, fraction, coordinate, graph
particle = atom, molecule, gas, matter, particle movement
circuit = electricity, current, voltage, circuit
"""

    user_prompt = f"""
Topic: {topic}

Return JSON exactly like:
{{
  "title": "...",
  "template": "motion",
  "explanation": "..."
}}
"""

    try:
        response = client.responses.create(
            model=os.environ.get("OPENAI_MODEL", "gpt-4.1-mini"),
            instructions=system_prompt,
            input=user_prompt,
            temperature=0.5,
        )
        raw_text = clean_json_text(response.output_text)
        data = json.loads(raw_text)

        title = str(data.get("title", topic)).strip()[:120]
        template = str(data.get("template", fallback_template(topic))).strip().lower()
        explanation = str(data.get("explanation", "")).strip()

        if template not in ALLOWED_TEMPLATES:
            template = fallback_template(topic)

        if not explanation:
            explanation = demo_response(topic)["explanation"]

        return JsonResponse({
            "title": title,
            "template": template,
            "explanation": explanation,
            "is_demo": False,
        })

    except Exception:
        safe = demo_response(topic)
       
        return JsonResponse(safe)
