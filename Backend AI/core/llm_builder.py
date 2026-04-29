from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from langchain_openai import ChatOpenAI
from pydantic.types import SecretStr
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type,
)
from typing import Any, Optional

from core.config import GEMINI_API_KEY, GROQ_API_KEY
from core.models import get_model_info


def build_llm(model: str, provider: str, api_key: Optional[SecretStr], temperature: float) -> Any:
    """
    Instantiates the appropriate LangChain chat model based on the requested provider.

    Acts as a factory function that handles provider routing, validates Bring Your Own Key 
    (BYOK) requirements, and injects the correct API keys (either server-side for free 
    tiers or client-side for BYOK).

    Args:
        model (str): The specific model identifier (e.g., "llama3-70b-8192").
        provider (str): The model provider (e.g., "gemini", "groq", "openrouter").
        api_key (str | None): The user's BYOK API key, or None if using a free tier.
        temperature (float): The sampling temperature (0.0 to 1.0) controlling randomness.

    Returns:
        Any: An initialized LangChain BaseChatModel subclass ready for generation.

    Raises:
        ValueError: If the provider does not match the model registry, if a BYOK model 
            is requested without an API key, or if an unknown provider is specified.
    """
    # Cross-validate model metadata to prevent provider spoofing by malicious clients
    model_info = get_model_info(model)
    
    if model_info["provider"] != provider:
        raise ValueError(
            f"Provider mismatch: model '{model}' belongs to "
            f"'{model_info['provider']}', not '{provider}'"
        )

    # Enforce BYOK rules: prevent users from draining server funds on paid models
    if model_info["tier"] == "byok" and not api_key:
        raise ValueError(
            f"Model '{model}' requires a BYOK API key. "
            f"Please add your OpenRouter API key in settings."
        )

    if provider == "gemini":
        return ChatGoogleGenerativeAI(
            model=model,
            temperature=temperature,
            google_api_key=GEMINI_API_KEY,
            max_retries=0,
        )
    elif provider == "groq":
        return ChatGroq(
            model=model,
            temperature=temperature,
            api_key=GROQ_API_KEY,
            max_retries=0,
        )
    elif provider == "openrouter":
        # BYOK — use user's OpenRouter key sent from Node
        return ChatOpenAI(
            model=model,
            temperature=temperature,
            api_key=api_key,
            base_url="https://openrouter.ai/api/v1",
            max_retries=0,
        )
    else:
        raise ValueError(f"Unknown provider: {provider}")


# @retry(
#     wait=wait_exponential(multiplier=1, min=2, max=10),
#     stop=stop_after_attempt(3),
#     retry=retry_if_exception_type(Exception),
#     reraise=True,
# )
# def run_with_retry(qa_chain, query: str):
#     return qa_chain({"query": query})
