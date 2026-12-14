"""One native Hermes Agent tool. No file, network or model calls."""
import json

NAME = "hermes_plugin_starter_kit_count"
LIMIT = 100_000


def count_text(params, **_):
    """Change this function first. The tool returns a JSON string."""
    text = params.get("text")
    if not isinstance(text, str) or len(text) > LIMIT:
        return json.dumps({"error": "Send a string of up to 100,000 characters."})
    return json.dumps({"words": len(text.split()), "characters": len(text)})


def register(ctx):
    schema = {
        "name": NAME,
        "description": "Count whitespace-separated words and Unicode code points, including spaces.",
        "parameters": {
            "type": "object",
            "properties": {"text": {"type": "string", "maxLength": LIMIT}},
            "required": ["text"],
            "additionalProperties": False,
        },
    }
    ctx.register_tool(name=NAME, toolset="hermes_plugin_starter_kit", schema=schema, handler=count_text)
