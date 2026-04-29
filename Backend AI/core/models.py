MODELS = {
    # Gemini free models
    "gemma-4-26b-a4b-it": {
        "provider": "gemini",
        "tier": "free",
        "rpm": 15,
        "rpd": 1500,
    },
    "gemini-2.5-flash": {
        "provider": "gemini",
        "tier": "free",
        "rpm": 15,
        "rpd": 1500,
    },
    "gemini-2.5-flash-lite": {
        "provider": "gemini",
        "tier": "free",
        "rpm": 15,
        "rpd": 1500,
    },
    # Groq free models
    "llama-3.3-70b-versatile": {
        "provider": "groq",
        "tier": "free",
        "rpm": 30,
        "rpd": 14400,
    },
    "gemma2-9b-it": {
        "provider": "groq",
        "tier": "free",
        "rpm": 30,
        "rpd": 14400,
    },
    # OpenRouter BYOK models
    "openai/gpt-4o": {
        "provider": "openrouter",
        "tier": "byok",
        "rpm": None,
        "rpd": None,
    },
    "anthropic/claude-3.5-sonnet": {
        "provider": "openrouter",
        "tier": "byok",
        "rpm": None,
        "rpd": None,
    },
}


def get_model_info(model: str) -> dict:
    """Get information about a model."""
    if model not in MODELS:
        raise ValueError(
            f"Unknown model: {model}. This model is not in the registry of ContextrivAi and can not be used. Please choose another model"
        )
    return MODELS[model]
